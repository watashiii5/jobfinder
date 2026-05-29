import { NextRequest, NextResponse } from 'next/server';
import mockJobs from '../../../data/mock_data.json';

// Define the Job interface to match what the frontend expects
interface Job {
  id: string;
  title: string;
  company: string;
  company_logo_url?: string | null;
  location: string;
  location_type: 'Remote' | 'Hybrid' | 'Onsite';
  salary_min: number | null;
  salary_max: number | null;
  currency: string;
  salary_raw: string | null;
  is_salary_disclosed: boolean;
  experience_level: 'Fresh Graduate / No Experience' | 'Mid Level' | 'Senior Level' | 'Lead / Executive';
  is_fresh_grad_friendly: boolean;
  source_platform: string;
  source_id: string;
  direct_url: string;
  description_summary: string | null;
  tags: string[];
  posted_at: string;
  scanned_at: string;
}

// Interface for JSearch API individual job object
interface JSearchJob {
  job_id?: string;
  job_title?: string;
  employer_name?: string;
  employer_logo?: string | null;
  job_city?: string | null;
  job_state?: string | null;
  job_country?: string | null;
  job_is_remote?: boolean | null;
  job_min_salary?: number | null;
  job_max_salary?: number | null;
  job_salary_currency?: string | null;
  job_apply_link?: string;
  job_publisher?: string;
  job_description?: string;
  job_required_skills?: string[] | null;
  job_posted_at_datetime_utc?: string;
  job_required_experience?: {
    no_experience_required?: boolean;
    required_experience_in_months?: number;
  } | null;
}

// Global in-memory cache structure
interface CacheEntry {
  timestamp: number;
  data: Job[];
}

const cache: Record<string, CacheEntry> = {};
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes cache TTL

// Helper to determine experience level from title and JSearch info
function parseExperienceLevel(job: JSearchJob): 'Fresh Graduate / No Experience' | 'Mid Level' | 'Senior Level' | 'Lead / Executive' {
  const title = (job.job_title || '').toLowerCase();
  const desc = (job.job_description || '').toLowerCase();
  
  // Lead / Executive heuristics
  if (
    title.includes('lead') || 
    title.includes('principal') || 
    title.includes('director') || 
    title.includes('manager') || 
    title.includes('head of') || 
    title.includes('vp') || 
    title.includes('chief') || 
    title.includes('architect')
  ) {
    return 'Lead / Executive';
  }

  // Senior Level heuristics
  if (
    title.includes('senior') || 
    title.includes('sr.') || 
    title.includes('sr ') ||
    title.includes('expert') ||
    desc.includes('5+ years') ||
    desc.includes('6+ years') ||
    desc.includes('7+ years') ||
    (job.job_required_experience?.required_experience_in_months && job.job_required_experience.required_experience_in_months >= 60)
  ) {
    return 'Senior Level';
  }

  // Fresh Graduate / No Experience heuristics
  if (
    title.includes('junior') || 
    title.includes('jr.') || 
    title.includes('jr ') || 
    title.includes('entry') || 
    title.includes('fresh') || 
    title.includes('intern') || 
    title.includes('graduate') ||
    job.job_required_experience?.no_experience_required === true ||
    (job.job_required_experience?.required_experience_in_months && job.job_required_experience.required_experience_in_months < 12)
  ) {
    return 'Fresh Graduate / No Experience';
  }

  // Fallback to Mid Level
  return 'Mid Level';
}

