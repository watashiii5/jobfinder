import { createClient } from '@supabase/supabase-js';
import mockJobs from '../data/mock_data.json';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Initialize client if credentials exist, otherwise use placeholders to avoid crashes during Next.js static builds
export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export interface JobFilterOptions {
  search: string;
  locationTypes: string[]; // ['Remote', 'Hybrid', 'Onsite']
  experienceLevels: string[]; // ['Fresh Graduate / No Experience', 'Mid Level', 'Senior Level', 'Lead / Executive']
  salaryDisclosedOnly: boolean;
  minSalary: number | null;
  platforms: string[]; // ['LinkedIn', 'Indeed', 'JobStreet', 'Reddit']
  page?: number;
}

export interface Job {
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

/**
 * Fetch jobs by calling our new Next.js /api/jobs proxy.
 * Falls back to local filtering of mock data if the API is unavailable.
 */
export async function getJobs(filters: JobFilterOptions): Promise<Job[]> {
  try {
    const searchParam = filters.search.trim() || 'developer';
    const pageParam = filters.page || 1;
    
    // Call the /api/jobs proxy route
    const response = await fetch(`/api/jobs?search=${encodeURIComponent(searchParam)}&page=${pageParam}`);
    if (!response.ok) {
      throw new Error(`Proxy responded with status ${response.status}`);
    }
    
    const json = await response.json();
    let jobsList = (json.data || []) as Job[];

    // Apply filters on top of JSearch returned list (so they act as strict clientside filters)
    // 1. Location Type filter
    if (filters.locationTypes.length > 0) {
      jobsList = jobsList.filter(job => 
        filters.locationTypes.includes(job.location_type)
      );
    }

    // 2. Experience level filter
    if (filters.experienceLevels.length > 0) {
      jobsList = jobsList.filter(job => 
        filters.experienceLevels.includes(job.experience_level)
      );
    }

    // 3. Salary Disclosed filter
    if (filters.salaryDisclosedOnly) {
      jobsList = jobsList.filter(job => job.is_salary_disclosed);
    }

    // 4. Min Salary filter
    if (filters.minSalary !== null) {
      jobsList = jobsList.filter(job => 
        job.salary_min !== null && job.salary_min >= (filters.minSalary ?? 0)
      );
    }

    // 5. Platform filter
    if (filters.platforms.length > 0) {
      jobsList = jobsList.filter(job => 
        filters.platforms.includes(job.source_platform)
      );
    }

    return jobsList;
  } catch (err) {
    console.warn('Failed to fetch from API proxy. Falling back to local mock data.', err);
    
    // Fallback: Client-side filtering on mock data
    let filteredList = [...mockJobs] as unknown as Job[];

    // Ensure mock jobs have ids
    filteredList = filteredList.map((job, index) => ({
      ...job,
      id: job.id || job.source_id || `mock-id-${index}`
    }));

    // 1. Keyword search (case-insensitive across title, company, description, and tags)
    if (filters.search.trim()) {
      const searchLower = filters.search.toLowerCase().trim();
      filteredList = filteredList.filter(job => 
        job.title.toLowerCase().includes(searchLower) ||
        job.company.toLowerCase().includes(searchLower) ||
        (job.description_summary || '').toLowerCase().includes(searchLower) ||
        job.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }

    // 2. Location Type filter
    if (filters.locationTypes.length > 0) {
      filteredList = filteredList.filter(job => 
        filters.locationTypes.includes(job.location_type)
      );
    }

    // 3. Experience level filter
    if (filters.experienceLevels.length > 0) {
      filteredList = filteredList.filter(job => 
        filters.experienceLevels.includes(job.experience_level)
      );
    }

    // 4. Salary Disclosed filter
    if (filters.salaryDisclosedOnly) {
      filteredList = filteredList.filter(job => job.is_salary_disclosed);
    }

    // 5. Min Salary filter
    if (filters.minSalary !== null) {
      filteredList = filteredList.filter(job => 
        job.salary_min !== null && job.salary_min >= (filters.minSalary ?? 0)
      );
    }

    // 6. Platform filter
    if (filters.platforms.length > 0) {
      filteredList = filteredList.filter(job => 
        filters.platforms.includes(job.source_platform)
      );
    }

    // Sort by latest posted
    filteredList.sort((a, b) => new Date(b.posted_at).getTime() - new Date(a.posted_at).getTime());

    // Paginate fallback
    const itemsPerPage = 10;
    const pageNum = filters.page || 1;
    const startIndex = (pageNum - 1) * itemsPerPage;
    return filteredList.slice(startIndex, startIndex + itemsPerPage);
  }
}
