const env = require('../config/env');
const connectDB = require('../config/db');
const User = require('../models/User');
const Candidate = require('../models/Candidate');
const Employer = require('../models/Employer');
const Job = require('../models/Job');
const CompanySettings = require('../models/CompanySettings');
const HiringRequest = require('../models/HiringRequest');
const ContactInquiry = require('../models/ContactInquiry');

const demoJobs = [
  {
    title: 'Principal Cloud Solutions Architect (AWS / Kubernetes)',
    company: 'Enterprise Cloud Partner (Demo)',
    location: 'Austin, TX (Hybrid)',
    workMode: 'Hybrid',
    employmentType: 'Full-Time',
    experienceLevel: 'Lead',
    category: 'Cloud & DevOps',
    salaryMin: 165000,
    salaryMax: 195000,
    salaryLabel: '$165,000 - $195,000 / yr',
    description:
      'Lead multi-region AWS infrastructure design, Kubernetes platform modernization, and zero-trust cloud governance for a US enterprise technology platform.',
    responsibilities: [
      'Architect scalable EKS and serverless workloads across multi-account AWS landing zones.',
      'Establish Infrastructure-as-Code standards using Terraform and GitOps pipelines.',
      'Partner with CISO and engineering leadership on SOC2 and FedRAMP readiness.',
    ],
    requirements: [
      '8+ years of enterprise cloud architecture and distributed systems engineering.',
      'Deep expertise in AWS, Terraform, Kubernetes, and observability stacks.',
      'US work authorization required.',
    ],
    skills: ['AWS', 'Kubernetes', 'Terraform', 'Go', 'CI/CD', 'Zero Trust'],
    benefits: ['Comprehensive Health & Dental', '401(k) Match', 'Flexible Hybrid Schedule'],
    isFeatured: true,
    status: 'Active',
  },
  {
    title: 'Senior Full-Stack Engineer (React, Node.js, TypeScript)',
    company: 'US FinTech Innovators (Demo)',
    location: 'New York, NY (Hybrid)',
    workMode: 'Hybrid',
    employmentType: 'Contract-to-Hire',
    experienceLevel: 'Senior',
    category: 'Software Engineering',
    salaryMin: 140000,
    salaryMax: 170000,
    salaryLabel: '$140,000 - $170,000 / yr',
    description:
      'Build high-throughput institutional financial analytics dashboards and resilient Node.js microservices supporting real-time payment workflows.',
    responsibilities: [
      'Develop low-latency React 18 interfaces and accessible enterprise UI components.',
      'Design REST and event-driven APIs backed by PostgreSQL and MongoDB.',
      'Mentor mid-level engineers through architecture reviews and automated testing.',
    ],
    requirements: [
      '6+ years of production JavaScript/TypeScript full-stack delivery.',
      'Experience in financial services or regulated enterprise software.',
    ],
    skills: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'PostgreSQL', 'GraphQL'],
    benefits: ['Contract-to-Hire Conversion', 'Medical Benefits', 'Performance Bonus'],
    isFeatured: true,
    status: 'Active',
  },
  {
    title: 'Staff AI / Machine Learning Platform Engineer',
    company: 'Applied Intelligence Systems (Demo)',
    location: 'Remote (United States)',
    workMode: 'Remote',
    employmentType: 'Full-Time',
    experienceLevel: 'Lead',
    category: 'Artificial Intelligence',
    salaryMin: 175000,
    salaryMax: 215000,
    salaryLabel: '$175,000 - $215,000 / yr',
    description:
      'Design production LLM retrieval pipelines, model evaluation harnesses, and scalable GPU inference services for enterprise automation.',
    responsibilities: [
      'Architect RAG pipelines, vector indexing infrastructure, and guardrails.',
      'Optimize inference latency and cost across distributed Python/PyTorch services.',
      'Collaborate with product engineering to ship reliable AI workflows.',
    ],
    requirements: [
      '5+ years in ML engineering / MLOps and distributed Python systems.',
      'Hands-on production experience with LLMs, embeddings, and Kubernetes.',
    ],
    skills: ['Python', 'PyTorch', 'LLM / RAG', 'Vector DB', 'Kubernetes', 'MLOps'],
    benefits: ['100% Remote US', 'Equity & Bonus', 'Learning Stipend'],
    isFeatured: true,
    status: 'Active',
  },
  {
    title: 'Lead Cybersecurity & IAM Engineer',
    company: 'Healthcare Tech Network (Demo)',
    location: 'Chicago, IL (Hybrid)',
    workMode: 'Hybrid',
    employmentType: 'Contract',
    experienceLevel: 'Senior',
    category: 'Cybersecurity',
    salaryMin: 150000,
    salaryMax: 180000,
    salaryLabel: '$75 - $92 / hr (W2 / C2C)',
    description:
      'Strengthen enterprise identity architecture, HIPAA cloud security controls, and SIEM threat detection across clinical platforms.',
    responsibilities: [
      'Implement Okta / Entra ID SSO, PAM, and automated RBAC governance.',
      'Lead vulnerability remediation and cloud posture management initiatives.',
    ],
    requirements: [
      'CISSP or CCSP preferred with 6+ years in enterprise security.',
      'Experience with HIPAA, NIST 800-53, and Azure/AWS security.',
    ],
    skills: ['IAM', 'Okta', 'Zero Trust', 'SIEM', 'HIPAA', 'Cloud Security'],
    benefits: ['Weekly Direct Deposit', 'Health Coverage Available', 'Long-Term Extension'],
    isFeatured: true,
    status: 'Active',
  },
  {
    title: 'Senior Data Platform & Snowflake Engineer',
    company: 'Retail & E-Commerce Group (Demo)',
    location: 'Seattle, WA (Remote)',
    workMode: 'Remote',
    employmentType: 'Full-Time',
    experienceLevel: 'Senior',
    category: 'Data Engineering',
    salaryMin: 145000,
    salaryMax: 172000,
    salaryLabel: '$145,000 - $172,000 / yr',
    description:
      'Modernize omnichannel retail telemetry pipelines using Snowflake, dbt, Apache Kafka, and Spark across petabyte-scale datasets.',
    responsibilities: [
      'Build resilient streaming and batch ELT data models in Snowflake and dbt.',
      'Partner with merchandising analytics teams to deliver real-time KPIs.',
    ],
    requirements: [
      '5+ years building cloud data warehouses and streaming pipelines.',
      'Proficiency in SQL, Python, dbt, and Airflow.',
    ],
    skills: ['Snowflake', 'dbt', 'Python', 'Kafka', 'Airflow', 'SQL'],
    benefits: ['Remote Flexibility', '401(k) Match', 'Comprehensive Benefits'],
    isFeatured: false,
    status: 'Active',
  },
  {
    title: 'SAP S/4HANA Integration Lead',
    company: 'US Industrial Manufacturing (Demo)',
    location: 'Detroit, MI (On-site)',
    workMode: 'On-site',
    employmentType: 'Contract',
    experienceLevel: 'Lead',
    category: 'Enterprise ERP',
    salaryMin: 155000,
    salaryMax: 185000,
    salaryLabel: '$80 - $95 / hr',
    description:
      'Drive end-to-end SAP S/4HANA supply chain and EDI integrations across North American manufacturing facilities.',
    responsibilities: [
      'Lead blueprint workshops, API integrations, and cutover execution.',
      'Coordinate functional and ABAP technical delivery teams.',
    ],
    requirements: [
      '8+ years of SAP ECC / S/4HANA implementation leadership.',
      'Strong understanding of MM, SD, and SAP BTP integration suite.',
    ],
    skills: ['SAP S/4HANA', 'SAP BTP', 'EDI', 'Supply Chain', 'ABAP'],
    benefits: ['Travel Expense Reimbursement', '12-Month Contract'],
    isFeatured: false,
    status: 'Active',
  },
  {
    title: 'DevSecOps & Site Reliability Engineer (SRE)',
    company: 'Telecom Cloud Infrastructure (Demo)',
    location: 'Denver, CO (Hybrid)',
    workMode: 'Hybrid',
    employmentType: 'Full-Time',
    experienceLevel: 'Mid',
    category: 'Cloud & DevOps',
    salaryMin: 120000,
    salaryMax: 145000,
    salaryLabel: '$120,000 - $145,000 / yr',
    description:
      'Automate CI/CD security scanning, SLO monitoring, and Kubernetes resiliency for high-availability telecom APIs.',
    responsibilities: [
      'Manage Prometheus, Grafana, and OpenTelemetry observability stacks.',
      'Embed SAST/DAST and container image signing into GitHub Actions.',
    ],
    requirements: [
      '3-5 years of DevOps, Linux, Docker, and Kubernetes operations.',
    ],
    skills: ['Kubernetes', 'GitHub Actions', 'Prometheus', 'Terraform', 'Linux'],
    benefits: ['401(k) + Match', 'PTO & Holidays', 'Certification Budget'],
    isFeatured: false,
    status: 'Active',
  },
  {
    title: 'Director of Enterprise Technology Delivery',
    company: 'IRONIX Executive Search Mandate (Demo)',
    location: 'Boston, MA (Hybrid)',
    workMode: 'Hybrid',
    employmentType: 'Full-Time',
    experienceLevel: 'Executive',
    category: 'IT Leadership',
    salaryMin: 190000,
    salaryMax: 235000,
    salaryLabel: '$190,000 - $235,000 + Bonus',
    description:
      'Lead cross-functional engineering portfolios, cloud transformation budgets, and global delivery teams for a regulated enterprise organization.',
    responsibilities: [
      'Own engineering roadmap alignment with executive stakeholders.',
      'Scale onshore and offshore agile pods with predictable SLA delivery.',
    ],
    requirements: [
      '12+ years in technology leadership managing multi-million dollar programs.',
    ],
    skills: ['Executive Leadership', 'Agile Transformation', 'Cloud Strategy', 'Vendor Governance'],
    benefits: ['Executive Compensation Package', 'Relocation Support'],
    isFeatured: true,
    status: 'Active',
  },
  {
    title: 'Healthcare Interoperability Engineer (HL7 / FHIR)',
    company: 'Clinical Data Systems (Demo)',
    location: 'Remote (United States)',
    workMode: 'Remote',
    employmentType: 'Contract-to-Hire',
    experienceLevel: 'Mid',
    category: 'Healthcare IT',
    salaryMin: 115000,
    salaryMax: 138000,
    salaryLabel: '$115,000 - $138,000 / yr',
    description:
      'Build HIPAA-compliant FHIR R4 APIs and EHR data exchange pipelines connecting hospital networks nationwide.',
    responsibilities: [
      'Develop HL7 v2 and FHIR integration workflows using modern APIs.',
      'Ensure clinical data privacy, audit logging, and high availability.',
    ],
    requirements: [
      '3+ years working with HL7, FHIR, or Epic/Cerner integration engines.',
    ],
    skills: ['FHIR', 'HL7', 'Node.js', 'Azure', 'HIPAA', 'REST APIs'],
    benefits: ['100% Remote', 'Health Insurance', 'Conversion Bonus'],
    isFeatured: false,
    status: 'Active',
  },
  {
    title: 'Associate Java / Spring Boot Cloud Developer',
    company: 'Digital Banking Platform (Demo)',
    location: 'Charlotte, NC (Hybrid)',
    workMode: 'Hybrid',
    employmentType: 'Full-Time',
    experienceLevel: 'Entry',
    category: 'Software Engineering',
    salaryMin: 85000,
    salaryMax: 105000,
    salaryLabel: '$85,000 - $105,000 / yr',
    description:
      'Join an enterprise engineering team building modernized Java 21 / Spring Boot microservices for digital banking experiences.',
    responsibilities: [
      'Write clean, unit-tested Spring Boot REST services and Kafka consumers.',
      'Participate in agile ceremonies, code reviews, and cloud deployments.',
    ],
    requirements: [
      '1-2 years of Java / Spring Boot development experience or relevant internship.',
    ],
    skills: ['Java', 'Spring Boot', 'Microservices', 'SQL', 'Docker'],
    benefits: ['Mentorship Program', '401(k)', 'Medical & Vision'],
    isFeatured: false,
    status: 'Active',
  },
];

