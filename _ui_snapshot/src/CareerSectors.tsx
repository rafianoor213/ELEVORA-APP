import { useMemo, useState } from 'react';
import './CareerSectors.css';
import {
  ArrowRight, BriefcaseBusiness, Check, ChevronDown, Compass, Cpu,
  GraduationCap, HeartPulse, Palette, Search, TrendingUp, Wrench
} from 'lucide-react';

type SectorProps = {
  targetRole: string;
  onSelectRole: (role: string) => void;
};

const sectors = [
  {
    id: 'technology',
    name: 'Technology & Digital',
    description: 'Build software, intelligent systems and secure digital products.',
    icon: Cpu,
    color: 'violet',
    subSectors: [
      { name: 'Software Engineering', roles: ['Frontend Developer', 'Backend Developer', 'Full-stack Developer', 'Mobile App Developer', 'Software Engineer', 'Computer Engineer (Firmware)', 'Application Developer', 'Game Developer', 'Web Programmer', 'QA Engineer'] },
      { name: 'AI & Data', roles: ['AI Engineer', 'Machine Learning Engineer', 'Data Analyst', 'Data Scientist', 'Data Engineer', 'Database Administrator', 'Bioinformatics Analyst'] },
      { name: 'Cybersecurity', roles: ['Security Analyst', 'Penetration Tester', 'Security Engineer'] },
      { name: 'Cloud, Network & Systems', roles: ['Cloud Engineer', 'DevOps Engineer', 'Site Reliability Engineer', 'Network Engineer', 'System Administrator', 'Transmission Engineer', 'IP Telephony Engineer'] },
      { name: 'Product & IT', roles: ['Product Manager', 'Business Analyst', 'IT Support Specialist'] }
    ]
  },
  {
    id: 'business',
    name: 'Business & Finance',
    description: 'Help organizations make better commercial and financial decisions.',
    icon: TrendingUp,
    color: 'cyan',
    subSectors: [
      { name: 'Banking & Fintech', roles: ['Banking Officer', 'Fintech Analyst', 'Risk Analyst', 'Credit Analyst', 'Investment Analyst', 'Actuary'] },
      { name: 'Accounting & Audit', roles: ['Accountant', 'Auditor', 'Tax Associate'] },
      { name: 'Business Analytics & Economics', roles: ['Business Analyst', 'Operations Analyst', 'Strategy Associate', 'Economist', 'Quantitative Analyst', 'Financial Planner', 'Supply Chain Analyst'] },
      { name: 'Marketing & Sales', roles: ['Digital Marketer', 'Growth Associate', 'Sales Executive'] },
      { name: 'People & Operations', roles: ['HR Associate', 'Recruiter', 'Operations Coordinator'] }
    ]
  },
  {
    id: 'engineering',
    name: 'Engineering & Industry',
    description: 'Design, build and improve physical systems and infrastructure.',
    icon: Wrench,
    color: 'blue',
    subSectors: [
      { name: 'Civil & Construction', roles: ['Civil Engineer', 'Structural Engineer', 'Site Engineer'] },
      { name: 'Electrical & Electronics', roles: ['Electrical Engineer', 'Electronics Engineer', 'Embedded Systems Engineer', 'Power Systems Engineer', 'Telecommunications Engineer', 'RF Engineer', 'VLSI Engineer'] },
      { name: 'Mechanical & Industrial', roles: ['Mechanical Engineer', 'Industrial Engineer', 'Quality Engineer'] },
      { name: 'Robotics & Automation', roles: ['Robotics Engineer', 'Automation Engineer', 'Control Systems Engineer'] },
      { name: 'Energy & Sustainability', roles: ['Energy Analyst', 'Renewable Energy Engineer', 'Sustainability Associate'] }
    ]
  },
  {
    id: 'design',
    name: 'Design & Creative',
    description: 'Shape intuitive experiences, visual identities and digital content.',
    icon: Palette,
    color: 'pink',
    subSectors: [
      { name: 'UI/UX & Product Design', roles: ['UI Designer', 'UX Designer', 'Product Designer', 'UX Researcher'] },
      { name: 'Graphic & Brand Design', roles: ['Graphic Designer', 'Brand Designer', 'Visual Designer'] },
      { name: 'Motion & Animation', roles: ['Motion Designer', '3D Artist', 'Animator'] },
      { name: 'Content & Digital Media', roles: ['Content Strategist', 'Video Editor', 'Social Media Specialist'] }
    ]
  },
  {
    id: 'health',
    name: 'Health & Life Sciences',
    description: 'Improve health outcomes through care, research and technology.',
    icon: HeartPulse,
    color: 'green',
    subSectors: [
      { name: 'Clinical & Allied Health', roles: ['Nurse', 'Medical Laboratory Technologist', 'Physiotherapist', 'Clinical Research Associate', 'Biomedical Scientist'] },
      { name: 'Public Health', roles: ['Public Health Associate', 'Health Program Officer', 'Epidemiology Assistant'] },
      { name: 'Biomedical & Biotechnology', roles: ['Biotechnologist', 'Biomedical Research Assistant', 'Lab Analyst', 'Microbiologist', 'Biochemist', 'Pharmaceutical Scientist', 'Pharmacovigilance Specialist'] },
      { name: 'Health Informatics', roles: ['Health Data Analyst', 'Clinical Informatics Associate'] }
    ]
  },
  {
    id: 'education',
    name: 'Education & Research',
    description: 'Make learning more effective and expand knowledge through research.',
    icon: GraduationCap,
    color: 'amber',
    subSectors: [
      { name: 'Teaching & Training', roles: ['Teacher', 'Technical Trainer', 'Learning Facilitator'] },
      { name: 'EdTech & Learning Design', roles: ['Instructional Designer', 'Learning Experience Designer', 'EdTech Specialist'] },
      { name: 'Academic & Applied Research', roles: ['Research Assistant', 'Research Associate', 'Academic Coordinator'] }
    ]
  }
];

