-- Seed mock data into jobs table
-- All direct_url links point to REAL, live search results on each platform
-- filtered by matching job title and Philippines location.
insert into jobs (
    title, company, location, location_type, 
    salary_min, salary_max, currency, salary_raw, is_salary_disclosed, 
    experience_level, is_fresh_grad_friendly, 
    source_platform, source_id, direct_url, 
    description_summary, tags, posted_at
) values
(
    'Junior Frontend Developer (React)', 'TechTonic Solutions PH', 'Makati City, Metro Manila (Hybrid)', 'Hybrid',
    35000, 45000, 'PHP', '₱35,000 - ₱45,000 / month', true,
    'Fresh Graduate / No Experience', true,
    'LinkedIn', 'li-jfd-001', 'https://www.linkedin.com/jobs/search/?keywords=Junior%20Frontend%20Developer%20React&location=Philippines&f_TPR=r604800',
    'Looking for an enthusiastic Junior React Developer to join our hybrid team in Makati. Fresh graduates with strong portfolio projects are welcome! You will build clean user interfaces using React, TypeScript, and Tailwind CSS.',
    array['React', 'TypeScript', 'Tailwind CSS'], '2026-05-29T10:00:00Z'
),
(
    'Senior React Native Engineer', 'ByteScale Software', 'Taguig City, Metro Manila (BGC)', 'Onsite',
    90000, 130000, 'PHP', '₱90,000 - ₱130,000 / month', true,
    'Senior Level', false,
    'Indeed', 'ind-srn-002', 'https://ph.indeed.com/jobs?q=Senior+React+Native+Engineer&l=Philippines',
    'Lead our mobile engineering team in designing and implementing robust cross-platform mobile apps using React Native. Experience with native iOS/Android bridge development is a plus.',
    array['React Native', 'TypeScript', 'Mobile Apps'], '2026-05-29T08:30:00Z'
),
(
    'No Experience - Customer Support Associate', 'Veloce Global BPO', 'Quezon City, Metro Manila (Onsite)', 'Onsite',
    22000, 28000, 'PHP', '₱22,000 - ₱28,000 / month', true,
    'Fresh Graduate / No Experience', true,
    'JobStreet', 'js-csa-003', 'https://www.jobstreet.com.ph/Customer-Support-Associate-jobs',
    'Open to high school graduates and fresh grads! No experience required. We provide 100% paid training. Excellent communication skills in English are a must.',
    array['BPO', 'Voice Support', 'Customer Service'], '2026-05-29T06:15:00Z'
),
(
    'Node.js Backend Developer', 'Krypton Web Technologies', 'Cebu City, Visayas (Remote)', 'Remote',
    60000, 90000, 'PHP', '₱60,000 - ₱90,000 / month', true,
    'Mid Level', false,
    'Reddit', 'red-nbd-004', 'https://www.reddit.com/r/PinoyProgrammer/search/?q=node.js+backend+developer&restrict_sr=1&sort=new',
    'Hiring a backend developer with 3+ years of Node.js and Express experience. Remote work setup. Flexible hours, but overlapping 4 hours with EST preferred.',
    array['Node.js', 'PostgreSQL', 'Express', 'Remote'], '2026-05-28T14:20:00Z'
),
(
    'Data Analyst (Junior / Entry-Level)', 'Apex Analytics PH', 'Pasig City, Metro Manila (Hybrid)', 'Hybrid',
    30000, 38000, 'PHP', '₱30,000 - ₱38,000 / month', true,
    'Fresh Graduate / No Experience', true,
    'LinkedIn', 'li-da-005', 'https://www.linkedin.com/jobs/search/?keywords=Junior%20Data%20Analyst&location=Philippines&f_E=2&f_TPR=r604800',
    'Perfect for Math, Statistics, or CS fresh graduates. Join our analytics team and learn how to extract insights using SQL, Python, and Tableau.',
    array['SQL', 'Python', 'Tableau', 'Data Analysis'], '2026-05-28T11:00:00Z'
),
(
    'Lead Software Architect', 'Nexus Financial Systems', 'Taguig City, Metro Manila (BGC)', 'Hybrid',
    180000, 250000, 'PHP', '₱180,000 - ₱250,000 / month', true,
    'Lead / Executive', false,
    'LinkedIn', 'li-lsa-006', 'https://www.linkedin.com/jobs/search/?keywords=Software%20Architect&location=Philippines&f_E=5&f_TPR=r2592000',
    'Looking for a seasoned architect to guide the transition of our core microservices from monolith to distributed systems. Strong cloud credentials in AWS or GCP required.',
    array['AWS', 'Microservices', 'System Architecture', 'System Design'], '2026-05-28T09:00:00Z'
),
(
    'SEO Specialist & Content Writer', 'WebClimb SEO Agency', 'Davao City, Mindanao (Remote)', 'Remote',
    null, null, 'PHP', null, false,
    'Mid Level', false,
    'Indeed', 'ind-seo-007', 'https://ph.indeed.com/jobs?q=SEO+Specialist+Content+Writer&l=Philippines',
    'We are seeking a results-driven SEO Specialist to optimize our e-commerce clients'' websites and draft high-ranking blog content. Experience with SEMrush and Ahrefs is necessary.',
    array['SEO', 'Content Writing', 'SEMrush'], '2026-05-27T16:00:00Z'
),
(
    'Python Django Developer', 'PyArc Philippines', 'Mandaluyong City, Metro Manila (Onsite)', 'Onsite',
    50000, 75000, 'PHP', '₱50,000 - ₱75,000 / month', true,
    'Mid Level', false,
    'JobStreet', 'js-pdd-008', 'https://www.jobstreet.com.ph/Python-Django-Developer-jobs',
    'Maintain and expand our corporate portal built on Python and Django. Must have good understanding of relational databases (PostgreSQL) and RESTful API integration.',
    array['Python', 'Django', 'PostgreSQL'], '2026-05-27T11:45:00Z'
),
(
    'UI/UX Designer (Intern / Junior)', 'Spark Studio Inc.', 'Pasig City, Metro Manila (Remote)', 'Remote',
    25000, 32000, 'PHP', '₱25,000 - ₱32,000 / month', true,
    'Fresh Graduate / No Experience', true,
    'Reddit', 'red-uiux-009', 'https://www.reddit.com/r/phjobs/search/?q=UI+UX+designer&restrict_sr=1&sort=new',
    'Looking for a creative mind to design wireframes and high-fidelity prototypes in Figma. Will accept talented fresh graduates or career shifters with strong Figma portfolios.',
    array['Figma', 'UI/UX', 'Web Design', 'Remote'], '2026-05-27T08:00:00Z'
),
(
    'DevOps Engineer (AWS/Kubernetes)', 'CloudFlow Tech', 'Taguig City, Metro Manila (BGC)', 'Hybrid',
    110000, 160000, 'PHP', '₱110,000 - ₱160,000 / month', true,
    'Senior Level', false,
    'LinkedIn', 'li-dev-010', 'https://www.linkedin.com/jobs/search/?keywords=DevOps%20Engineer%20AWS%20Kubernetes&location=Philippines&f_TPR=r2592000',
    'Optimize and manage our CI/CD pipelines and Kubernetes clusters in AWS. We need someone strong in Terraform, Docker, and shell scripting.',
    array['AWS', 'Kubernetes', 'Docker', 'Terraform'], '2026-05-26T15:30:00Z'
),
(
    'Full Stack PHP/Laravel Developer', 'WebCraft Solutions', 'Davao City, Mindanao (Hybrid)', 'Hybrid',
    40000, 60000, 'PHP', '₱40,000 - ₱60,000 / month', true,
    'Mid Level', false,
    'Indeed', 'ind-fsp-011', 'https://ph.indeed.com/jobs?q=PHP+Laravel+Developer&l=Philippines',
    'Seeking a PHP developer to work on corporate websites and custom admin dashboards built with Laravel and Livewire. HTML/CSS/JS expertise required.',
    array['PHP', 'Laravel', 'Livewire', 'MySQL'], '2026-05-26T10:15:00Z'
),
(
    'Associate QA Manual Tester (Entry-Level)', 'Global Assurance Corp', 'Makati City, Metro Manila (Onsite)', 'Onsite',
    25000, 30000, 'PHP', '₱25,000 - ₱30,000 / month', true,
    'Fresh Graduate / No Experience', true,
    'JobStreet', 'js-qat-012', 'https://www.jobstreet.com.ph/QA-Tester-jobs?createdAt=7d',
    'No professional QA experience required. Fresh computer science or engineering graduates with basic understanding of SDLC and bug tracking tools (Jira) are encouraged to apply.',
    array['Manual Testing', 'QA', 'Jira', 'SDLC'], '2026-05-26T07:45:00Z'
),
(
    'Salesforce Developer', 'Ascend Business Systems', 'Cebu City, Visayas (Hybrid)', 'Hybrid',
    80000, 120000, 'PHP', '₱80,000 - ₱120,000 / month', true,
    'Mid Level', false,
    'LinkedIn', 'li-sfd-013', 'https://www.linkedin.com/jobs/search/?keywords=Salesforce%20Developer&location=Philippines&f_TPR=r2592000',
    'Looking for a certified Salesforce Platform Developer. Write Apex, LWC, and triggers to support CRM customizations for our international banking client.',
    array['Salesforce', 'Apex', 'LWC', 'CRM'], '2026-05-25T14:00:00Z'
),
(
    'IT Helpdesk Specialist', 'Pinnacle Solutions Inc', 'Alabang, Muntinlupa City (Onsite)', 'Onsite',
    25000, 33000, 'PHP', '₱25,000 - ₱33,000 / month', true,
    'Fresh Graduate / No Experience', true,
    'Indeed', 'ind-ith-014', 'https://ph.indeed.com/jobs?q=IT+Helpdesk+Fresh+Graduate&l=Philippines',
    'Perfect entry level IT role for fresh graduates. Assist corporate clients with Windows/Office issues, network troubleshooting, and hardware configurations.',
    array['IT Support', 'Troubleshooting', 'Windows Server'], '2026-05-25T11:20:00Z'
),
(
    'Senior Python Backend Developer', 'Krypton Web Technologies', 'Pasig City, Metro Manila (Remote)', 'Remote',
    100000, 140000, 'PHP', '₱100,000 - ₱140,000 / month', true,
    'Senior Level', false,
    'Reddit', 'red-spb-015', 'https://www.reddit.com/r/PinoyProgrammer/search/?q=python+backend+developer&restrict_sr=1&sort=new',
    'Join our remote web development team building high performance microservices using Python, FastAPI, and Redis. Solid knowledge of PostgreSQL and Docker is mandatory.',
    array['Python', 'FastAPI', 'Redis', 'Remote'], '2026-05-24T16:00:00Z'
),
(
    'Product Owner / Manager', 'VentureLab Inc', 'Makati City, Metro Manila (Hybrid)', 'Hybrid',
    null, null, 'PHP', null, false,
    'Mid Level', false,
    'LinkedIn', 'li-po-016', 'https://www.linkedin.com/jobs/search/?keywords=Product%20Owner&location=Philippines&f_TPR=r2592000',
    'Collaborate with cross-functional software teams to define product specifications, user stories, and launch schedules. Requires Agile and Scrum expertise.',
    array['Product Management', 'Scrum', 'Agile'], '2026-05-24T11:15:00Z'
),
(
    'Flutter Developer (Mid-Level)', 'AppSmiths PH', 'Manila, Metro Manila (Remote)', 'Remote',
    50000, 80000, 'PHP', '₱50,000 - ₱80,000 / month', true,
    'Mid Level', false,
    'JobStreet', 'js-fld-017', 'https://www.jobstreet.com.ph/Flutter-Developer-jobs',
    'Develop beautiful Android & iOS user interfaces from Figma blueprints. Looking for developers with at least 2 years of Flutter experience and clean state management skills (Bloc/Riverpod).',
    array['Flutter', 'Dart', 'Figma', 'Remote'], '2026-05-23T14:40:00Z'
),
(
    'Digital Marketing Coordinator', 'Summit Media Group', 'Quezon City, Metro Manila (Hybrid)', 'Hybrid',
    25000, 35000, 'PHP', '₱25,000 - ₱35,000 / month', true,
    'Fresh Graduate / No Experience', true,
    'Indeed', 'ind-dmc-018', 'https://ph.indeed.com/jobs?q=Digital+Marketing+Coordinator+Fresh+Graduate&l=Philippines',
    'Assist our marketing team in scheduling social media posts, executing email campaigns, and reporting Google Analytics data. Marketing fresh graduates are highly welcome.',
    array['Social Media', 'Marketing', 'Google Analytics'], '2026-05-23T09:10:00Z'
),
(
    'Security Operations Center Analyst', 'SecureNet PH', 'Taguig City, Metro Manila (BGC)', 'Onsite',
    45000, 65000, 'PHP', '₱45,000 - ₱65,000 / month', true,
    'Mid Level', false,
    'LinkedIn', 'li-soc-019', 'https://www.linkedin.com/jobs/search/?keywords=SOC%20Analyst&location=Philippines&f_TPR=r2592000',
    'Monitor and respond to system security incidents inside our 24/7 BGC office. Experience with SIEM tools (Splunk, QRadar) and threat modeling required.',
    array['Cybersecurity', 'SIEM', 'Splunk', 'SOC'], '2026-05-22T15:00:00Z'
),
(
    'Creative Graphic Designer', 'PixelPerfect Studios', 'Davao City, Mindanao (Remote)', 'Remote',
    28000, 38000, 'PHP', '₱28,000 - ₱38,000 / month', true,
    'Fresh Graduate / No Experience', true,
    'Reddit', 'red-cgd-020', 'https://www.reddit.com/r/phjobs/search/?q=graphic+designer&restrict_sr=1&sort=new',
    'Junior role open to designers with a great visual eye. You will design brand collaterals and web banners. Must have excellent knowledge of Adobe Photoshop and Illustrator.',
    array['Photoshop', 'Illustrator', 'Graphic Design', 'Remote'], '2026-05-22T10:15:00Z'
),
(
    'Machine Learning Engineer', 'Helix Intelligence Systems', 'Ortigas, Pasig City (Hybrid)', 'Hybrid',
    120000, 180000, 'PHP', '₱120,000 - ₱180,000 / month', true,
    'Senior Level', false,
    'Indeed', 'ind-mle-021', 'https://ph.indeed.com/jobs?q=Machine+Learning+Engineer&l=Philippines',
    'Implement and train computer vision models for our product line. Deep familiarity with PyTorch, OpenCV, and scaling ML deployments in Docker containers is essential.',
    array['PyTorch', 'OpenCV', 'Python', 'Machine Learning'], '2026-05-21T13:40:00Z'
),
(
    'Golang Backend Developer', 'Fintech Solutions APAC', 'Makati City, Metro Manila (Hybrid)', 'Hybrid',
    85000, 130000, 'PHP', '₱85,000 - ₱130,000 / month', true,
    'Mid Level', false,
    'LinkedIn', 'li-gbd-022', 'https://www.linkedin.com/jobs/search/?keywords=Golang%20Developer&location=Philippines&f_TPR=r2592000',
    'Looking for Go developers with strong algorithms knowledge to maintain high-throughput transaction APIs. You''ll work closely with product and mobile teams.',
    array['Golang', 'gRPC', 'Docker', 'APIs'], '2026-05-21T09:00:00Z'
),
(
    'Technical Content Writer (IT focus)', 'Krypton Web Technologies', 'Quezon City, Metro Manila (Remote)', 'Remote',
    35000, 50000, 'PHP', '₱35,000 - ₱50,000 / month', true,
    'Mid Level', false,
    'JobStreet', 'js-tcw-023', 'https://www.jobstreet.com.ph/Technical-Writer-jobs',
    'Author software documentation, guides, and tutorials for developers. Must have some programming background (JS/Python) and write grammatically flawless technical articles.',
    array['Technical Writing', 'Documentation', 'Remote'], '2026-05-20T14:15:00Z'
),
(
    'Business Analyst (Junior)', 'Pioneer Insurtech', 'Makati City, Metro Manila (Onsite)', 'Onsite',
    30000, 40000, 'PHP', '₱30,000 - ₱40,000 / month', true,
    'Fresh Graduate / No Experience', true,
    'LinkedIn', 'li-ba-024', 'https://www.linkedin.com/jobs/search/?keywords=Junior%20Business%20Analyst&location=Philippines&f_E=2&f_TPR=r2592000',
    'Analyze requirements and prepare system functional documents. Fresh graduates in business administration, information systems, or computer science are welcome.',
    array['Requirements Gathering', 'UML', 'Agile'], '2026-05-20T11:00:00Z'
),
(
    'Senior Vue.js Developer', 'Veloce Global BPO', 'Cebu City, Visayas (Hybrid)', 'Hybrid',
    null, null, 'PHP', null, false,
    'Senior Level', false,
    'JobStreet', 'js-svd-025', 'https://www.jobstreet.com.ph/Vue-js-Developer-jobs',
    'Looking for a Vue.js Developer with 5+ years of SPA architecture experience. Will develop frontends for large-scale logistics applications in Cebu.',
    array['Vue.js', 'Vuex', 'Pinia', 'JavaScript'], '2026-05-19T16:00:00Z'
),
(
    'No Experience - IT Technical Recruiter', 'Global Talent Partners', 'Quezon City, Metro Manila (Hybrid)', 'Hybrid',
    23000, 30000, 'PHP', '₱23,000 - ₱30,000 / month', true,
    'Fresh Graduate / No Experience', true,
    'Indeed', 'ind-itr-026', 'https://ph.indeed.com/jobs?q=IT+Technical+Recruiter+Fresh+Graduate&l=Philippines',
    'Sourcing and screening IT candidates for our international clients. Full training provided. Strong English speaking skills and an interest in technology are required.',
    array['Recruitment', 'Sourcing', 'HR'], '2026-05-19T10:30:00Z'
),
(
    'Embedded Software Developer', 'CoreChip Technologies', 'Cavite (Onsite)', 'Onsite',
    50000, 75000, 'PHP', '₱50,000 - ₱75,000 / month', true,
    'Mid Level', false,
    'LinkedIn', 'li-esd-027', 'https://www.linkedin.com/jobs/search/?keywords=Embedded%20Software%20Developer&location=Philippines&f_TPR=r2592000',
    'Write and debug firmware in C/C++ on ARM microcontrollers. Ability to read circuit schematic diagrams and use logic analyzers is highly valued.',
    array['C', 'C++', 'Firmware', 'ARM'], '2026-05-18T14:00:00Z'
),
(
    'Virtual Assistant (Real Estate focus)', 'Freedom Staffing LLC', 'Manila, Metro Manila (Remote)', 'Remote',
    25000, 35000, 'PHP', '₱25,000 - ₱35,000 / month', true,
    'Fresh Graduate / No Experience', true,
    'Reddit', 'red-va-028', 'https://www.reddit.com/r/phjobs/search/?q=virtual+assistant&restrict_sr=1&sort=new',
    'Assist US real estate brokers in calling leads, updating CRM entries, and responding to emails. Night shift work required (US EST timezone). Training provided.',
    array['Virtual Assistant', 'Cold Calling', 'CRM', 'Remote'], '2026-05-18T09:30:00Z'
),
(
    'Data Engineer (Spark/SQL)', 'Helix Intelligence Systems', 'Ortigas, Pasig City (Hybrid)', 'Hybrid',
    90000, 140000, 'PHP', '₱90,000 - ₱140,000 / month', true,
    'Senior Level', false,
    'Indeed', 'ind-de-029', 'https://ph.indeed.com/jobs?q=Data+Engineer+Spark+SQL&l=Philippines',
    'Build scale ETL pipelines from scratch. Solid proficiency with Apache Spark, Airflow, and database performance tuning on large PostgreSQL data warehouses.',
    array['Data Engineering', 'Apache Spark', 'Airflow', 'SQL'], '2026-05-17T15:00:00Z'
),
(
    'Project Manager (Agile/Scrum)', 'Nexus Financial Systems', 'Taguig City, Metro Manila (BGC)', 'Hybrid',
    100000, 150000, 'PHP', '₱100,000 - ₱150,000 / month', true,
    'Senior Level', false,
    'LinkedIn', 'li-pm-030', 'https://www.linkedin.com/jobs/search/?keywords=Project%20Manager%20Agile%20Scrum&location=Philippines&f_TPR=r2592000',
    'Manage software delivery schedules, orchestrate sprints, and remove blockers. Certified Scrum Master (CSM) or PMP certification is strongly preferred.',
    array['Scrum Master', 'Project Management', 'Jira'], '2026-05-17T10:00:00Z'
)
on conflict (source_platform, source_id) do update set
    title = excluded.title,
    company = excluded.company,
    location = excluded.location,
    location_type = excluded.location_type,
    salary_min = excluded.salary_min,
    salary_max = excluded.salary_max,
    currency = excluded.currency,
    salary_raw = excluded.salary_raw,
    is_salary_disclosed = excluded.is_salary_disclosed,
    experience_level = excluded.experience_level,
    is_fresh_grad_friendly = excluded.is_fresh_grad_friendly,
    direct_url = excluded.direct_url,
    description_summary = excluded.description_summary,
    tags = excluded.tags,
    posted_at = excluded.posted_at;
