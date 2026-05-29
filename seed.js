const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Parse .env file
const envPath = path.join(__dirname, '.env');
let supabaseUrl = '';
let supabaseAnonKey = '';

try {
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const lines = envContent.split('\n');
    for (const line of lines) {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let value = match[2] || '';
        if (value.startsWith('"') && value.endsWith('"')) {
          value = value.slice(1, -1);
        } else if (value.startsWith("'") && value.endsWith("'")) {
          value = value.slice(1, -1);
        }
        if (key === 'NEXT_PUBLIC_SUPABASE_URL') supabaseUrl = value.trim();
        if (key === 'NEXT_PUBLIC_SUPABASE_ANON_KEY') supabaseAnonKey = value.trim();
      }
    }
  }
} catch (err) {
  console.error('Failed to read .env file:', err);
}

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Error: NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY not found in .env');
  process.exit(1);
}

console.log('Connecting to Supabase at:', supabaseUrl);
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function runSeed() {
  console.log('Reading mock data...');
  const mockDataPath = path.join(__dirname, 'src', 'data', 'mock_data.json');
  if (!fs.existsSync(mockDataPath)) {
    console.error('Mock data file not found at:', mockDataPath);
    process.exit(1);
  }
  const mockJobs = JSON.parse(fs.readFileSync(mockDataPath, 'utf8'));

  console.log(`Preparing to seed ${mockJobs.length} jobs...`);
  
  const jobsToInsert = mockJobs.map(job => ({
    title: job.title,
    company: job.company,
    location: job.location,
    location_type: job.location_type,
    salary_min: job.salary_min,
    salary_max: job.salary_max,
    currency: job.currency,
    salary_raw: job.salary_raw,
    is_salary_disclosed: job.is_salary_disclosed,
    experience_level: job.experience_level,
    is_fresh_grad_friendly: job.is_fresh_grad_friendly,
    source_platform: job.source_platform,
    source_id: job.source_id,
    direct_url: job.direct_url,
    description_summary: job.description_summary,
    tags: job.tags,
    posted_at: job.posted_at
  }));

  // Perform bulk upsert
  const { data, error } = await supabase
    .from('jobs')
    .upsert(jobsToInsert, { onConflict: 'source_platform,source_id' });

  if (error) {
    console.error('Error seeding jobs table:', error.message || error);
    console.log('\n--------------------------------------------------');
    console.log('TROUBLESHOOTING HELP:');
    console.log('1. Have you executed the SQL code in "schema.sql" in your Supabase SQL Editor?');
    console.log('   The "jobs" table and custom Enums must be created first.');
    console.log('2. If RLS is enabled, the public "anon" key is restricted from inserting.');
    console.log('   You can temporarily disable RLS on the jobs table or use the "service_role" key in .env to run this script.');
    console.log('--------------------------------------------------');
    process.exit(1);
  }

  console.log('Success! Seeded database rows.');
}

runSeed();