export default function CareerSectors({ targetRole, onSelectRole }: SectorProps) {
  const [query, setQuery] = useState('');
  const [activeSector, setActiveSector] = useState('technology');
  const [activeSubSector, setActiveSubSector] = useState('Software Engineering');

  const filteredSectors = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return sectors;
    return sectors.map(sector => ({
      ...sector,
      subSectors: sector.name.toLowerCase().includes(normalized) || sector.description.toLowerCase().includes(normalized)
        ? sector.subSectors
        : sector.subSectors.filter(sub => [sub.name, ...sub.roles].some(value => value.toLowerCase().includes(normalized)))
    })).filter(sector =>
      sector.name.toLowerCase().includes(normalized) ||
      sector.description.toLowerCase().includes(normalized) ||
      sector.subSectors.length > 0
    );
  }, [query]);

  const selectedSector = filteredSectors.find(sector => sector.id === activeSector) || filteredSectors[0];
  const selectedSubSector = selectedSector?.subSectors.find(sub => sub.name === activeSubSector) || selectedSector?.subSectors[0];
  const visibleRoles = selectedSubSector?.roles || [];

  const chooseSector = (id: string) => {
    const sector = filteredSectors.find(item => item.id === id);
    setActiveSector(id);
    setActiveSubSector(sector?.subSectors[0]?.name || '');
  };

  return (
    <div className="sectors-page">
      <section className="panel sectors-hero">
        <div className="sectors-hero-copy">
          <div className="eyebrow"><Compass size={14} /> CAREER PATH EXPLORER</div>
          <h2>Find the field where you can grow.</h2>
          <p className="muted">Explore six career sectors, discover focused specializations, and choose a role to personalize your ELEVORA journey.</p>
          <div className="sectors-hero-meta"><span><BriefcaseBusiness size={14} /> 6 career sectors</span><span><TrendingUp size={14} /> 25+ pathways</span></div>
        </div>
        <div className="sectors-hero-icon"><Compass size={38} /></div>
      </section>

      <div className="sectors-search">
        <Search size={18} />
        <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search a sector, specialization or career role..." aria-label="Search career sectors" />
        {query && <button type="button" onClick={() => setQuery('')}>Clear</button>}
      </div>

      <div className="sectors-layout">
        <section className="sectors-list-panel">
          <div className="sectors-section-heading"><div><span className="eyebrow">EXPLORE BY FIELD</span><h3>Career sectors</h3></div><span className="sectors-count">{filteredSectors.length} fields</span></div>
          <div className="sector-cards">
            {filteredSectors.map(sector => {
              const Icon = sector.icon;
              return (
                <button type="button" key={sector.id} onClick={() => chooseSector(sector.id)} className={selectedSector?.id === sector.id ? 'sector-card selected' : 'sector-card'}>
                  <span className={'sector-icon ' + sector.color}><Icon size={19} /></span>
                  <span className="sector-card-copy"><b>{sector.name}</b><small>{sector.subSectors.length} specializations</small></span>
                  <ArrowRight size={16} />
                </button>
              );
            })}
            {filteredSectors.length === 0 && <div className="sectors-empty">No matching career paths. Try another keyword.</div>}
          </div>
        </section>

        {selectedSector && (
          <section className="sectors-detail-panel">
            <div className="sectors-section-heading">
              <div><span className="eyebrow">SECTOR OVERVIEW</span><h3>{selectedSector.name}</h3></div>
              <span className="sectors-detail-count">{selectedSector.subSectors.length} specializations</span>
            </div>
            <p className="muted sectors-description">{selectedSector.description}</p>
            <label className="sectors-select-label" htmlFor="subsector-select">Choose a specialization</label>
            <div className="subsector-select-wrap">
              <select id="subsector-select" value={selectedSubSector?.name || ''} onChange={event => setActiveSubSector(event.target.value)}>
                {selectedSector.subSectors.map(sub => <option key={sub.name} value={sub.name}>{sub.name}</option>)}
              </select>
              <ChevronDown size={16} />
            </div>
            {selectedSubSector && (
              <div className="sectors-roles-block">
                <div className="sectors-roles-heading"><div><span className="eyebrow">CAREER OPTIONS</span><h4>{selectedSubSector.name}</h4></div><span>{visibleRoles.length} roles</span></div>
                <div className="career-role-list">
                  {visibleRoles.map(role => (
                    <div className={targetRole === role ? 'career-role active' : 'career-role'} key={role}>
                      <span>{role}</span>
                      {targetRole === role ? <span className="current-role"><Check size={13} /> Your goal</span> : <button type="button" onClick={() => onSelectRole(role)}>Set as my goal</button>}
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="sectors-tip"><SparklesIcon /> Choosing a role updates your profile goal. Detailed roadmap and skill-gap coverage is currently strongest for the Frontend Developer MVP pathway.</div>
          </section>
        )}
      </div>
      <p className="sectors-disclaimer">Career examples are starting points, not a complete list of every occupation. Role availability and requirements vary by location and employer.</p>
    </div>
  );
}

function SparklesIcon() {
  return <span className="sectors-tip-mark">✦</span>;
}
