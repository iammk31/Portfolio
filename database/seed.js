require('dotenv').config();
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

const connectionString = process.env.MASTER_DATABASE_URL || process.env.DATABASE_URL;
const pool = new Pool(
  connectionString
    ? {
      connectionString,
      ssl: connectionString.includes('sslmode=require') || connectionString.includes('neon.tech')
        ? { rejectUnauthorized: false }
        : undefined,
    }
    : {
      host: process.env.POSTGRES_HOST || 'localhost',
      port: Number(process.env.POSTGRES_PORT || 5432),
      database: process.env.POSTGRES_DB || 'portfolio_db',
      user: process.env.POSTGRES_USER || 'portfolio_admin',
      password: process.env.POSTGRES_PASSWORD || 'postgres',
    }
);

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Single Admin Account
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@mohitkumar.dev';
    const adminUsername = process.env.ADMIN_USERNAME || 'mohit_admin';
    const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe@2026!';
    const adminFullName = process.env.ADMIN_FULL_NAME || 'Mohit Kumar';

    const existingAdmin = await client.query('SELECT id FROM admin_accounts LIMIT 1');
    if (existingAdmin.rows.length === 0) {
      const passwordHash = await bcrypt.hash(adminPassword, 12);
      await client.query(
        `INSERT INTO admin_accounts (email, username, full_name, password_hash, role)
         VALUES ($1, $2, $3, $4, 'ADMIN')`,
        [adminEmail, adminUsername, adminFullName, passwordHash]
      );
      console.log(`[seed] Created Admin account (${adminEmail})`);
    }

    // 2. Personal Profile
    const existingProfile = await client.query('SELECT id FROM personal_profiles LIMIT 1');
    if (existingProfile.rows.length === 0) {
      await client.query(
        `INSERT INTO personal_profiles (
          full_name, professional_title, subtitle, short_intro, summary, profile_image_url,
          email, location, availability_status, availability_badge, years_experience_label
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          'Mohit Kumar',
          'Full Stack Developer | Software Engineer',
          'Building Scalable Backend Systems, Microservices & Modern Web Applications',
          'Software Developer focused on full-stack web engineering, resilient REST APIs, distributed microservices, and multi-tenant system design.',
          'Software Developer with experience in building full-stack applications, REST APIs, scalable backend systems, microservices, and multi-tenant applications.',
          '/mohit-cutout.png',
          'mohit@mohitkumar.dev',
          'India',
          'Open to Software Engineering Opportunities',
          true,
          'Full Stack & Backend Engineering',
        ]
      );
    }

    // 3. Professional Interests
    const existingInterests = await client.query('SELECT id FROM professional_interests LIMIT 1');
    if (existingInterests.rows.length === 0) {
      const interests = [
        { label: 'Backend Engineering', icon: 'Server', desc: 'Designing reliable APIs, service layers, and high-throughput server applications.' },
        { label: 'Full Stack Development', icon: 'Layers', desc: 'Connecting responsive React interfaces with structured backend architectures.' },
        { label: 'Microservices Architecture', icon: 'Boxes', desc: 'Decomposing complex domains into maintainable, independently deployable services.' },
        { label: 'Distributed Systems', icon: 'Network', desc: 'Building fault-tolerant workflows across decoupled nodes and data stores.' },
        { label: 'API Development', icon: 'Webhook', desc: 'Crafting versioned, validated, and well-documented RESTful interfaces.' },
        { label: 'Database Design', icon: 'Database', desc: 'Modeling normalized relational schemas, indexing strategies, and query optimization.' },
        { label: 'Event-Driven Architecture', icon: 'Zap', desc: 'Asynchronous service coordination using message brokers like RabbitMQ.' },
        { label: 'Cloud and DevOps', icon: 'Cloud', desc: 'Containerization with Docker, reverse proxies, and AWS infrastructure.' },
        { label: 'AI Integration', icon: 'Sparkles', desc: 'Integrating intelligent automation, OCR, and AI capabilities into practical applications.' },
      ];
      for (let i = 0; i < interests.length; i++) {
        await client.query(
          `INSERT INTO professional_interests (label, description, icon_name, display_order, is_published)
           VALUES ($1, $2, $3, $4, true)`,
          [interests[i].label, interests[i].desc, interests[i].icon, i + 1]
        );
      }
    }

    // 4. About Details
    const existingAbout = await client.query('SELECT id FROM about_details LIMIT 1');
    if (existingAbout.rows.length === 0) {
      await client.query(
        `INSERT INTO about_details (
          headline, journey, background, areas_of_expertise,
          engineering_interests, development_philosophy, career_goals, show_verified_stats
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, true)`,
        [
          'Architecting Reliable Backends & Thoughtful Full-Stack Products',
          'My development journey centers on building real-world software systems from the ground up — progressing from full-stack web applications to multi-tenant platforms, RESTful services, and containerized microservices.',
          'Software Developer with experience in building full-stack applications, REST APIs, scalable backend systems, microservices, and multi-tenant applications across JavaScript/TypeScript, Python, and Java ecosystems.',
          'Full Stack Web Applications (React, Node.js, Express), Relational & NoSQL Data Modeling (PostgreSQL, MySQL, MongoDB), Caching & Messaging (Redis, RabbitMQ), and Microservices Architecture.',
          'Backend Engineering, Distributed Systems, Event-Driven Architecture, API Design, Cloud & DevOps, and practical AI Integration.',
          'Write clean, maintainable, well-structured code with clear service boundaries, strong data integrity, and purposeful user experiences.',
          'Contribute to high-impact engineering teams building scalable distributed platforms, enterprise systems, and developer-grade software products.',
        ]
      );
    }

    // 5. Social Links
    const existingSocials = await client.query('SELECT id FROM social_links LIMIT 1');
    if (existingSocials.rows.length === 0) {
      const socials = [
        { platform: 'GitHub', label: 'GitHub', url: 'https://github.com', icon: 'Github' },
        { platform: 'LinkedIn', label: 'LinkedIn', url: 'https://linkedin.com', icon: 'Linkedin' },
        { platform: 'Email', label: 'Email', url: 'mailto:mohit@mohitkumar.dev', icon: 'Mail' },
      ];
      for (let i = 0; i < socials.length; i++) {
        await client.query(
          `INSERT INTO social_links (platform, label, url, icon_name, display_order, is_published)
           VALUES ($1, $2, $3, $4, $5, true)`,
          [socials[i].platform, socials[i].label, socials[i].url, socials[i].icon, i + 1]
        );
      }
    }

    // 6. Skill Categories & Technical Skills
    const existingSkillCats = await client.query('SELECT id FROM skill_categories LIMIT 1');
    if (existingSkillCats.rows.length === 0) {
      const categories = [
        { name: 'Frontend Development', slug: 'frontend-development', icon: 'Monitor', desc: 'Interactive user interfaces and modern client-side engineering.' },
        { name: 'Backend Development', slug: 'backend-development', icon: 'Server', desc: 'APIs, business logic, authentication, and server runtimes.' },
        { name: 'Programming Languages', slug: 'programming-languages', icon: 'Code2', desc: 'Core programming languages used across full-stack and backend systems.' },
        { name: 'Databases', slug: 'databases', icon: 'Database', desc: 'Relational databases, document stores, and in-memory caching engines.' },
        { name: 'Microservices and Architecture', slug: 'microservices-architecture', icon: 'Boxes', desc: 'Distributed communication, message brokers, and API patterns.' },
        { name: 'DevOps and Cloud', slug: 'devops-cloud', icon: 'Cloud', desc: 'Containerization, deployment workflows, and cloud platforms.' },
        { name: 'Tools and Technologies', slug: 'tools-technologies', icon: 'Wrench', desc: 'Version control, developer tooling, and engineering workflows.' },
      ];

      const catMap = {};
      for (let i = 0; i < categories.length; i++) {
        const res = await client.query(
          `INSERT INTO skill_categories (name, slug, description, icon_name, display_order, is_published)
           VALUES ($1, $2, $3, $4, $5, true) RETURNING id`,
          [categories[i].name, categories[i].slug, categories[i].desc, categories[i].icon, i + 1]
        );
        catMap[categories[i].slug] = res.rows[0].id;
      }

      const skills = [
        { name: 'React.js', slug: 'react-js', cat: 'frontend-development', icon: 'Atom', status: 'core', featured: true, desc: 'Component-driven UI development, state management, hooks, and interactive SPAs.' },
        { name: 'Node.js', slug: 'node-js', cat: 'backend-development', icon: 'Server', status: 'core', featured: true, desc: 'Event-driven server runtime for scalable APIs and microservices.' },
        { name: 'Express.js', slug: 'express-js', cat: 'backend-development', icon: 'Route', status: 'core', featured: true, desc: 'RESTful API routing, middleware pipelines, and service gateways.' },
        { name: 'Spring Boot', slug: 'spring-boot', cat: 'backend-development', icon: 'Leaf', status: 'learning', featured: false, desc: 'Enterprise Java backend services, dependency injection, and REST APIs.' },
        { name: 'JavaScript', slug: 'javascript', cat: 'programming-languages', icon: 'FileCode', status: 'core', featured: true, desc: 'ES6+ asynchronous programming across frontend and Node.js backends.' },
        { name: 'TypeScript', slug: 'typescript', cat: 'programming-languages', icon: 'Braces', status: 'proficient', featured: true, desc: 'Static typing and interfaces for maintainable full-stack codebases.' },
        { name: 'Python', slug: 'python', cat: 'programming-languages', icon: 'Terminal', status: 'proficient', featured: false, desc: 'Backend scripting, automation, data processing, and AI integrations.' },
        { name: 'Java', slug: 'java', cat: 'programming-languages', icon: 'Coffee', status: 'proficient', featured: false, desc: 'Object-oriented backend development and Spring ecosystem foundations.' },
        { name: 'PostgreSQL', slug: 'postgresql', cat: 'databases', icon: 'Database', status: 'core', featured: true, desc: 'Relational schema design, indexing, transactions, and analytical queries.' },
        { name: 'MongoDB', slug: 'mongodb', cat: 'databases', icon: 'HardDrive', status: 'proficient', featured: false, desc: 'Flexible document storage and aggregation pipelines for web applications.' },
        { name: 'MySQL', slug: 'mysql', cat: 'databases', icon: 'Table', status: 'proficient', featured: false, desc: 'Structured relational data modeling and transactional persistence.' },
        { name: 'Redis', slug: 'redis', cat: 'databases', icon: 'Zap', status: 'proficient', featured: true, desc: 'In-memory caching, session storage, and low-latency data structures.' },
        { name: 'RabbitMQ', slug: 'rabbitmq', cat: 'microservices-architecture', icon: 'Share2', status: 'proficient', featured: true, desc: 'Asynchronous message brokering, topic exchanges, and worker queues.' },
        { name: 'REST APIs', slug: 'rest-apis', cat: 'microservices-architecture', icon: 'Webhook', status: 'core', featured: true, desc: 'Resource-oriented API contracts, validation, pagination, and auth.' },
        { name: 'Microservices Architecture', slug: 'microservices-architecture-skill', cat: 'microservices-architecture', icon: 'Boxes', status: 'proficient', featured: true, desc: 'Service boundaries, API gateways, async events, and independent scaling.' },
        { name: 'Docker', slug: 'docker', cat: 'devops-cloud', icon: 'Container', status: 'proficient', featured: true, desc: 'Multi-service containerization, Dockerfiles, and Docker Compose orchestration.' },
        { name: 'AWS', slug: 'aws', cat: 'devops-cloud', icon: 'Cloud', status: 'proficient', featured: false, desc: 'Cloud compute, storage, networking, and deployment infrastructure.' },
        { name: 'Git', slug: 'git', cat: 'tools-technologies', icon: 'GitBranch', status: 'core', featured: false, desc: 'Distributed version control, branching workflows, and collaborative reviews.' },
      ];

      for (let i = 0; i < skills.length; i++) {
        const s = skills[i];
        await client.query(
          `INSERT INTO skills (category_id, name, slug, icon_name, status, description, is_featured, display_order, is_published)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)`,
          [catMap[s.cat], s.name, s.slug, s.icon, s.status, s.desc, s.featured, i + 1]
        );
      }
    }

    // 7. Project Categories & Initial 10 Portfolio Projects
    const existingProjCats = await client.query('SELECT id FROM project_categories LIMIT 1');
    if (existingProjCats.rows.length === 0) {
      const pCats = [
        { name: 'Enterprise & Productivity', slug: 'enterprise-productivity', color: '#3b82f6', desc: 'Enterprise resource, project, expense, and HR management platforms.' },
        { name: 'FinTech & Verification', slug: 'fintech-verification', color: '#8b5cf6', desc: 'Identity verification, compliance, and trust workflows.' },
        { name: 'AI & Automation', slug: 'ai-automation', color: '#06b6d4', desc: 'Intelligent recruitment and automated analysis applications.' },
        { name: 'Healthcare & Operations', slug: 'healthcare-operations', color: '#10b981', desc: 'Clinical and operational management software.' },
        { name: 'IoT & Aerial Systems', slug: 'iot-aerial-systems', color: '#f59e0b', desc: 'Drone and connected device software systems.' },
        { name: 'Full Stack Applications', slug: 'full-stack-applications', color: '#ec4899', desc: 'End-to-end web platforms and software systems.' },
      ];

      const pCatMap = {};
      for (let i = 0; i < pCats.length; i++) {
        const res = await client.query(
          `INSERT INTO project_categories (name, slug, description, color_accent, display_order, is_published)
           VALUES ($1, $2, $3, $4, $5, true) RETURNING id`,
          [pCats[i].name, pCats[i].slug, pCats[i].desc, pCats[i].color, i + 1]
        );
        pCatMap[pCats[i].slug] = res.rows[0].id;
      }

      const initialProjects = [
        {
          name: 'PlanIQ',
          slug: 'planiq',
          tagline: 'Project Management System',
          category: 'enterprise-productivity',
          short_desc: 'Full-stack project management platform for organizing tasks, workflows, milestones, and team collaboration.',
          featured: true,
          status: 'completed',
        },
        {
          name: 'VerifyChain',
          slug: 'verifychain',
          tagline: 'KYC/KYB Verification Platform',
          category: 'fintech-verification',
          short_desc: 'Identity and business verification platform designed for structured KYC/KYB onboarding and compliance workflows.',
          featured: true,
          status: 'completed',
        },
        {
          name: 'EEMS / ExpenseFlow',
          slug: 'eems-expenseflow',
          tagline: 'Enterprise Expense Management System',
          category: 'enterprise-productivity',
          short_desc: 'Enterprise expense tracking, submission, approval workflow, and financial reporting platform.',
          featured: true,
          status: 'completed',
        },
        {
          name: 'Recruiter AI',
          slug: 'recruiter-ai',
          tagline: 'AI-Based Recruitment Platform',
          category: 'ai-automation',
          short_desc: 'AI-assisted recruitment platform supporting candidate evaluation, hiring pipelines, and talent workflows.',
          featured: true,
          status: 'completed',
        },
        {
          name: 'GPC',
          slug: 'gpc',
          tagline: 'Software Application Platform',
          category: 'full-stack-applications',
          short_desc: 'Full-stack software application built with structured backend services and interactive frontend views.',
          featured: false,
          status: 'completed',
        },
        {
          name: 'Enterprise Operations Suite',
          slug: 'enterprise-operations-suite',
          tagline: 'Enterprise Workflow & EEMS Extension System',
          category: 'enterprise-productivity',
          short_desc: 'Multi-module enterprise application supporting internal operations, approvals, and organizational management.',
          featured: false,
          status: 'completed',
        },
        {
          name: 'HRMS',
          slug: 'hrms',
          tagline: 'Human Resource Management System',
          category: 'enterprise-productivity',
          short_desc: 'Human resource management platform for employee records, organizational workflows, and HR operations.',
          featured: false,
          status: 'completed',
        },
        {
          name: 'CAIN',
          slug: 'cain',
          tagline: 'Intelligent Application System',
          category: 'ai-automation',
          short_desc: 'Software engineering project focused on modular backend APIs and streamlined application workflows.',
          featured: false,
          status: 'completed',
        },
        {
          name: 'Flygrid-Drone',
          slug: 'flygrid-drone',
          tagline: 'Drone Operations & Management System',
          category: 'iot-aerial-systems',
          short_desc: 'Application platform for drone mission coordination, telemetry workflows, and operational management.',
          featured: true,
          status: 'completed',
        },
        {
          name: 'Clinic Management System',
          slug: 'clinic-management-system',
          tagline: 'Healthcare Clinic Operations Platform',
          category: 'healthcare-operations',
          short_desc: 'Healthcare management system designed for clinic appointments, patient records, and administrative workflows.',
          featured: false,
          status: 'completed',
        },
      ];

      for (let i = 0; i < initialProjects.length; i++) {
        const p = initialProjects[i];
        const projRes = await client.query(
          `INSERT INTO projects (
            category_id, name, slug, tagline, short_description, detailed_description,
            status, is_featured, is_published, display_order
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true, $9) RETURNING id`,
          [
            pCatMap[p.category],
            p.name,
            p.slug,
            p.tagline,
            p.short_desc,
            `${p.name} (${p.tagline}) is configured as an editable portfolio case study. Update architecture, screenshots, repository links, and implementation details anytime through the Admin Dashboard.`,
            p.status,
            p.featured,
            i + 1,
          ]
        );

        await client.query(
          `INSERT INTO project_case_studies (project_id, overview, my_role)
           VALUES ($1, $2, $3)`,
          [
            projRes.rows[0].id,
            p.short_desc,
            'Full Stack Developer',
          ]
        );
      }
    }

    // 8. Learning Topics ("Always Learning. Always Building.")
    const existingLearning = await client.query('SELECT id FROM learning_topics LIMIT 1');
    if (existingLearning.rows.length === 0) {
      const topics = [
        { name: 'Advanced RabbitMQ', status: 'in_progress', pct: 65, icon: 'Share2', desc: 'Dead-letter exchanges, publisher confirms, quorum queues, and resilient retry topologies.' },
        { name: 'Microservices Architecture', status: 'practicing', pct: 75, icon: 'Boxes', desc: 'Service decomposition, API gateway patterns, distributed tracing, and eventual consistency.' },
        { name: 'Redis Caching', status: 'practicing', pct: 70, icon: 'Zap', desc: 'Cache-aside invalidation strategies, distributed locks, rate limiting, and pub/sub patterns.' },
        { name: 'Azure', status: 'exploring', pct: 40, icon: 'Cloud', desc: 'Cloud container hosting, managed databases, identity services, and DevOps pipelines on Azure.' },
        { name: 'Java and Spring Boot', status: 'in_progress', pct: 60, icon: 'Coffee', desc: 'Spring Web, Spring Data JPA, security filters, and enterprise REST service patterns.' },
        { name: 'Cryptography with Node.js', status: 'exploring', pct: 50, icon: 'ShieldCheck', desc: 'WebCrypto / Node crypto module, asymmetric signing, key derivation, and envelope encryption.' },
        { name: 'AI and OCR integration', status: 'in_progress', pct: 55, icon: 'ScanText', desc: 'Document text extraction pipelines, LLM structured outputs, and automated verification workflows.' },
      ];
      for (let i = 0; i < topics.length; i++) {
        const t = topics[i];
        await client.query(
          `INSERT INTO learning_topics (
            topic_name, description, learning_status, progress_percentage,
            icon_name, display_order, is_published
          ) VALUES ($1, $2, $3, $4, $5, $6, true)`,
          [t.name, t.desc, t.status, t.pct, t.icon, i + 1]
        );
      }
    }

    // 9. Currently Working On ("What I'm Building Right Now")
    const existingWorking = await client.query('SELECT id FROM current_activities LIMIT 1');
    if (existingWorking.rows.length === 0) {
      await client.query(
        `INSERT INTO current_activities (
          project_name, activity_title, description,
          features_being_implemented, technologies, current_challenges,
          progress_percentage, progress_status, latest_update_date, is_active, is_published, display_order
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_DATE, true, true, 1)`,
        [
          'Personal Developer Portfolio & Microservices CMS',
          'Microservices Architecture, Interactive Case Studies & Admin Control Plane',
          'Engineering a personal portfolio powered by 9 Node.js microservices, PostgreSQL, Redis caching, RabbitMQ event logging, and a React + Framer Motion experience.',
          ['API Gateway routing & aggregated bootstrap cache', 'Interactive project architecture diagrams', 'Private 24-module Admin CMS'],
          ['React.js', 'Node.js', 'Express.js', 'PostgreSQL', 'Redis', 'RabbitMQ', 'Docker', 'Nginx'],
          ['Keeping public endpoints strictly cached while invalidating immediately on Admin writes'],
          90,
          'Active Development',
        ]
      );
    }

    // 10. Website Sections (Order & Visibility controlled by Admin)
    const existingSections = await client.query('SELECT id FROM website_sections LIMIT 1');
    if (existingSections.rows.length === 0) {
      const sections = [
        { key: 'hero', title: 'Hero', subtitle: 'Introduction & Quick Actions' },
        { key: 'about', title: 'About Me', subtitle: 'Engineering Background & Philosophy' },
        { key: 'skills', title: 'Technical Skills', subtitle: 'Core Stack & Ecosystem' },
        { key: 'projects', title: 'Featured Projects', subtitle: 'Software Engineering Case Studies' },
        { key: 'experience', title: 'Professional Experience', subtitle: 'Career Timeline' },
        { key: 'currently_working', title: "What I'm Building Right Now", subtitle: 'Active Engineering Focus' },
        { key: 'learning', title: 'Always Learning. Always Building.', subtitle: 'Current Technical Exploration' },
        { key: 'timeline', title: 'Development Journey', subtitle: 'Milestones & Growth' },
        { key: 'certifications', title: 'Certifications & Achievements', subtitle: 'Verified Credentials & Recognition' },
        { key: 'contact', title: 'Get In Touch', subtitle: 'Direct Contact & Inquiries' },
      ];
      for (let i = 0; i < sections.length; i++) {
        await client.query(
          `INSERT INTO website_sections (section_key, title, subtitle, is_enabled, display_order)
           VALUES ($1, $2, $3, true, $4)`,
          [sections[i].key, sections[i].title, sections[i].subtitle, i + 1]
        );
      }
    }

    // 11. Navigation Items
    const existingNav = await client.query('SELECT id FROM navigation_items LIMIT 1');
    if (existingNav.rows.length === 0) {
      const navItems = [
        { label: 'About', href: '#about', location: 'header' },
        { label: 'Skills', href: '#skills', location: 'header' },
        { label: 'Projects', href: '#projects', location: 'header' },
        { label: 'Building Now', href: '#currently-working', location: 'header' },
        { label: 'Learning', href: '#learning', location: 'header' },
        { label: 'Contact', href: '#contact', location: 'header' },
        { label: 'All Projects', href: '/projects', location: 'footer' },
        { label: 'Contact', href: '#contact', location: 'footer' },
      ];
      for (let i = 0; i < navItems.length; i++) {
        await client.query(
          `INSERT INTO navigation_items (label, href, location, is_external, is_enabled, display_order)
           VALUES ($1, $2, $3, false, true, $4)`,
          [navItems[i].label, navItems[i].href, navItems[i].location, i + 1]
        );
      }
    }

    // 12. SEO Metadata
    const existingSeo = await client.query('SELECT id FROM seo_metadata LIMIT 1');
    if (existingSeo.rows.length === 0) {
      const seoPages = [
        {
          page_key: 'home',
          title: 'Mohit Kumar — Full Stack Developer | Software Engineer',
          desc: 'Personal developer portfolio of Mohit Kumar. Full Stack Developer specializing in Node.js, React, PostgreSQL, Microservices, Redis, RabbitMQ, and scalable backend architectures.',
          keywords: 'Mohit Kumar, Full Stack Developer, Software Engineer, Node.js, React, Microservices, PostgreSQL, Backend Engineering',
        },
        {
          page_key: 'projects',
          title: 'Projects & Case Studies — Mohit Kumar',
          desc: 'Explore full-stack, enterprise, AI, and distributed software engineering projects built by Mohit Kumar.',
          keywords: 'Software Projects, Case Studies, PlanIQ, VerifyChain, EEMS, Recruiter AI, Flygrid-Drone',
        },
      ];
      for (const s of seoPages) {
        await client.query(
          `INSERT INTO seo_metadata (page_key, meta_title, meta_description, meta_keywords)
           VALUES ($1, $2, $3, $4)`,
          [s.page_key, s.title, s.desc, s.keywords]
        );
      }
    }

    // 13. Site Settings
    const existingSettings = await client.query('SELECT id FROM site_settings LIMIT 1');
    if (existingSettings.rows.length === 0) {
      await client.query(
        `INSERT INTO site_settings (
          site_title, site_tagline, primary_email, footer_text, copyright_text,
          maintenance_mode, theme_mode, accent_primary, accent_secondary,
          glass_opacity, enable_animations, enable_custom_cursor
        ) VALUES ($1, $2, $3, $4, $5, false, 'dark', '#3b82f6', '#8b5cf6', 0.65, true, true)`,
        [
          'Mohit Kumar — Full Stack Developer',
          'Full Stack Developer | Software Engineer',
          'mohit@mohitkumar.dev',
          'Engineered with React, Node.js Microservices, PostgreSQL, Redis & RabbitMQ.',
          '© 2026 Mohit Kumar. All rights reserved.',
        ]
      );
    }

    await client.query('COMMIT');
    console.log('[seed] Portfolio initial seed completed successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[seed] Seed failed:', err);
    throw err;
  } finally {
    client.release();
  }
}

seed()
  .then(async () => {
    await pool.end();
    process.exit(0);
  })
  .catch(async () => {
    await pool.end();
    process.exit(1);
  });
