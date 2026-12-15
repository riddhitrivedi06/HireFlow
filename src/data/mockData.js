import { seedDataEnabled } from '../config/api'

const seedJobs = [
  { title: 'Senior Product Designer', company: 'Layers', logo: 'L', color: 'violet', location: 'San Francisco, CA', type: 'Full-time', category: 'Design', salary: '$140k – $180k', applicants: 48, status: 'Active', posted: '2h ago' },
  { title: 'Frontend Engineer', company: 'Linear', logo: '◒', color: 'indigo', location: 'Remote', type: 'Full-time', category: 'Engineering', salary: '$130k – $165k', applicants: 36, status: 'Active', posted: '5h ago' },
  { title: 'Growth Marketing Lead', company: 'Notion', logo: 'N', color: 'cream', location: 'New York, NY', type: 'Full-time', category: 'Marketing', salary: '$110k – $145k', applicants: 29, status: 'Active', posted: '1d ago' },
  { title: 'Product Manager', company: 'Stripe', logo: 'S', color: 'blue', location: 'Remote', type: 'Full-time', category: 'Product', salary: '$150k – $190k', applicants: 62, status: 'Reviewing', posted: '1d ago' },
  { title: 'Data Analyst', company: 'Vercel', logo: '▲', color: 'white', location: 'Austin, TX', type: 'Contract', category: 'Data', salary: '$95k – $120k', applicants: 18, status: 'Active', posted: '2d ago' },
  { title: 'People Operations Partner', company: 'Figma', logo: 'F', color: 'pink', location: 'London, UK', type: 'Full-time', category: 'People', salary: '$90k – $115k', applicants: 24, status: 'Paused', posted: '3d ago' },
]
const seedCandidates = [
  { name: 'Olivia Rhye', role: 'Senior Product Designer', location: 'San Francisco, CA', experience: '8 years', skills: ['Product design', 'Figma', 'Research'], email: 'olivia.rhye@example.com', initials: 'OR', tone: 'lavender' },
  { name: 'Phoenix Baker', role: 'Frontend Engineer', location: 'Austin, TX', experience: '6 years', skills: ['React', 'TypeScript', 'UI systems'], email: 'phoenix.baker@example.com', initials: 'PB', tone: 'peach' },
  { name: 'Lana Steiner', role: 'Product Manager', location: 'New York, NY', experience: '9 years', skills: ['Strategy', 'Analytics', 'Agile'], email: 'lana.steiner@example.com', initials: 'LS', tone: 'mint' },
  { name: 'Demi Wilkinson', role: 'Data Analyst', location: 'Remote', experience: '4 years', skills: ['SQL', 'Python', 'Tableau'], email: 'demi.wilkinson@example.com', initials: 'DW', tone: 'blue' },
  { name: 'Candice Wu', role: 'Growth Marketer', location: 'London, UK', experience: '5 years', skills: ['SEO', 'Lifecycle', 'Content'], email: 'candice.wu@example.com', initials: 'CW', tone: 'rose' },
  { name: 'Natali Craig', role: 'UX Researcher', location: 'Remote', experience: '7 years', skills: ['Interviews', 'Usability', 'Figma'], email: 'natali.craig@example.com', initials: 'NC', tone: 'yellow' },
]
const seedCompanies = [
  { name: 'Layers', industry: 'Design & Creative', location: 'San Francisco, CA', open: 12, logo: 'L', color: 'violet', about: 'Making the tools that help teams create their best work.' },
  { name: 'Linear', industry: 'Software', location: 'Remote-first', open: 8, logo: '◒', color: 'indigo', about: 'The purpose-built tool for planning and building products.' },
  { name: 'Notion', industry: 'Productivity', location: 'New York, NY', open: 16, logo: 'N', color: 'cream', about: 'One workspace for your whole team to write, plan, and organize.' },
  { name: 'Stripe', industry: 'Financial Technology', location: 'San Francisco, CA', open: 24, logo: 'S', color: 'blue', about: 'Financial infrastructure for the internet.' },
  { name: 'Vercel', industry: 'Developer Tools', location: 'Remote-first', open: 9, logo: '▲', color: 'white', about: 'Developers build a faster web. Vercel makes it accessible.' },
  { name: 'Figma', industry: 'Design & Creative', location: 'London, UK', open: 11, logo: 'F', color: 'pink', about: 'A collaborative interface design tool for teams.' },
]
const seedRecruiters = [
  { name: 'Sarah Chen', role: 'Head of Talent', company: 'Layers', email: 'sarah@layers.design', initials: 'SC' },
  { name: 'Marcus Johnson', role: 'Senior Recruiter', company: 'Linear', email: 'marcus@linear.app', initials: 'MJ' },
  { name: 'Priya Sharma', role: 'Talent Partner', company: 'Stripe', email: 'priya@stripe.com', initials: 'PS' },
  { name: 'James Wilson', role: 'Technical Recruiter', company: 'Vercel', email: 'james@vercel.com', initials: 'JW' },
]
const seedApplications = [
  { name: 'Olivia Rhye', initials: 'OR', role: 'Senior Product Designer', company: 'Layers', date: 'Oct 24, 2024', status: 'In review' },
  { name: 'Phoenix Baker', initials: 'PB', role: 'Frontend Engineer', company: 'Linear', date: 'Oct 24, 2024', status: 'Interview' },
  { name: 'Lana Steiner', initials: 'LS', role: 'Product Manager', company: 'Stripe', date: 'Oct 23, 2024', status: 'Shortlisted' },
  { name: 'Demi Wilkinson', initials: 'DW', role: 'Data Analyst', company: 'Vercel', date: 'Oct 22, 2024', status: 'Rejected' },
  { name: 'Candice Wu', initials: 'CW', role: 'Growth Marketing Lead', company: 'Notion', date: 'Oct 21, 2024', status: 'In review' },
  { name: 'Natali Craig', initials: 'NC', role: 'Senior Product Designer', company: 'Figma', date: 'Oct 20, 2024', status: 'Interview' },
]
const seedMonthly = [{month:'May',apps:240,hires:32},{month:'Jun',apps:310,hires:45},{month:'Jul',apps:280,hires:39},{month:'Aug',apps:390,hires:58},{month:'Sep',apps:340,hires:49},{month:'Oct',apps:460,hires:72},{month:'Nov',apps:410,hires:64},{month:'Dec',apps:520,hires:86}]

export let jobs = seedDataEnabled ? seedJobs : []
export let candidates = seedDataEnabled ? seedCandidates : []
export let companies = seedDataEnabled ? seedCompanies : []
export let recruiters = seedDataEnabled ? seedRecruiters : []
export let applications = seedDataEnabled ? seedApplications : []
export let monthly = seedDataEnabled ? seedMonthly : []

export function replaceCollections(recordsByName) {
  if (Array.isArray(recordsByName.jobs)) jobs = [...recordsByName.jobs]
  if (Array.isArray(recordsByName.candidates)) candidates = [...recordsByName.candidates]
  if (Array.isArray(recordsByName.companies)) companies = [...recordsByName.companies]
  if (Array.isArray(recordsByName.recruiters)) recruiters = [...recordsByName.recruiters]
  if (Array.isArray(recordsByName.applications)) applications = [...recordsByName.applications]
  if (Array.isArray(recordsByName.monthly)) monthly = [...recordsByName.monthly]
}