const runSeed = async () => {
  await connectDB(env.mongoUri);

  // Ensure default configurable CompanySettings exists
  await CompanySettings.findOneAndUpdate(
    { key: 'primary' },
    { $setOnInsert: { key: 'primary' } },
    { upsert: true, new: true }
  );

  // Create Admin account if missing
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword || adminPassword.length < 12) {
    throw new Error('Set SEED_ADMIN_EMAIL and a SEED_ADMIN_PASSWORD of at least 12 characters before seeding.');
  }

  let adminUser = await User.findOne({ email: adminEmail });
  if (!adminUser) {
    adminUser = await User.create({
      name: 'IRONIX Admin (Demo)',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      phone: '+1 (000) 000-0000',
    });
    console.log(`Seeded Admin account: ${adminEmail}`);
  }

  // Create Demo Candidate account
  const candidateEmail = 'candidate.demo@ironixtechnology.example.com';
  let candidateUser = await User.findOne({ email: candidateEmail });
  if (!candidateUser) {
    candidateUser = await User.create({
      name: 'Jordan Taylor (Demo Candidate)',
      email: candidateEmail,
      password: 'CandidateDemo!2026',
      role: 'candidate',
      phone: '+1 (000) 000-0001',
    });
    await Candidate.create({
      user: candidateUser._id,
      headline: 'Senior Cloud & Full-Stack Engineer (Demo Profile)',
      location: 'Austin, TX (Open to Remote)',
      experienceYears: 7,
      currentTitle: 'Senior Software Engineer',
      targetRole: 'Lead Full-Stack / Cloud Architect',
      skills: ['React', 'Node.js', 'TypeScript', 'AWS', 'Kubernetes', 'MongoDB'],
      bio: 'Demonstration candidate profile showcasing profile, skills, and application tracking capabilities.',
      availability: '2 Weeks',
      workAuthorization: 'US Citizen',
      expectedSalary: '$155,000 / yr',
    });
    console.log(`Seeded Demo Candidate: ${candidateEmail}`);
  }

  // Create Demo Employer account
  const employerEmail = 'employer.demo@ironixtechnology.example.com';
  let employerUser = await User.findOne({ email: employerEmail });
  if (!employerUser) {
    employerUser = await User.create({
      name: 'Alex Morgan (Demo Employer)',
      email: employerEmail,
      password: 'EmployerDemo!2026',
      role: 'employer',
      phone: '+1 (000) 000-0002',
    });
    await Employer.create({
      user: employerUser._id,
      companyName: 'Apex Cloud Systems (Demo Client)',
      industry: 'Information Technology',
      companySize: '201-500',
      headquarters: 'Dallas, TX (Demo)',
      contactPerson: 'Alex Morgan',
      phone: '+1 (000) 000-0002',
      description: 'Demonstration enterprise employer account for testing staffing request workflows.',
    });
    console.log(`Seeded Demo Employer: ${employerEmail}`);
  }

  const jobCount = await Job.countDocuments();
  if (jobCount === 0) {
    await Job.insertMany(
      demoJobs.map((j) => ({
        ...j,
        postedBy: adminUser._id,
      }))
    );
    console.log(`Seeded ${demoJobs.length} demonstration IT job postings.`);
  }

  const reqCount = await HiringRequest.countDocuments();
  if (reqCount === 0) {
    await HiringRequest.create({
      employerUser: employerUser._id,
      companyName: 'Apex Cloud Systems (Demo Client)',
      contactPerson: 'Alex Morgan',
      businessEmail: employerEmail,
      phoneNumber: '+1 (000) 000-0002',
      jobPosition: 'Senior Kubernetes & AWS Platform Engineers',
      requiredSkills: 'AWS, EKS, Terraform, Python, GitOps',
      numberOfResources: 3,
      employmentType: 'Contract Staffing',
      projectDescription:
        'Demo staffing request for multi-region cloud infrastructure migration across Q2-Q4.',
      additionalRequirements: 'US time zone overlap required.',
      status: 'Reviewing',
    });
  }

  const inqCount = await ContactInquiry.countDocuments();
  if (inqCount === 0) {
    await ContactInquiry.create({
      name: 'Taylor Brooks (Demo Inquiry)',
      email: 'inquiry.demo@example.com',
      company: 'Demo Enterprise Corp',
      subject: 'Enterprise RPO Consultation',
      inquiryType: 'IT Staffing Solutions',
      message: 'Sample contact inquiry record for Admin Dashboard demonstration.',
      status: 'New',
    });
  }

  console.log('Database seeding completed.');
  process.exit(0);
};

if (require.main === module) {
  runSeed().catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  });
}

module.exports = runSeed;
