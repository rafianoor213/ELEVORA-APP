export type RoadmapLesson = {
  id: string;
  stage: string;
  skill: string;
  detail: string;
  time: string;
  resource: string;
};

export type CareerPathway = {
  id: string;
  family: string;
  summary: string;
  skills: string[];
  lessons: RoadmapLesson[];
  evidence: string;
};

const pathways: Record<string, Omit<CareerPathway, 'id'>> = {
  software: {
    family: 'Software & Application Development',
    summary: 'Build reliable applications from interface and API design through testing, deployment and collaboration.',
    skills: ['Programming fundamentals', 'Data structures & algorithms', 'Web or app development', 'Databases & SQL', 'API design & integration', 'Git & collaborative development', 'Testing & debugging'],
    lessons: [
      { id: 'programming', stage: '01', skill: 'Programming fundamentals', detail: 'Choose a primary language, write functions, work with collections and understand debugging.', time: '8–12 hours', resource: 'https://www.freecodecamp.org/learn/' },
      { id: 'algorithms', stage: '02', skill: 'Data structures & algorithms', detail: 'Practice arrays, maps, stacks, queues, trees, graphs and complexity analysis.', time: '10–14 hours', resource: 'https://visualgo.net/en' },
      { id: 'app-development', stage: '03', skill: 'Web or app development', detail: 'Build a role-appropriate application with reusable components, state and accessible interfaces.', time: '12–16 hours', resource: 'https://developer.mozilla.org/en-US/docs/Learn' },
      { id: 'database', stage: '04', skill: 'Databases & SQL', detail: 'Model relational data, write queries and understand indexes and transactions.', time: '6–8 hours', resource: 'https://www.postgresql.org/docs/current/tutorial.html' },
      { id: 'api-testing', stage: '05', skill: 'API design & integration', detail: 'Connect services, validate input, handle errors and test API contracts.', time: '6–8 hours', resource: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch' },
      { id: 'git-team', stage: '06', skill: 'Git & collaborative development', detail: 'Use branches, pull requests, code reviews and clear project documentation.', time: '3–4 hours', resource: 'https://docs.github.com/en/get-started' },
      { id: 'quality', stage: '07', skill: 'Testing & debugging', detail: 'Add unit and integration tests, inspect failures and improve reliability.', time: '5–7 hours', resource: 'https://vitest.dev/guide/' }
    ],
    evidence: 'Evidence ideas: a deployed application, readable repository, tests, API documentation and a short architecture explanation.'
  },
  database: {
    family: 'Database & Data Platform Administration',
    summary: 'Design, query, secure and maintain reliable data stores, with a focus on SQL, database operations and recovery.',
    skills: ['Relational database concepts', 'SQL & query optimization', 'Database administration & security', 'Backup, recovery & reliability', 'Linux or server fundamentals', 'Data modelling & documentation'],
    lessons: [
      { id: 'relational', stage: '01', skill: 'Relational database concepts', detail: 'Understand tables, keys, relationships, normalization and transactions.', time: '5–7 hours', resource: 'https://www.postgresql.org/docs/current/tutorial.html' },
      { id: 'sql', stage: '02', skill: 'SQL & query optimization', detail: 'Write joins, aggregations, subqueries and inspect query plans and indexes.', time: '7–9 hours', resource: 'https://use-the-index-luke.com/' },
      { id: 'admin', stage: '03', skill: 'Database administration & security', detail: 'Practice roles, privileges, access control, updates and secure configuration.', time: '6–8 hours', resource: 'https://www.postgresql.org/docs/current/admin.html' },
      { id: 'backup', stage: '04', skill: 'Backup, recovery & reliability', detail: 'Understand backups, restore tests, replication concepts and recovery objectives.', time: '5–7 hours', resource: 'https://www.postgresql.org/docs/current/backup.html' },
      { id: 'servers', stage: '05', skill: 'Linux or server fundamentals', detail: 'Learn services, logs, storage, permissions and basic server troubleshooting.', time: '5–7 hours', resource: 'https://ubuntu.com/server/docs' },
      { id: 'model', stage: '06', skill: 'Data modelling & documentation', detail: 'Create an ER diagram, data dictionary and operational runbook.', time: '3–5 hours', resource: 'https://www.postgresql.org/docs/current/ddl.html' }
    ],
    evidence: 'Evidence ideas: a normalized schema, optimized SQL queries, tested backup/restore procedure and database operations runbook.'
  },
  data: {
    family: 'Data, AI & Analytics',
    summary: 'Turn raw data into trustworthy analysis, models or data products using statistics, programming and clear communication.',
    skills: ['Python programming', 'Statistics & probability', 'SQL & data modelling', 'Data cleaning & visualization', 'Machine learning fundamentals', 'Model evaluation & experimentation', 'Data storytelling'],
    lessons: [
      { id: 'python', stage: '01', skill: 'Python programming', detail: 'Use Python, notebooks, functions and core data structures for reproducible analysis.', time: '8–10 hours', resource: 'https://docs.python.org/3/tutorial/' },
      { id: 'statistics', stage: '02', skill: 'Statistics & probability', detail: 'Study distributions, sampling, hypothesis testing, correlation and uncertainty.', time: '8–10 hours', resource: 'https://www.khanacademy.org/math/statistics-probability' },
      { id: 'sql', stage: '03', skill: 'SQL & data modelling', detail: 'Query relational data, join tables, aggregate results and design useful schemas.', time: '6–8 hours', resource: 'https://www.postgresql.org/docs/current/tutorial.html' },
      { id: 'cleaning', stage: '04', skill: 'Data cleaning & visualization', detail: 'Handle missing values, outliers and inconsistent formats; communicate patterns with charts.', time: '8–10 hours', resource: 'https://pandas.pydata.org/docs/getting_started/intro_tutorials/' },
      { id: 'ml', stage: '05', skill: 'Machine learning fundamentals', detail: 'Learn supervised learning, feature engineering, baselines and leakage prevention.', time: '10–12 hours', resource: 'https://scikit-learn.org/stable/getting_started.html' },
      { id: 'evaluation', stage: '06', skill: 'Model evaluation & experimentation', detail: 'Choose suitable metrics, validate models and explain limitations and uncertainty.', time: '5–7 hours', resource: 'https://developers.google.com/machine-learning/crash-course' },
      { id: 'storytelling', stage: '07', skill: 'Data storytelling', detail: 'Create a concise report or dashboard that connects evidence to a decision.', time: '4–6 hours', resource: 'https://www.kaggle.com/learn' }
    ],
    evidence: 'Evidence ideas: a documented analysis notebook, reproducible dataset pipeline, evaluated model and decision-focused dashboard.'
  },
  cyber: {
    family: 'Cybersecurity',
    summary: 'Protect systems through networking knowledge, secure configuration, threat analysis and responsible testing.',
    skills: ['Networking & TCP/IP', 'Linux & operating systems', 'Security fundamentals', 'Scripting & automation', 'Vulnerability assessment', 'Incident analysis & reporting'],
    lessons: [
      { id: 'networking', stage: '01', skill: 'Networking & TCP/IP', detail: 'Understand OSI, TCP/IP, subnetting, DNS, routing and common network services.', time: '8–10 hours', resource: 'https://skillsforall.com/' },
      { id: 'linux', stage: '02', skill: 'Linux & operating systems', detail: 'Practice users, permissions, processes, logs, services and shell basics.', time: '6–8 hours', resource: 'https://ubuntu.com/tutorials' },
      { id: 'security', stage: '03', skill: 'Security fundamentals', detail: 'Learn threat modelling, least privilege, encryption, identity and secure defaults.', time: '6–8 hours', resource: 'https://owasp.org/www-project-top-ten/' },
      { id: 'scripting', stage: '04', skill: 'Scripting & automation', detail: 'Use Python or shell scripts to automate safe log and configuration checks.', time: '5–7 hours', resource: 'https://docs.python.org/3/tutorial/' },
      { id: 'assessment', stage: '05', skill: 'Vulnerability assessment', detail: 'Practice only in authorized labs; document scope, findings, severity and remediation.', time: '8–10 hours', resource: 'https://owasp.org/www-project-web-security-testing-guide/' },
      { id: 'incident', stage: '06', skill: 'Incident analysis & reporting', detail: 'Read logs, build timelines and write clear incident and remediation reports.', time: '5–7 hours', resource: 'https://www.cisa.gov/resources-tools'
      }
    ],
    evidence: 'Evidence ideas: authorized lab write-ups, secure configuration checklist, threat model and a responsible vulnerability report.'
  },
  cloud: {
    family: 'Cloud, Systems & Networking',
    summary: 'Operate dependable infrastructure through Linux, networks, cloud services, automation and observability.',
    skills: ['Networking & TCP/IP', 'Linux & system administration', 'Cloud platform fundamentals', 'Scripting & automation', 'Containers & deployment', 'Monitoring & incident response'],
    lessons: [
      { id: 'network', stage: '01', skill: 'Networking & TCP/IP', detail: 'Learn addressing, subnetting, DNS, routing, firewalls and network troubleshooting.', time: '8–10 hours', resource: 'https://skillsforall.com/' },
      { id: 'systems', stage: '02', skill: 'Linux & system administration', detail: 'Manage users, services, storage, permissions, logs and shell tools.', time: '8–10 hours', resource: 'https://ubuntu.com/server/docs' },
      { id: 'cloud-platform', stage: '03', skill: 'Cloud platform fundamentals', detail: 'Understand compute, storage, identity, virtual networks and cost-aware architecture.', time: '8–10 hours', resource: 'https://aws.amazon.com/training/learn-about/' },
      { id: 'automation', stage: '04', skill: 'Scripting & automation', detail: 'Automate repeatable operations and configuration using scripts and infrastructure as code.', time: '6–8 hours', resource: 'https://developer.hashicorp.com/terraform/tutorials' },
      { id: 'containers', stage: '05', skill: 'Containers & deployment', detail: 'Package and deploy services; understand images, containers and release workflows.', time: '6–8 hours', resource: 'https://docs.docker.com/get-started/' },
      { id: 'observability', stage: '06', skill: 'Monitoring & incident response', detail: 'Use logs, metrics and alerts to diagnose incidents and improve service reliability.', time: '5–7 hours', resource: 'https://sre.google/sre-book/table-of-contents/' }
    ],
    evidence: 'Evidence ideas: a documented cloud deployment, infrastructure diagram, automation script and monitoring/incident exercise.'
  },
  finance: {
    family: 'Finance, Banking & Accounting',
    summary: 'Combine financial statements, quantitative analysis, controls and clear business recommendations.',
    skills: ['Accounting & financial statements', 'Excel & spreadsheet modelling', 'Financial analysis & ratios', 'Statistics & quantitative reasoning', 'Risk, controls & compliance', 'Business communication'],
    lessons: [
      { id: 'accounting', stage: '01', skill: 'Accounting & financial statements', detail: 'Understand income statements, balance sheets, cash flows and how they connect.', time: '8–10 hours', resource: 'https://www.khanacademy.org/economics-finance-domain/core-finance' },
      { id: 'spreadsheets', stage: '02', skill: 'Excel & spreadsheet modelling', detail: 'Use formulas, lookups, pivot tables, validation and transparent model assumptions.', time: '6–8 hours', resource: 'https://support.microsoft.com/excel' },
      { id: 'analysis', stage: '03', skill: 'Financial analysis & ratios', detail: 'Interpret profitability, liquidity, leverage and cash-flow indicators.', time: '6–8 hours', resource: 'https://www.cfainstitute.org/en/programs/investment-foundations' },
      { id: 'quant', stage: '04', skill: 'Statistics & quantitative reasoning', detail: 'Work with percentages, distributions, forecasts and scenario analysis.', time: '5–7 hours', resource: 'https://www.khanacademy.org/math/statistics-probability' },
      { id: 'risk', stage: '05', skill: 'Risk, controls & compliance', detail: 'Understand internal controls, operational risk, documentation and ethical obligations.', time: '5–7 hours', resource: 'https://www.ifrs.org/issued-standards/list-of-standards/' },
      { id: 'communication', stage: '06', skill: 'Business communication', detail: 'Turn analysis into a concise memo, presentation and defensible recommendation.', time: '3–4 hours', resource: 'https://www.coursera.org/learn/wharton-communication-skills' }
    ],
    evidence: 'Evidence ideas: a sourced financial statement analysis, transparent spreadsheet model and short investment or credit memo.'
  },
  business: {
    family: 'Business, Management & Operations',
    summary: 'Use research, structured analysis, process improvement and stakeholder communication to solve business problems.',
    skills: ['Business fundamentals', 'Research & problem framing', 'Excel & data analysis', 'Process & project management', 'Communication & presentation', 'Evidence-based decision making'],
    lessons: [
      { id: 'business', stage: '01', skill: 'Business fundamentals', detail: 'Understand customers, value propositions, business models and organizational functions.', time: '5–7 hours', resource: 'https://www.saylor.org/courses/bus101/' },
      { id: 'research', stage: '02', skill: 'Research & problem framing', detail: 'Define a problem, identify stakeholders and collect reliable evidence.', time: '5–7 hours', resource: 'https://www.open.edu/openlearn/' },
      { id: 'excel', stage: '03', skill: 'Excel & data analysis', detail: 'Clean data, use formulas and pivot tables, then communicate trends.', time: '6–8 hours', resource: 'https://support.microsoft.com/excel' },
      { id: 'process', stage: '04', skill: 'Process & project management', detail: 'Map workflows, set measurable outcomes and track delivery risks.', time: '6–8 hours', resource: 'https://www.atlassian.com/agile/project-management' },
      { id: 'communication', stage: '05', skill: 'Communication & presentation', detail: 'Write concise updates and present recommendations for different audiences.', time: '4–5 hours', resource: 'https://www.toastmasters.org/resources' },
      { id: 'decisions', stage: '06', skill: 'Evidence-based decision making', detail: 'Compare options, state assumptions and define success measures.', time: '4–5 hours', resource: 'https://www.khanacademy.org/economics-finance-domain' }
    ],
    evidence: 'Evidence ideas: a business case, process map, market research brief and KPI dashboard.'
  },
  engineering: {
    family: 'Engineering & Applied Technology',
    summary: 'Build strong engineering fundamentals, use measurement and simulation, and demonstrate safe, documented design work.',
    skills: ['Engineering mathematics & physics', 'Core discipline fundamentals', 'CAD, simulation or technical tools', 'Measurement & data analysis', 'Design, safety & standards', 'Technical documentation'],
    lessons: [
      { id: 'maths', stage: '01', skill: 'Engineering mathematics & physics', detail: 'Refresh the mathematics and physics that underpin your chosen engineering discipline.', time: '8–10 hours', resource: 'https://www.khanacademy.org/science/physics' },
      { id: 'discipline', stage: '02', skill: 'Core discipline fundamentals', detail: 'Study the core systems, components and principles used in your target engineering role.', time: '8–12 hours', resource: 'https://ocw.mit.edu/' },
      { id: 'tools', stage: '03', skill: 'CAD, simulation or technical tools', detail: 'Practice an appropriate design, modelling, simulation or analysis workflow.', time: '6–10 hours', resource: 'https://www.autodesk.com/education/edu-software/overview' },
      { id: 'measurement', stage: '04', skill: 'Measurement & data analysis', detail: 'Collect, validate and interpret measurements; explain uncertainty and limitations.', time: '5–7 hours', resource: 'https://www.nist.gov/education' },
      { id: 'safety', stage: '05', skill: 'Design, safety & standards', detail: 'Identify constraints, safety risks and relevant professional standards before proposing a design.', time: '5–7 hours', resource: 'https://www.ieee.org/about/ethics/index.html' },
      { id: 'documentation', stage: '06', skill: 'Technical documentation', detail: 'Prepare calculations, drawings, test records and a concise engineering report.', time: '3–5 hours', resource: 'https://ocw.mit.edu/' }
    ],
    evidence: 'Evidence ideas: a supervised or simulation-based design project, test results, calculations and a technical report.'
  },
  electrical: {
    family: 'Electrical, Electronics & Telecommunications',
    summary: 'Build circuit, signals, power and communications foundations, then validate designs through simulation and safe lab practice.',
    skills: ['Circuit theory & electronics', 'Electrical machines & power systems', 'Signals, communication & RF', 'Digital systems & embedded basics', 'Simulation & measurement tools', 'Safety & technical documentation'],
    lessons: [
      { id: 'circuits', stage: '01', skill: 'Circuit theory & electronics', detail: 'Study circuit analysis and the behavior of resistors, capacitors, inductors, diodes and transistors.', time: '8–10 hours', resource: 'https://www.allaboutcircuits.com/textbook/' },
      { id: 'power', stage: '02', skill: 'Electrical machines & power systems', detail: 'For power pathways, focus on motors, transformers, generators and power distribution fundamentals.', time: '8–10 hours', resource: 'https://ocw.mit.edu/' },
      { id: 'signals', stage: '03', skill: 'Signals, communication & RF', detail: 'Learn signals, antennas, optical fibre, microwave and communication-system basics.', time: '8–10 hours', resource: 'https://www.analog.com/en/education/education-library.html' },
      { id: 'digital', stage: '04', skill: 'Digital systems & embedded basics', detail: 'Explore logic, microcontrollers, interfaces and introductory VLSI concepts.', time: '6–8 hours', resource: 'https://docs.arduino.cc/learn/' },
      { id: 'simulation', stage: '05', skill: 'Simulation & measurement tools', detail: 'Use circuit or system simulation and interpret measured results with uncertainty.', time: '5–7 hours', resource: 'https://www.falstad.com/circuit/' },
      { id: 'safety', stage: '06', skill: 'Safety & technical documentation', detail: 'Document assumptions, schematics, test procedures and electrical safety considerations.', time: '3–5 hours', resource: 'https://www.ieee.org/about/ethics/index.html' }
    ],
    evidence: 'Evidence ideas: a circuit or power-system simulation, documented measurements, schematic and safe lab report. High-voltage work requires qualified supervision.'
  },
  design: {
    family: 'Design & Creative Practice',
    summary: 'Develop a repeatable creative process from research and concept through accessible production and portfolio presentation.',
    skills: ['Design principles & visual hierarchy', 'Research & audience understanding', 'Professional design tools', 'Prototyping & iteration', 'Accessibility & usability', 'Portfolio storytelling'],
    lessons: [
      { id: 'principles', stage: '01', skill: 'Design principles & visual hierarchy', detail: 'Practice composition, typography, color, spacing and visual consistency.', time: '5–7 hours', resource: 'https://www.canva.com/designschool/' },
      { id: 'research', stage: '02', skill: 'Research & audience understanding', detail: 'Define the audience, review references and translate needs into a design brief.', time: '4–5 hours', resource: 'https://www.nngroup.com/articles/' },
      { id: 'tools', stage: '03', skill: 'Professional design tools', detail: 'Build fluency in the tools used by your chosen design specialization.', time: '6–8 hours', resource: 'https://www.figma.com/resource-library/' },
      { id: 'prototype', stage: '04', skill: 'Prototyping & iteration', detail: 'Create drafts, gather feedback and refine the work against clear criteria.', time: '6–8 hours', resource: 'https://www.figma.com/resource-library/' },
      { id: 'accessibility', stage: '05', skill: 'Accessibility & usability', detail: 'Check contrast, legibility, keyboard use and inclusive content decisions.', time: '4–5 hours', resource: 'https://www.w3.org/WAI/fundamentals/accessibility-intro/' },
      { id: 'portfolio', stage: '06', skill: 'Portfolio storytelling', detail: 'Present the brief, process, iterations and final result with your own contribution clearly stated.', time: '3–4 hours', resource: 'https://www.behance.net/' }
    ],
    evidence: 'Evidence ideas: a before-and-after case study, source files, prototype, accessibility checks and a concise portfolio narrative.'
  },
  health: {
    family: 'Health & Clinical Practice',
    summary: 'Build evidence-based health knowledge, ethical practice, accurate documentation and communication within the scope of your qualification.',
    skills: ['Life science & anatomy foundations', 'Evidence-based practice', 'Health data & documentation', 'Patient or laboratory safety', 'Ethics, privacy & regulation', 'Professional communication'],
    lessons: [
      { id: 'foundations', stage: '01', skill: 'Life science & anatomy foundations', detail: 'Review the scientific foundations relevant to your clinical or allied-health pathway.', time: '8–10 hours', resource: 'https://www.open.edu/openlearn/health-sports-psychology' },
      { id: 'evidence', stage: '02', skill: 'Evidence-based practice', detail: 'Read research critically and distinguish evidence quality, correlation and causation.', time: '5–7 hours', resource: 'https://www.cochranelibrary.com/' },
      { id: 'data', stage: '03', skill: 'Health data & documentation', detail: 'Understand accurate records, basic statistics and responsible data handling.', time: '5–7 hours', resource: 'https://www.who.int/data' },
      { id: 'safety', stage: '04', skill: 'Patient or laboratory safety', detail: 'Study infection prevention, biosafety and safe procedures appropriate to your training.', time: '5–7 hours', resource: 'https://www.who.int/teams/integrated-health-services/infection-prevention-control' },
      { id: 'ethics', stage: '05', skill: 'Ethics, privacy & regulation', detail: 'Understand consent, confidentiality, professional boundaries and local regulatory requirements.', time: '4–6 hours', resource: 'https://www.who.int/health-topics/ethics' },
      { id: 'communication', stage: '06', skill: 'Professional communication', detail: 'Practice clear handovers, research summaries and respectful multidisciplinary communication.', time: '3–4 hours', resource: 'https://www.who.int/' }
    ],
    evidence: 'Evidence ideas: supervised placement or lab competencies, anonymized case reflection and research summary. This roadmap does not authorize clinical practice.'
  },
  education: {
    family: 'Education, Training & Research',
    summary: 'Plan learning or research with clear outcomes, sound methods, inclusive communication and evidence of impact.',
    skills: ['Subject or domain expertise', 'Research & information literacy', 'Learning or research design', 'Digital tools & data literacy', 'Assessment & evaluation', 'Communication & academic writing'],
    lessons: [
      { id: 'expertise', stage: '01', skill: 'Subject or domain expertise', detail: 'Map the essential concepts and standards for your teaching or research discipline.', time: '6–8 hours', resource: 'https://ocw.mit.edu/' },
      { id: 'research', stage: '02', skill: 'Research & information literacy', detail: 'Search credible sources, evaluate evidence and cite work accurately.', time: '5–7 hours', resource: 'https://owl.purdue.edu/' },
      { id: 'design', stage: '03', skill: 'Learning or research design', detail: 'Write measurable outcomes or research questions and select suitable methods.', time: '6–8 hours', resource: 'https://www.open.edu/openlearn/education-development' },
      { id: 'digital', stage: '04', skill: 'Digital tools & data literacy', detail: 'Use appropriate learning, collaboration, analysis or research tools responsibly.', time: '4–6 hours', resource: 'https://edu.google.com/intl/ALL_us/learning-center/' },
      { id: 'evaluation', stage: '05', skill: 'Assessment & evaluation', detail: 'Gather evidence, interpret results and improve a lesson, program or research process.', time: '5–7 hours', resource: 'https://www.unesco.org/en/education' },
      { id: 'writing', stage: '06', skill: 'Communication & academic writing', detail: 'Prepare a clear lesson plan, research brief, poster or report for its intended audience.', time: '4–5 hours', resource: 'https://owl.purdue.edu/' }
    ],
    evidence: 'Evidence ideas: lesson plan or learning module, research poster, literature review, assessment rubric or documented study.'
  }
};

function chooseFamily(role: string): string {
  const value = role.toLowerCase();
  if (/frontend|backend|full.stack|mobile app|software|qa engineer|game developer|web programmer|application developer|computer engineer|firmware|programmer/.test(value)) return 'software';
  if (/database administrator|database admin|database engineer/.test(value)) return 'database';
  if (/data|machine learning|ai engineer|scientist|bioinformatic|health data/.test(value)) return 'data';
  if (/cyber|security|penetration/.test(value)) return 'cyber';
  if (/cloud|devops|site reliability|network engineer|network|system administrator|it support|ip telephony|voip/.test(value)) return 'cloud';
  if (/bank|fintech|risk analyst|credit analyst|accountant|auditor|tax|financial|finance|investment|econom|quantitative/.test(value)) return 'finance';
  if (/marketing|growth|sales|human resource|hr associate|recruit|operations|strategy|business analyst|product manager|supply chain|management|consult/.test(value)) return 'business';
  if (/civil|structural|site engineer/.test(value)) return 'engineering';
  if (/electrical|electronics|embedded|power|energy|renewable|antenna|vlsi|transmission engineer|telecommunications/.test(value)) return 'electrical';
  if (/mechanical|industrial|quality engineer|robot|automation|control system/.test(value)) return 'engineering';
  if (/designer|design|visual|motion|animator|3d artist|video editor|content strategist|social media/.test(value)) return 'design';
  if (/nurse|medical|physiotherap|public health|health program|epidemiolog|biotechn|biomedical|lab analyst|clinical/.test(value)) return 'health';
  if (/teacher|trainer|learning facilitator|instructional|edtech|academic|research assistant|research associate/.test(value)) return 'education';
  return 'business';
}

export function getCareerPathway(role: string): CareerPathway {
  const id = chooseFamily(role);
  const pathway = pathways[id];
  return { id, ...pathway };
}

const skillAliases: Record<string, string[]> = {
  'Programming fundamentals': ['programming', 'javascript', 'typescript', 'python', 'java', 'c', 'c++'],
  'Web or app development': ['html', 'css', 'javascript', 'react', 'frontend', 'backend', 'mobile app'],
  'Git & collaborative development': ['git', 'github', 'version control'],
  'Databases & SQL': ['sql', 'mysql', 'postgresql', 'database', 'oracle'],
  'Data cleaning & visualization': ['excel', 'power bi', 'tableau', 'pandas', 'visualization'],
  'Python programming': ['python'],
  'Networking & TCP/IP': ['networking', 'tcp/ip', 'ccna', 'routing', 'switching'],
  'Circuit theory & electronics': ['electronics', 'circuit', 'semiconductor', 'resistor', 'capacitor'],
  'Electrical machines & power systems': ['motor', 'transformer', 'generator', 'power systems', 'electrical machines'],
  'Signals, communication & RF': ['signals', 'antenna', 'rf', 'optical fiber', 'telecommunications'],
  'Engineering mathematics & physics': ['mathematics', 'physics', 'calculus'],
  'Design principles & visual hierarchy': ['design', 'typography', 'color theory', 'visual design'],
  'Research & information literacy': ['research', 'literature review', 'academic writing'],
  'Excel & spreadsheet modelling': ['excel', 'spreadsheet', 'financial modelling'],
};

export function isSkillCovered(profileSkills: string[], requiredSkill: string): boolean {
  const normalized = profileSkills.map(skill => skill.trim().toLowerCase());
  if (normalized.includes(requiredSkill.toLowerCase())) return true;
  const aliases = skillAliases[requiredSkill] || [];
  return aliases.some(alias => normalized.some(skill => skill.includes(alias)));
}

const skillAliases: Record<string, string[]> = {
  'Programming fundamentals': ['programming', 'javascript', 'typescript', 'python', 'java', 'c', 'c++'],
  'Web or app development': ['html', 'css', 'javascript', 'react', 'frontend', 'backend', 'mobile app'],
  'Git & collaborative development': ['git', 'github', 'version control'],
  'Databases & SQL': ['sql', 'mysql', 'postgresql', 'database', 'oracle'],
  'Data cleaning & visualization': ['excel', 'power bi', 'tableau', 'pandas', 'visualization'],
  'Python programming': ['python'],
  'Networking & TCP/IP': ['networking', 'tcp/ip', 'ccna', 'routing', 'switching'],
  'Circuit theory & electronics': ['electronics', 'circuit', 'semiconductor', 'resistor', 'capacitor'],
  'Electrical machines & power systems': ['motor', 'transformer', 'generator', 'power systems', 'electrical machines'],
  'Signals, communication & RF': ['signals', 'antenna', 'rf', 'optical fiber', 'telecommunications'],
  'Engineering mathematics & physics': ['mathematics', 'physics', 'calculus'],
  'Design principles & visual hierarchy': ['design', 'typography', 'color theory', 'visual design'],
  'Research & information literacy': ['research', 'literature review', 'academic writing'],
  'Excel & spreadsheet modelling': ['excel', 'spreadsheet', 'financial modelling'],
};

export function isSkillCovered(profileSkills: string[], requiredSkill: string): boolean {
  const normalized = profileSkills.map(skill => skill.trim().toLowerCase());
  if (normalized.includes(requiredSkill.toLowerCase())) return true;
  const aliases = skillAliases[requiredSkill] || [];
  return aliases.some(alias => normalized.some(skill =>
    skill === alias ||
    skill.split(/[^a-z0-9+#/]+/).includes(alias) ||
    (alias.length >= 4 && skill.includes(alias))
  ));
}