// Helper to construct salary display
function formatSalaryRaw(min: number | null, max: number | null, currencyCode: string | null): string | null {
  if (!min && !max) return null;
  
  const currencySymbol = currencyCode === 'PHP' || !currencyCode ? '₱' : currencyCode === 'USD' ? '$' : `${currencyCode} `;
  
  const formatNum = (num: number) => {
    return num.toLocaleString('en-US');
  };

  if (min && max) {
    if (min === max) return `${currencySymbol}${formatNum(min)} / month`;
    return `${currencySymbol}${formatNum(min)} - ${currencySymbol}${formatNum(max)} / month`;
  } else if (min) {
    return `${currencySymbol}${formatNum(min)}+ / month`;
  } else if (max) {
    return `Up to ${currencySymbol}${formatNum(max)} / month`;
  }
  return null;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const search = searchParams.get('search') || 'developer';
  const page = searchParams.get('page') || '1';
  
  const apiKey = process.env.JSEARCH_API_KEY;

  // 1. Fallback to Mock Data if API Key is not configured
  if (!apiKey) {
    console.warn('JSEARCH_API_KEY is not set in environment variables. Falling back to local mock data.');
    
    // Perform simple filtering on mock data to make it feel responsive and realistic
    let filteredList = [...mockJobs] as unknown as Job[];

    // Include unique auto-incrementing id for mock jobs
    filteredList = filteredList.map((job, index) => ({
      ...job,
      id: job.id || job.source_id || `mock-id-${index}`
    }));

    if (search && search.trim() !== 'developer') {
      const queryLower = search.toLowerCase().trim();
      filteredList = filteredList.filter(job => 
        job.title.toLowerCase().includes(queryLower) ||
        job.company.toLowerCase().includes(queryLower) ||
        (job.description_summary || '').toLowerCase().includes(queryLower) ||
        job.tags.some(tag => tag.toLowerCase().includes(queryLower))
      );
    }

    // Paginate mock data (say 10 per page)
    const itemsPerPage = 10;
    const pageNum = parseInt(page, 10) || 1;
    const startIndex = (pageNum - 1) * itemsPerPage;
    const paginatedList = filteredList.slice(startIndex, startIndex + itemsPerPage);

    return NextResponse.json({
      status: 'OK',
      data: paginatedList,
      source: 'mock_fallback',
      totalCount: filteredList.length,
      hasMore: startIndex + itemsPerPage < filteredList.length
    });
  }

  // 2. Query parameters for JSearch API
  // Ensure the query is anchored to the Philippines
  const finalQuery = search.toLowerCase().includes('philippines') || search.toLowerCase().includes('ph')
    ? search
    : `${search} in Philippines`;

  const cacheKey = `${finalQuery}_page_${page}`;
  const now = Date.now();

  // 3. Return Cached Data if valid
  if (cache[cacheKey] && (now - cache[cacheKey].timestamp) < CACHE_TTL) {
    console.log(`Cache hit for JSearch query: "${cacheKey}"`);
    return NextResponse.json({
      status: 'OK',
      data: cache[cacheKey].data,
      source: 'cache'
    });
  }

  // 4. Fetch Live Data from JSearch
  try {
    console.log(`Cache miss. Fetching live jobs for query: "${finalQuery}", page: ${page}`);
    const jsearchUrl = new URL('https://jsearch.p.rapidapi.com/search');
    jsearchUrl.searchParams.set('query', finalQuery);
    jsearchUrl.searchParams.set('page', page);
    jsearchUrl.searchParams.set('num_pages', '1');
    jsearchUrl.searchParams.set('date_posted', 'all');

    const response = await fetch(jsearchUrl.toString(), {
      method: 'GET',
      headers: {
        'x-rapidapi-key': apiKey,
        'x-rapidapi-host': 'jsearch.p.rapidapi.com',
      },
      next: { revalidate: 300 } // Fetch cache revalidation (5 mins)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`JSearch API responded with status ${response.status}: ${errorText}`);
    }

    const json = await response.json();
    const rawJobs = json.data || [];

    // 5. Transform JSearch data to our unified Job interface
    const transformedJobs: Job[] = rawJobs.map((job: JSearchJob): Job => {
      const experienceLvl = parseExperienceLevel(job);
      const isRemote = job.job_is_remote === true;
      const parsedMinSalary = job.job_min_salary ? Number(job.job_min_salary) : null;
      const parsedMaxSalary = job.job_max_salary ? Number(job.job_max_salary) : null;
      const currCode = job.job_salary_currency || 'PHP';

      // Clean up publisher names
      let sourcePlat = job.job_publisher || 'Web';
      const sourcePlatLower = sourcePlat.toLowerCase();
      if (sourcePlatLower.includes('linkedin')) sourcePlat = 'LinkedIn';
      else if (sourcePlatLower.includes('indeed')) sourcePlat = 'Indeed';
      else if (sourcePlatLower.includes('jobstreet')) sourcePlat = 'JobStreet';
      else if (sourcePlatLower.includes('reddit')) sourcePlat = 'Reddit';
      else if (sourcePlatLower.includes('glassdoor')) sourcePlat = 'Glassdoor';

      // Build location string
      let jobLoc = 'Philippines';
      if (job.job_city && job.job_state) {
        jobLoc = `${job.job_city}, ${job.job_state}`;
      } else if (job.job_city) {
        jobLoc = `${job.job_city}, PH`;
      } else if (job.job_state) {
        jobLoc = `${job.job_state}, PH`;
      }
      if (isRemote && !jobLoc.toLowerCase().includes('remote')) {
        jobLoc += ' (Remote)';
      }

      // Safe description summary
      const descSummary = job.job_description
        ? job.job_description.substring(0, 280) + (job.job_description.length > 280 ? '...' : '')
        : 'No description provided.';

      // Safe tags extraction
      const jobTags: string[] = [];
      if (job.job_required_skills && Array.isArray(job.job_required_skills)) {
        jobTags.push(...job.job_required_skills.slice(0, 4));
      }
      
      // Heuristic extraction of popular tags if none specified
      if (jobTags.length === 0) {
        const titleWords = (job.job_title || '').toLowerCase().split(/[\s,()/-]+/);
        const popularTags = ['react', 'next.js', 'typescript', 'javascript', 'node', 'python', 'django', 'aws', 'vue', 'angular', 'bpo', 'csr', 'qa', 'java', 'sql', 'php', 'devops'];
        for (const word of titleWords) {
          if (popularTags.includes(word) && !jobTags.includes(word)) {
            // Capitalize nicely
            const formattedTag = word === 'aws' || word === 'bpo' || word === 'csr' || word === 'qa' || word === 'sql' || word === 'php'
              ? word.toUpperCase()
              : word.charAt(0).toUpperCase() + word.slice(1);
            jobTags.push(formattedTag);
          }
        }
      }

      // Add Remote tag if remote
      if (isRemote && !jobTags.includes('Remote')) {
        jobTags.unshift('Remote');
      }

      return {
        id: job.job_id || `js-${Math.random().toString(36).substr(2, 9)}`,
        title: job.job_title || 'Software Engineer',
        company: job.employer_name || 'Confidential Company',
        company_logo_url: job.employer_logo || null,
        location: jobLoc,
        location_type: isRemote ? 'Remote' : (job.job_title || '').toLowerCase().includes('hybrid') ? 'Hybrid' : 'Onsite',
        salary_min: parsedMinSalary,
        salary_max: parsedMaxSalary,
        currency: currCode,
        salary_raw: formatSalaryRaw(parsedMinSalary, parsedMaxSalary, currCode),
        is_salary_disclosed: !!(parsedMinSalary || parsedMaxSalary),
        experience_level: experienceLvl,
        is_fresh_grad_friendly: experienceLvl === 'Fresh Graduate / No Experience',
        source_platform: sourcePlat,
        source_id: job.job_id || '',
        direct_url: job.job_apply_link || 'https://www.linkedin.com/jobs',
        description_summary: descSummary,
        tags: jobTags.slice(0, 4),
        posted_at: job.job_posted_at_datetime_utc || new Date().toISOString(),
        scanned_at: new Date().toISOString()
      };
    });

    // 6. Cache the transformed results
    cache[cacheKey] = {
      timestamp: now,
      data: transformedJobs
    };

    return NextResponse.json({
      status: 'OK',
      data: transformedJobs,
      source: 'live_api'
    });

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error fetching jobs';
    console.error('Error fetching from JSearch API:', error);
    // In case of any live API error, fall back to mock data so the app doesn't break for the user
    return NextResponse.json({
      status: 'ERROR',
      message: errorMessage,
      data: (mockJobs as unknown as Job[]).slice(0, 15),
      source: 'error_fallback'
    }, { status: 200 }); // Return 200 with mock data to keep UI alive gracefully
  }
}
