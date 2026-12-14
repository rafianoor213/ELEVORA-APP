import { useMemo, useState } from 'react';
import { getCareerPathway } from './careerPathways';
import { BookOpen, BriefcaseBusiness, CheckCircle2, Code2, ExternalLink, GraduationCap, Lightbulb, MessageSquare, Users } from 'lucide-react';
import './CareerPathwayHub.css';

type Props = { targetRole: string; skills: string[] };
type ProjectIdea = { title: string; level: string; brief: string; deliverables: string[]; skills: string[] };
type MentorGuide = { title: string; why: string; ask: string; places: { label: string; url: string }[] };

const content: Record<string, { intro: string; projects: ProjectIdea[]; questions: { question: string; angle: string }[]; courses: { title: string; detail: string; url: string }[]; mentors: MentorGuide[] }> = {
  software: {
    intro: 'Show that you can ship maintainable software, explain trade-offs and work with a team.',
    projects: [
      { title: 'Accessible task management app', level: 'Starter → Intermediate', brief: 'Build a responsive task app with authentication, filters, due dates and keyboard-friendly interactions.', deliverables: ['Live demo and source repository', 'README with setup steps and architecture sketch', 'Tests for core flows and accessibility notes'], skills: ['React or a comparable UI framework', 'API integration and state management', 'Git, testing and accessibility'] },
      { title: 'Role-specific API service', level: 'Intermediate', brief: 'Design a REST API for a realistic domain such as bookings, inventory or student services.', deliverables: ['Documented endpoints and example requests', 'Input validation, error handling and tests', 'Deployment link and database schema'], skills: ['Backend framework', 'SQL and data modelling', 'API security and testing'] },
      { title: 'Open-source contribution', level: 'Stretch', brief: 'Choose a beginner-friendly issue, reproduce it, submit a focused change and respond to review feedback.', deliverables: ['Issue link and pull request', 'Before/after evidence', 'Short reflection on review feedback'], skills: ['Reading unfamiliar code', 'Git collaboration', 'Clear technical communication'] }
    ],
    questions: [
      { question: 'Walk me through a feature you built from requirement to deployment.', angle: 'Explain the user problem, architecture, decisions, tests, deployment and what you would improve.' },
      { question: 'How do you decide what belongs in a component or service?', angle: 'Discuss responsibility, reuse, cohesion, dependencies and maintainability.' },
      { question: 'How would you debug a slow page or failing API request?', angle: 'Describe how you reproduce, inspect network/console evidence, isolate the cause and verify the fix.' },
      { question: 'What happens between entering a URL and seeing a web page?', angle: 'Cover DNS, connection, HTTP, server response, browser parsing and rendering at an appropriate depth.' },
      { question: 'How do you test a feature before releasing it?', angle: 'Mention unit, integration and user-flow tests plus edge cases and accessibility.' },
      { question: 'Tell me about a technical trade-off you made.', angle: 'Use a real example and explain constraints, alternatives and consequences.' }
    ],
    courses: [
      { title: 'The Odin Project', detail: 'Free full-stack curriculum with practical projects.', url: 'https://www.theodinproject.com/paths' },
      { title: 'freeCodeCamp', detail: 'Free interactive web development certifications and projects.', url: 'https://www.freecodecamp.org/learn/' },
      { title: 'Harvard CS50x', detail: 'Computer science foundations and problem solving.', url: 'https://cs50.harvard.edu/x/' },
      { title: 'MDN Learn Web Development', detail: 'Reference-led HTML, CSS, JavaScript and web platform learning.', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development' }
    ],
    mentors: [
      { title: 'Frontend / full-stack engineer', why: 'Can review component design, API integration, testing and portfolio quality.', ask: 'Ask them to review one repository and identify the highest-impact engineering improvement.', places: [{ label: 'ADPList', url: 'https://adplist.org/' }, { label: 'GitHub community', url: 'https://github.com/' }] },
      { title: 'Engineering manager or technical lead', why: 'Can explain team workflows, code reviews and entry-level hiring signals.', ask: 'Ask what evidence makes a junior candidate dependable on a real team.', places: [{ label: 'LinkedIn', url: 'https://www.linkedin.com/' }] }
    ]
  },
  database: {
    intro: 'Demonstrate that you can turn raw data into reliable, explainable analysis.',
    projects: [
      { title: 'Exploratory analysis of a public dataset', level: 'Starter', brief: 'Choose a documented public dataset, clean it, explore trends and communicate limitations.', deliverables: ['Reproducible notebook or SQL script', 'Data dictionary and cleaning log', 'Charts with a concise findings brief'], skills: ['SQL or Python', 'Data cleaning', 'Visualization and interpretation'] },
      { title: 'Business KPI dashboard', level: 'Intermediate', brief: 'Model a small sales, finance or service dataset and build a dashboard answering five stakeholder questions.', deliverables: ['Documented metric definitions', 'Dashboard with filters', 'Short recommendations and caveats'], skills: ['Data modelling', 'Power BI or Tableau', 'Stakeholder storytelling'] },
      { title: 'Predictive model with a baseline', level: 'Stretch', brief: 'Train a simple prediction model, compare it with a baseline and explain leakage, bias and limitations.', deliverables: ['Reproducible experiment', 'Evaluation metrics and error analysis', 'Model card describing intended use'], skills: ['Python', 'Statistics and ML evaluation', 'Responsible AI'] }
    ],
    questions: [
      { question: 'How would you investigate a sudden drop in a business metric?', angle: 'Validate the metric and data pipeline, segment the change, compare periods and test explanations.' },
      { question: 'Explain the difference between a primary key and a foreign key.', angle: 'Use a small relational example and describe integrity.' },
      { question: 'How do you handle missing or duplicate data?', angle: 'Explain diagnosis first, then context-appropriate treatment and documentation.' },
      { question: 'What is overfitting and how can you detect it?', angle: 'Compare training and validation performance and discuss regularization or simpler baselines.' },
      { question: 'How would you explain a chart to a non-technical stakeholder?', angle: 'Lead with the decision-relevant insight, context, uncertainty and next action.' },
      { question: 'How do you know whether a dataset is suitable for a question?', angle: 'Check provenance, coverage, definitions, recency, sampling and limitations.' }
    ],
    courses: [
      { title: 'Kaggle Learn', detail: 'Free short courses in Python, pandas, SQL and machine learning.', url: 'https://www.kaggle.com/learn' },
      { title: 'SQLBolt', detail: 'Interactive SQL lessons and exercises.', url: 'https://sqlbolt.com/' },
      { title: 'Microsoft Learn: Power BI', detail: 'Free guided learning for data modelling and reports.', url: 'https://learn.microsoft.com/training/powerplatform/power-bi/' },
      { title: 'Google Machine Learning Crash Course', detail: 'Practical introduction to core ML concepts.', url: 'https://developers.google.com/machine-learning/crash-course' }
    ],
    mentors: [
      { title: 'Data analyst / BI developer', why: 'Can review metric definitions, dashboards and communication of findings.', ask: 'Ask them to challenge the assumptions behind your dashboard and suggest a stronger business question.', places: [{ label: 'ADPList', url: 'https://adplist.org/' }, { label: 'LinkedIn', url: 'https://www.linkedin.com/' }] },
      { title: 'Data engineer or analytics lead', why: 'Can explain data quality, pipelines, warehouse practices and realistic team expectations.', ask: 'Ask what data workflow skills distinguish a strong junior analyst.', places: [{ label: 'DataTalks.Club', url: 'https://datatalks.club/' }] }
    ]
  },
  cyber: {
    intro: 'Build a defensible security portfolio using legal labs, clear documentation and responsible disclosure.',
    projects: [
      { title: 'Home-lab security assessment', level: 'Starter', brief: 'Assess only systems you own or have explicit permission to test; document a threat model and safe hardening steps.', deliverables: ['Lab scope and authorization statement', 'Risk register with severity rationale', 'Remediation checklist and retest notes'], skills: ['Networking and Linux', 'Threat modelling', 'Security documentation'] },
      { title: 'Log analysis and alert rules', level: 'Intermediate', brief: 'Use sample logs to identify suspicious patterns and write transparent detection rules.', deliverables: ['Sanitized sample dataset', 'Detection logic and test cases', 'False-positive analysis'], skills: ['Log analysis', 'Scripting', 'Incident triage'] },
      { title: 'Secure a demo web application', level: 'Stretch', brief: 'Use an intentionally vulnerable training app in a local lab, then apply and verify defensive fixes.', deliverables: ['Lab-only findings report', 'Patch or configuration changes', 'Before/after verification evidence'], skills: ['Web security fundamentals', 'Secure configuration', 'Responsible testing'] }
    ],
    questions: [
      { question: 'How do you prioritize a security finding?', angle: 'Explain exploitability, impact, exposure, asset criticality and compensating controls.' },
      { question: 'What is the difference between authentication and authorization?', angle: 'Give a concrete access-control example.' },
      { question: 'How would you triage a suspicious login alert?', angle: 'Validate context, preserve evidence, scope affected accounts and follow the incident process.' },
      { question: 'What is least privilege?', angle: 'Explain limiting access to the minimum required and reviewing it regularly.' },
      { question: 'How do you communicate a vulnerability to a developer?', angle: 'Be precise, reproducible, respectful and remediation-focused.' },
      { question: 'What makes a penetration test authorized?', angle: 'Explicit written scope, permission, boundaries, timing and reporting expectations.' }
    ],
    courses: [
      { title: 'Cisco Networking Academy', detail: 'Free networking and cybersecurity learning options.', url: 'https://www.netacad.com/' },
      { title: 'TryHackMe', detail: 'Guided cybersecurity learning rooms; check each room’s access terms.', url: 'https://tryhackme.com/' },
      { title: 'PortSwigger Web Security Academy', detail: 'Free web security lessons and authorized practice labs.', url: 'https://portswigger.net/web-security' },
      { title: 'NIST Cybersecurity Framework', detail: 'Free reference for organizing cybersecurity risk work.', url: 'https://www.nist.gov/cyberframework' }
    ],
    mentors: [
      { title: 'SOC analyst / incident responder', why: 'Can explain alert triage, evidence handling and operational security workflows.', ask: 'Ask them to review your sample incident report and improve its clarity.', places: [{ label: 'OWASP community', url: 'https://owasp.org/' }, { label: 'LinkedIn', url: 'https://www.linkedin.com/' }] },
      { title: 'Application security engineer', why: 'Can guide secure coding, threat modelling and responsible testing.', ask: 'Ask which secure-development concepts a junior candidate should demonstrate first.', places: [{ label: 'ADPList', url: 'https://adplist.org/' }] }
    ]
  },
  cloud: {
    intro: 'Show practical infrastructure skills through reproducible deployments, observability and secure operations.',
    projects: [
      { title: 'Deploy and monitor a small web service', level: 'Starter', brief: 'Deploy a containerized sample app and add health checks, logs and basic monitoring.', deliverables: ['Deployment diagram and runbook', 'Health-check and rollback steps', 'Monitoring screenshots with a short explanation'], skills: ['Linux and networking', 'Containers', 'Monitoring'] },
      { title: 'Infrastructure as code lab', level: 'Intermediate', brief: 'Provision a small non-production environment using an infrastructure-as-code tool and document teardown.', deliverables: ['Version-controlled configuration', 'Plan/apply output with secrets excluded', 'Cost and security notes'], skills: ['Cloud fundamentals', 'Terraform or equivalent', 'IAM and cost awareness'] },
      { title: 'CI/CD pipeline with safe release', level: 'Stretch', brief: 'Automate tests and deploy a demo app to a staging environment with a rollback strategy.', deliverables: ['Pipeline configuration', 'Test and deployment logs', 'Release and rollback runbook'], skills: ['CI/CD', 'Git', 'Reliability engineering'] }
    ],
    questions: [
      { question: 'A service is unreachable. How do you troubleshoot it?', angle: 'Work from DNS and network reachability through service health, logs and recent changes.' },
      { question: 'What is the difference between a container and a virtual machine?', angle: 'Explain isolation and resource model at a practical level.' },
      { question: 'How would you store application secrets?', angle: 'Use a secret manager, least privilege and rotation; never commit secrets.' },
      { question: 'What metrics would you monitor for a web service?', angle: 'Discuss availability, latency, traffic, errors and saturation.' },
      { question: 'How do you reduce cloud costs safely?', angle: 'Measure first, right-size, schedule non-production resources and set budgets/alerts.' },
      { question: 'What is your rollback plan for a failed release?', angle: 'Describe immutable artifacts, health checks, previous known-good version and data migration risks.' }
    ],
    courses: [
      { title: 'AWS Skill Builder', detail: 'Free digital cloud training and foundational learning plans.', url: 'https://skillbuilder.aws/' },
      { title: 'Microsoft Learn: Azure', detail: 'Free Azure fundamentals and hands-on modules.', url: 'https://learn.microsoft.com/training/azure/' },
      { title: 'Google Cloud Skills Boost', detail: 'Cloud learning paths; some labs may require credits.', url: 'https://www.cloudskillsboost.google/' },
      { title: 'Docker Get Started', detail: 'Official container fundamentals and hands-on guides.', url: 'https://docs.docker.com/get-started/' }
    ],
    mentors: [
      { title: 'Cloud / platform engineer', why: 'Can review architecture, deployment safety, observability and cost decisions.', ask: 'Ask them to walk through your deployment diagram and identify operational blind spots.', places: [{ label: 'ADPList', url: 'https://adplist.org/' }, { label: 'LinkedIn', url: 'https://www.linkedin.com/' }] },
      { title: 'Site reliability engineer', why: 'Can explain incident response, service-level objectives and reliability trade-offs.', ask: 'Ask which operational habits are most important for a junior engineer.', places: [{ label: 'CNCF community', url: 'https://www.cncf.io/community/' }] }
    ]
  },
  finance: {
    intro: 'Combine accurate financial reasoning, spreadsheet discipline, controls and clear business communication.',
    projects: [
      { title: 'Financial statement analysis', level: 'Starter', brief: 'Use a publicly available annual report to calculate key ratios and explain trends across periods.', deliverables: ['Source-linked calculations', 'Ratio definitions and assumptions', 'Two-page analysis memo'], skills: ['Financial statements', 'Excel', 'Business writing'] },
      { title: 'Budget and cash-flow model', level: 'Intermediate', brief: 'Build a transparent monthly model with assumptions, scenarios and sensitivity analysis.', deliverables: ['Formula-driven workbook', 'Base/upside/downside scenarios', 'Model checks and limitation notes'], skills: ['Spreadsheet modelling', 'Forecasting', 'Controls'] },
      { title: 'Credit or investment research brief', level: 'Stretch', brief: 'Prepare an educational research memo using public information; do not present it as personal investment advice.', deliverables: ['Evidence log and risk factors', 'Clear thesis and counterarguments', 'Disclosure of assumptions and uncertainty'], skills: ['Research', 'Risk analysis', 'Ethical communication'] }
    ],
    questions: [
      { question: 'How are the three financial statements connected?', angle: 'Explain net income, cash flow adjustments and balance-sheet movements.' },
      { question: 'Which ratios would you use to assess liquidity?', angle: 'Discuss current/quick ratios and the business context behind them.' },
      { question: 'How do you check a spreadsheet model for errors?', angle: 'Mention independent checks, reconciliations, input separation and scenario tests.' },
      { question: 'What is the difference between profit and cash flow?', angle: 'Use accrual accounting and timing examples.' },
      { question: 'How would you explain a financial risk to a non-finance manager?', angle: 'State likelihood, impact, evidence and mitigation in plain language.' },
      { question: 'How do internal controls reduce risk?', angle: 'Give examples such as segregation of duties, approvals and audit trails.' }
    ],
    courses: [
      { title: 'Khan Academy Finance', detail: 'Free foundations in finance and capital markets.', url: 'https://www.khanacademy.org/economics-finance-domain' },
      { title: 'CFA Institute Investment Foundations', detail: 'Introductory finance and investment-industry learning; check current access terms.', url: 'https://www.cfainstitute.org/en/programs/investment-foundations' },
      { title: 'Microsoft Excel training', detail: 'Official free Excel help and learning resources.', url: 'https://support.microsoft.com/excel' },
      { title: 'OpenLearn Business & Management', detail: 'Free university-level business learning materials.', url: 'https://www.open.edu/openlearn/money-business' }
    ],
    mentors: [
      { title: 'Finance analyst / accountant', why: 'Can review your modelling logic, statement analysis and professional documentation.', ask: 'Ask them to audit your workbook assumptions and identify missing controls.', places: [{ label: 'LinkedIn', url: 'https://www.linkedin.com/' }, { label: 'ADPList', url: 'https://adplist.org/' }] },
      { title: 'Risk, audit or banking professional', why: 'Can explain practical controls, compliance and entry-level role expectations.', ask: 'Ask which technical and ethical habits matter most in a junior finance role.', places: [{ label: 'ACCA community', url: 'https://www.accaglobal.com/' }] }
    ]
  },
  business: {
    intro: 'Prove that you can frame a business problem, analyze evidence and recommend a measurable next step.',
    projects: [
      { title: 'Customer research and market brief', level: 'Starter', brief: 'Study a clearly defined customer problem using ethical surveys or public evidence.', deliverables: ['Research question and methodology', 'Findings with limitations', 'Actionable one-page recommendation'], skills: ['Research', 'Customer understanding', 'Communication'] },
      { title: 'Operations improvement case', level: 'Intermediate', brief: 'Map a simple workflow, identify bottlenecks and propose measurable improvements.', deliverables: ['Current/future process map', 'Baseline and target KPIs', 'Implementation risks and owner list'], skills: ['Process analysis', 'Project management', 'Metrics'] },
      { title: 'Business performance dashboard', level: 'Stretch', brief: 'Create a dashboard from a public or synthetic dataset and present a decision narrative.', deliverables: ['Metric dictionary', 'Interactive dashboard', 'Executive summary with recommendations'], skills: ['Excel or BI', 'Analysis', 'Presentation'] }
    ],
    questions: [
      { question: 'How would you approach a problem with an unclear brief?', angle: 'Clarify the decision, stakeholders, constraints, assumptions and success measure.' },
      { question: 'Tell me about a time you used data to recommend an action.', angle: 'Use a real example and connect evidence to an outcome without overstating impact.' },
      { question: 'How would you prioritize competing tasks?', angle: 'Compare impact, urgency, dependencies, effort and stakeholder expectations.' },
      { question: 'How do you measure whether a process improvement worked?', angle: 'Set a baseline, define KPIs, compare after implementation and check unintended effects.' },
      { question: 'How would you handle a stakeholder who disagrees with your recommendation?', angle: 'Listen, surface assumptions, show evidence and agree on a testable next step.' },
      { question: 'What makes a useful business presentation?', angle: 'Lead with the decision, show concise evidence and state risks and next steps.' }
    ],
    courses: [
      { title: 'Saylor Academy Business', detail: 'Free self-paced business and management courses.', url: 'https://www.saylor.org/' },
      { title: 'OpenLearn Business', detail: 'Free business, leadership and management learning.', url: 'https://www.open.edu/openlearn/money-business' },
      { title: 'Atlassian Agile Coach', detail: 'Free practical guides to teamwork and project delivery.', url: 'https://www.atlassian.com/agile' },
      { title: 'HubSpot Academy', detail: 'Free marketing, sales and customer-service courses.', url: 'https://academy.hubspot.com/' }
    ],
    mentors: [
      { title: 'Business analyst / product manager', why: 'Can help sharpen problem framing, requirements and stakeholder communication.', ask: 'Ask them to critique your case study and identify where evidence is weak.', places: [{ label: 'ADPList', url: 'https://adplist.org/' }, { label: 'LinkedIn', url: 'https://www.linkedin.com/' }] },
      { title: 'Operations or strategy professional', why: 'Can connect process analysis with realistic implementation constraints.', ask: 'Ask what entry-level candidates often overlook when proposing process changes.', places: [{ label: 'Toastmasters', url: 'https://www.toastmasters.org/' }] }
    ]
  },
  engineering: {
    intro: 'Demonstrate disciplined engineering thinking: requirements, calculations, safe design, testing and documentation.',
    projects: [
      { title: 'Design calculation and simulation study', level: 'Starter', brief: 'Choose a discipline-relevant system and compare a hand calculation with a simulation.', deliverables: ['Problem statement and assumptions', 'Calculation sheet and simulation file', 'Validation and limitations report'], skills: ['Engineering fundamentals', 'Simulation', 'Technical writing'] },
      { title: 'Small-scale prototype or CAD assembly', level: 'Intermediate', brief: 'Design a low-risk prototype or CAD assembly against measurable requirements.', deliverables: ['CAD drawings or prototype photos', 'Bill of materials and design rationale', 'Test plan and results'], skills: ['CAD', 'Design iteration', 'Measurement'] },
      { title: 'Failure-mode and safety review', level: 'Stretch', brief: 'Perform an educational FMEA for a non-hazardous example system and propose mitigations.', deliverables: ['System boundary and FMEA table', 'Risk ranking rationale', 'Verification plan'], skills: ['Risk analysis', 'Safety thinking', 'Documentation'] }
    ],
    questions: [
      { question: 'How do you translate a requirement into a test?', angle: 'Make it measurable, define conditions, acceptance criteria and recorded evidence.' },
      { question: 'How do you validate a simulation result?', angle: 'Check assumptions, units, boundary conditions and compare with analytical or measured results.' },
      { question: 'What would you do if a test result contradicts your model?', angle: 'Check instrumentation, setup, assumptions and repeatability before changing the model.' },
      { question: 'How do you document an engineering design decision?', angle: 'Record constraints, alternatives, calculations, standards and residual risks.' },
      { question: 'How do you approach safety in a design?', angle: 'Identify hazards early, assess risk and use qualified review and applicable standards.' },
      { question: 'Tell me about a technical problem you solved.', angle: 'Explain the method, evidence, iterations and what you learned.' }
    ],
    courses: [
      { title: 'MIT OpenCourseWare', detail: 'Free engineering course materials across disciplines.', url: 'https://ocw.mit.edu/' },
      { title: 'Khan Academy Physics', detail: 'Free physics and mathematics foundations.', url: 'https://www.khanacademy.org/science/physics' },
      { title: 'Autodesk Education', detail: 'Education access and learning resources for design tools; eligibility applies.', url: 'https://www.autodesk.com/education/edu-software/overview' },
      { title: 'NIST Education', detail: 'Measurement science and standards learning resources.', url: 'https://www.nist.gov/education' }
    ],
    mentors: [
      { title: 'Discipline-specific practicing engineer', why: 'Can review assumptions, design choices and realistic technical standards.', ask: 'Ask them to review your calculations and point out unsafe or unsupported assumptions.', places: [{ label: 'IEEE', url: 'https://www.ieee.org/' }, { label: 'LinkedIn', url: 'https://www.linkedin.com/' }] },
      { title: 'Design / quality engineer', why: 'Can explain verification, documentation and engineering change processes.', ask: 'Ask what evidence makes a student project credible to an engineering team.', places: [{ label: 'ASME', url: 'https://www.asme.org/' }] }
    ]
  },
  electrical: {
    intro: 'Make electrical concepts visible through safe simulations, measured results and clear technical explanations.',
    projects: [
      { title: 'Circuit simulation and verification', level: 'Starter', brief: 'Simulate a low-voltage circuit, calculate expected values and compare them with simulator output.', deliverables: ['Circuit schematic and assumptions', 'Hand calculations and simulation results', 'Comparison table and error discussion'], skills: ['Circuit analysis', 'Simulation', 'Technical reporting'] },
      { title: 'Microcontroller sensor monitor', level: 'Intermediate', brief: 'Build a low-voltage sensor project that records readings and displays them clearly.', deliverables: ['Wiring diagram and source code', 'Sample readings and calibration notes', 'Demo video and safety notes'], skills: ['Embedded basics', 'Sensors and interfaces', 'Data visualization'] },
      { title: 'Power-system concept study', level: 'Stretch', brief: 'Model a simplified power distribution scenario in approved educational software; do not connect to mains equipment.', deliverables: ['Single-line diagram', 'Load assumptions and calculations', 'Simulation results and limitations'], skills: ['Power fundamentals', 'Engineering software', 'Safety and standards'] }
    ],
    questions: [
      { question: 'Explain Kirchhoff’s voltage and current laws.', angle: 'Use a simple circuit and connect the laws to conservation principles.' },
      { question: 'What is the practical difference between AC and DC?', angle: 'Discuss direction, frequency and common applications.' },
      { question: 'How does a transformer work?', angle: 'Explain mutual induction, turns ratio and ideal assumptions.' },
      { question: 'How would you verify a circuit simulation?', angle: 'Compare expected calculations, component models, units and measured results in a safe lab.' },
      { question: 'What is the purpose of grounding and protective devices?', angle: 'Explain fault paths and protection at a conceptual level; defer real installations to qualified professionals.' },
      { question: 'How would you document an electronics prototype?', angle: 'Include schematic, component list, code, test conditions and limitations.' }
    ],
    courses: [
      { title: 'All About Circuits', detail: 'Free electronics textbook and circuit fundamentals.', url: 'https://www.allaboutcircuits.com/textbook/' },
      { title: 'MIT OpenCourseWare: Electrical Engineering', detail: 'Free university-level electrical engineering materials.', url: 'https://ocw.mit.edu/search/?d=Electrical%20Engineering%20and%20Computer%20Science' },
      { title: 'Analog Devices Education', detail: 'Free learning resources for analog and signal-chain topics.', url: 'https://www.analog.com/en/education/education-library.html' },
      { title: 'Arduino Learn', detail: 'Official beginner guides for microcontrollers and embedded projects.', url: 'https://docs.arduino.cc/learn/' }
    ],
    mentors: [
      { title: 'Power / electrical engineer', why: 'Can guide power-system concepts, safety, standards and simulation choices.', ask: 'Ask them to review your single-line diagram and identify assumptions that need evidence.', places: [{ label: 'IEEE Power & Energy Society', url: 'https://www.ieee-pes.org/' }, { label: 'LinkedIn', url: 'https://www.linkedin.com/' }] },
      { title: 'Embedded / electronics engineer', why: 'Can review circuit choices, debugging methods and prototype documentation.', ask: 'Ask what a strong entry-level electronics project should measure and explain.', places: [{ label: 'ADPList', url: 'https://adplist.org/' }] }
    ]
  },
  design: {
    intro: 'Show a thoughtful design process from user research through accessible, tested and clearly presented outcomes.',
    projects: [
      { title: 'End-to-end UX case study', level: 'Starter', brief: 'Choose a real user problem, conduct small ethical research and prototype a focused solution.', deliverables: ['Research notes and problem statement', 'Wireframes and clickable prototype', 'Usability findings and iteration log'], skills: ['UX research', 'Interaction design', 'Prototyping'] },
      { title: 'Accessible design system', level: 'Intermediate', brief: 'Create a compact component library with tokens, states and accessibility guidance.', deliverables: ['Color/type/spacing tokens', 'Documented components and states', 'Contrast and keyboard checks'], skills: ['Visual systems', 'Accessibility', 'Design documentation'] },
      { title: 'Brand identity rollout', level: 'Stretch', brief: 'Develop a coherent identity for a fictional or approved small organization across multiple touchpoints.', deliverables: ['Brand rationale and logo files', 'Social and print applications', 'Usage guidelines and mockups'], skills: ['Visual communication', 'Brand systems', 'Presentation'] }
    ],
    questions: [
      { question: 'Walk me through your design process for a recent project.', angle: 'Connect user need, research, exploration, decisions, testing and iteration.' },
      { question: 'How do you balance user needs and business goals?', angle: 'Explain how you frame constraints and validate trade-offs.' },
      { question: 'How do you evaluate whether a design is accessible?', angle: 'Mention contrast, keyboard, semantics, readable type and assistive technology checks.' },
      { question: 'Tell me about feedback that changed your design.', angle: 'Show openness, evidence and the reasoning behind the final choice.' },
      { question: 'How do you prioritize usability issues?', angle: 'Consider frequency, severity, user impact and effort.' },
      { question: 'What makes a strong portfolio case study?', angle: 'Show your role, process, decisions, outcomes and honest limitations.' }
    ],
    courses: [
      { title: 'Figma Resource Library', detail: 'Free product design guides and practical resources.', url: 'https://www.figma.com/resource-library/' },
      { title: 'Canva Design School', detail: 'Free visual communication and design learning.', url: 'https://www.canva.com/designschool/' },
      { title: 'W3C WAI', detail: 'Free accessibility fundamentals and guidance.', url: 'https://www.w3.org/WAI/fundamentals/accessibility-intro/' },
      { title: 'Nielsen Norman Group Articles', detail: 'Research-based UX articles and methods.', url: 'https://www.nngroup.com/articles/' }
    ],
    mentors: [
      { title: 'Product / UX designer', why: 'Can critique user flows, interaction decisions and case-study storytelling.', ask: 'Ask them to review one case study and identify where user evidence is missing.', places: [{ label: 'ADPList', url: 'https://adplist.org/' }, { label: 'LinkedIn', url: 'https://www.linkedin.com/' }] },
      { title: 'UX researcher or design lead', why: 'Can help improve research quality, accessibility and collaboration with product teams.', ask: 'Ask how to present research findings so a team can act on them.', places: [{ label: 'IxDA', url: 'https://ixda.org/' }] }
    ]
  },
  health: {
    intro: 'Build evidence literacy, ethical awareness and role-appropriate communication; clinical practice requires approved qualifications and supervision.',
    projects: [
      { title: 'Public-health evidence brief', level: 'Starter', brief: 'Use reputable public sources to explain a health topic, clearly separating evidence from opinion.', deliverables: ['Research question and source list', 'Plain-language evidence summary', 'Limitations and referral to official guidance'], skills: ['Evidence appraisal', 'Health communication', 'Ethics'] },
      { title: 'De-identified health data analysis', level: 'Intermediate', brief: 'Use a public, de-identified dataset to explore a non-clinical question without attempting diagnosis.', deliverables: ['Data dictionary and privacy note', 'Reproducible analysis', 'Charts with limitations and bias discussion'], skills: ['Data handling', 'Statistics', 'Privacy'] },
      { title: 'Quality-improvement proposal', level: 'Stretch', brief: 'Create an educational process-improvement proposal using a published case or synthetic scenario.', deliverables: ['Process map and problem statement', 'Proposed measure and change idea', 'Safety, ethics and evaluation plan'], skills: ['Quality improvement', 'Communication', 'Patient safety concepts'] }
    ],
    questions: [
      { question: 'How do you evaluate whether a health source is trustworthy?', angle: 'Check author expertise, evidence quality, date, conflicts and official guidance.' },
      { question: 'How would you protect confidential information?', angle: 'Discuss minimum necessary access, consent, secure handling and local rules.' },
      { question: 'What would you do if asked to work beyond your competence?', angle: 'Explain escalation, supervision and staying within your qualification and scope.' },
      { question: 'How do you communicate complex information clearly?', angle: 'Use plain language, check understanding and respect the person’s context.' },
      { question: 'How do you respond when evidence is uncertain?', angle: 'State uncertainty honestly and seek qualified guidance rather than guessing.' },
      { question: 'Why are documentation and handovers important?', angle: 'Explain continuity, accountability and patient-safety relevance.' }
    ],
    courses: [
      { title: 'OpenLearn Health', detail: 'Free introductory health and wellbeing learning.', url: 'https://www.open.edu/openlearn/health-sports-psychology' },
      { title: 'Cochrane Library', detail: 'Evidence syntheses and resources for understanding health research.', url: 'https://www.cochranelibrary.com/' },
      { title: 'WHO OpenWHO', detail: 'Free public-health learning resources and courses where available.', url: 'https://openwho.org/' },
      { title: 'CDC TRAIN', detail: 'Public-health training catalogue; availability varies by course.', url: 'https://www.train.org/cdctrain/' }
    ],
    mentors: [
      { title: 'Licensed clinician or allied-health educator', why: 'Can explain qualification routes, scope of practice and supervised learning expectations.', ask: 'Ask which accredited pathway and practical competencies are required in your country.', places: [{ label: 'Professional regulator / association directory', url: 'https://www.who.int/' }, { label: 'LinkedIn', url: 'https://www.linkedin.com/' }] },
      { title: 'Public-health researcher', why: 'Can review evidence summaries, research methods and ethical data use.', ask: 'Ask them to critique your source quality and explain what would strengthen the brief.', places: [{ label: 'Cochrane community', url: 'https://www.cochrane.org/' }] }
    ]
  },
  education: {
    intro: 'Demonstrate that you can design learning, evaluate understanding and communicate research clearly.',
    projects: [
      { title: 'Mini learning module', level: 'Starter', brief: 'Choose one learning outcome and create a short lesson with examples and a knowledge check.', deliverables: ['Measurable learning objective', 'Lesson material and activity', 'Quiz with answer rationale'], skills: ['Instructional design', 'Clear writing', 'Assessment'] },
      { title: 'Learning experience prototype', level: 'Intermediate', brief: 'Prototype a small digital learning experience and test it with a few volunteer learners.', deliverables: ['User journey and prototype', 'Feedback notes with consent', 'Iteration and accessibility checklist'], skills: ['Learning design', 'User research', 'Accessibility'] },
      { title: 'Literature review or research poster', level: 'Stretch', brief: 'Synthesize a focused research question using credible sources and transparent inclusion criteria.', deliverables: ['Search strategy and source matrix', 'Evidence synthesis and limitations', 'Poster or short research report'], skills: ['Research methods', 'Critical reading', 'Academic communication'] }
    ],
    questions: [
      { question: 'How do you know learners have achieved an outcome?', angle: 'Align learning objectives, practice activities and assessment evidence.' },
      { question: 'How would you support learners with different starting points?', angle: 'Discuss diagnostic checks, scaffolding, choice and accessible materials.' },
      { question: 'How do you evaluate whether a lesson worked?', angle: 'Use learner evidence, feedback and revision rather than satisfaction alone.' },
      { question: 'How do you assess the quality of a research source?', angle: 'Review method, evidence, relevance, bias and limitations.' },
      { question: 'How would you explain a complex idea to a beginner?', angle: 'Use clear sequencing, examples, checks for understanding and plain language.' },
      { question: 'What would you do if learners were disengaged?', angle: 'Investigate barriers and adjust relevance, pacing, interaction and support.' }
    ],
    courses: [
      { title: 'OpenLearn Education', detail: 'Free courses and articles on education and learning.', url: 'https://www.open.edu/openlearn/education-development' },
      { title: 'UNESCO Open Learning', detail: 'Open educational resources and learning initiatives.', url: 'https://www.unesco.org/en/open-educational-resources' },
      { title: 'Harvard Bok Center', detail: 'Free teaching and learning resources.', url: 'https://bokcenter.harvard.edu/' },
      { title: 'Coursera: Learning How to Learn', detail: 'Course access may be free to audit depending on current terms.', url: 'https://www.coursera.org/learn/learning-how-to-learn' }
    ],
    mentors: [
      { title: 'Teacher / instructional designer', why: 'Can review learning objectives, lesson structure and assessment alignment.', ask: 'Ask them to test your mini-module and identify where learners may get stuck.', places: [{ label: 'ADPList', url: 'https://adplist.org/' }, { label: 'LinkedIn', url: 'https://www.linkedin.com/' }] },
      { title: 'Academic researcher or supervisor', why: 'Can guide research questions, source evaluation and ethical methods.', ask: 'Ask whether your research question is narrow enough and how to strengthen the method.', places: [{ label: 'ORCID community', url: 'https://orcid.org/' }] }
    ]
  }
};

const fallback = content.software;

export default function CareerPathwayHub({ targetRole, skills }: Props) {
  const pathway = getCareerPathway(targetRole);
  const data = content[pathway.id] || fallback;
  const [section, setSection] = useState<'projects' | 'interviews' | 'courses' | 'mentors'>('projects');
  const [expanded, setExpanded] = useState<string>('');
  const currentSkills = useMemo(() => skills.length ? skills : ['No skills added yet'], [skills]);
  const sections = [
    { id: 'projects' as const, label: 'Projects', icon: Code2, count: data.projects.length },
    { id: 'interviews' as const, label: 'Interview prep', icon: MessageSquare, count: data.questions.length },
    { id: 'courses' as const, label: 'Free courses', icon: GraduationCap, count: data.courses.length },
    { id: 'mentors' as const, label: 'Mentor guide', icon: Users, count: data.mentors.length }
  ];

  return (
    <div className="pathway-hub">
      <section className="pathway-hub-hero">
        <div className="pathway-hub-kicker"><BriefcaseBusiness size={14} /> CAREER PATHWAY FIELD GUIDE</div>
        <div className="pathway-hub-heading">
          <div><h2>Your {targetRole} action plan</h2><p>{data.intro}</p></div>
          <div className="pathway-hub-role"><span>ACTIVE PATHWAY</span><b>{pathway.family}</b></div>
        </div>
        <div className="pathway-hub-skills"><span>PROFILE SKILLS</span>{currentSkills.map(skill => <i key={skill}>{skill}</i>)}</div>
      </section>

      <nav className="pathway-hub-tabs" aria-label="Career action plan sections">
        {sections.map(item => <button key={item.id} className={section === item.id ? 'active' : ''} onClick={() => { setSection(item.id); setExpanded(''); }}><item.icon size={16} />{item.label}<small>{item.count}</small></button>)}
      </nav>

      {section === 'projects' && <section className="pathway-hub-content">
        <div className="pathway-hub-section-title"><div><span>BUILD PROOF, NOT JUST SKILLS</span><h3>Portfolio projects for {targetRole}</h3></div><Lightbulb size={22} /></div>
        <div className="pathway-hub-grid">
          {data.projects.map((project, index) => <article className="pathway-hub-card" key={project.title}>
            <div className="pathway-hub-card-top"><span>PROJECT 0{index + 1}</span><i>{project.level}</i></div>
            <h4>{project.title}</h4><p>{project.brief}</p>
            <div className="pathway-hub-chip-row">{project.skills.map(skill => <span key={skill}>{skill}</span>)}</div>
            <button className="pathway-hub-expand" onClick={() => setExpanded(expanded === project.title ? '' : project.title)}>{expanded === project.title ? 'Hide deliverables' : 'View deliverables'} <span>↗</span></button>
            {expanded === project.title && <ul>{project.deliverables.map(item => <li key={item}><CheckCircle2 size={14} />{item}</li>)}</ul>}
          </article>)}
        </div>
        <p className="pathway-hub-note">Choose one project, publish the work you are allowed to share, and explain your own contribution. Do not claim tools or results you did not use.</p>
      </section>}

      {section === 'interviews' && <section className="pathway-hub-content">
        <div className="pathway-hub-section-title"><div><span>EXPLAIN YOUR THINKING</span><h3>Questions you may encounter</h3></div><MessageSquare size={22} /></div>
        <div className="pathway-hub-question-list">
          {data.questions.map((item, index) => <article key={item.question}><button onClick={() => setExpanded(expanded === item.question ? '' : item.question)}><span>{String(index + 1).padStart(2, '0')}</span><b>{item.question}</b><i>{expanded === item.question ? '−' : '+'}</i></button>{expanded === item.question && <p><strong>How to prepare:</strong> {item.angle}</p>}</article>)}
        </div>
        <p className="pathway-hub-note">Use these as practice prompts, not guaranteed or leaked interview questions. Prepare examples from your own work.</p>
      </section>}

      {section === 'courses' && <section className="pathway-hub-content">
        <div className="pathway-hub-section-title"><div><span>LEARN WITH TRUSTED STARTING POINTS</span><h3>Free learning for {targetRole}</h3></div><BookOpen size={22} /></div>
        <div className="pathway-hub-course-list">
          {data.courses.map((course, index) => <a key={course.title} href={course.url} target="_blank" rel="noopener noreferrer"><span className="pathway-hub-course-number">0{index + 1}</span><div><b>{course.title}</b><p>{course.detail}</p></div><ExternalLink size={16} /></a>)}
        </div>
        <p className="pathway-hub-note">These are learning providers and course directories, not endorsements. Some platforms may offer optional paid certificates or paid labs; check the terms before enrolling.</p>
      </section>}

      {section === 'mentors' && <section className="pathway-hub-content">
        <div className="pathway-hub-section-title"><div><span>FIND THE RIGHT HUMAN GUIDANCE</span><h3>Who can help you progress?</h3></div><Users size={22} /></div>
        <div className="pathway-hub-mentor-grid">
          {data.mentors.map((mentor, index) => <article className="pathway-hub-card" key={mentor.title}><div className="pathway-hub-card-top"><span>MENTOR PROFILE 0{index + 1}</span></div><h4>{mentor.title}</h4><p>{mentor.why}</p><div className="pathway-hub-mentor-prompt"><b>Ask them:</b><p>{mentor.ask}</p></div><div className="pathway-hub-links">{mentor.places.map(place => <a href={place.url} key={place.label} target="_blank" rel="noopener noreferrer">{place.label}<ExternalLink size={12} /></a>)}</div></article>)}
        </div>
        <p className="pathway-hub-note">ELEVORA recommends mentor profiles and discovery communities, not unverified individual people. Check credentials, availability and any fees before sharing personal information.</p>
      </section>}
    </div>
  );
}
