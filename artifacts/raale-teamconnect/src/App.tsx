import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Clock3,
  Compass,
  Info,
  LayoutDashboard,
  Lightbulb,
  MapPin,
  Menu,
  Plus,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Link, Route, Switch, useLocation, useParams, Router as WouterRouter } from 'wouter';
import { calculateMatch, type Candidate } from './utils/matching';
import { getMissingSkills } from './utils/skillGap';

type Member = Candidate & { contribution: string };
type Hackathon = {
  id: string;
  number: string;
  name: string;
  theme: string;
  date: string;
  location: string;
  status: string;
  accent: string;
  description: string;
  requiredSkills: string[];
  teams: number;
  minTeamSize: number;
  maxTeamSize: number;
};
type Team = {
  id: string;
  name: string;
  hackathonId: string;
  goal: string;
  requiredSkills: string[];
  members: Member[];
  interests: string[];
};

const students: Candidate[] = [
  { id: 'aarav-shrestha', name: 'Aarav Shrestha', role: 'AI/ML Developer', skills: ['Python', 'AI/ML'], availability: 'Flexible', teamStatus: 'Looking for a team', interests: ['AI', 'Hackathons'], bio: 'Builds practical prototypes and enjoys turning ideas into useful student tools.', year: '4th year · BCS', department: 'Computer Science', initials: 'AS' },
  { id: 'anusha-karki', name: 'Anusha Karki', role: 'UI/UX Designer / Frontend Developer', skills: ['UI/UX', 'React', 'Figma'], availability: 'Flexible', teamStatus: 'Looking for a team', interests: ['AI', 'Hackathons'], bio: 'Designs clear interfaces and turns them into thoughtful React experiences.', year: '2nd year · AI & ML', department: 'AI & ML', initials: 'AK' },
  { id: 'priya-joshi', name: 'Priya Joshi', role: 'UI/UX Designer', skills: ['UI/UX', 'Figma'], availability: 'Weekends', teamStatus: 'Looking for a team', interests: ['Hackathons', 'Education'], bio: 'Creates accessible, research-led interfaces for student products.', year: '2nd year · B.Des', department: 'Design', initials: 'PJ' },
  { id: 'karan-kumar', name: 'Karan Kumar', role: 'Frontend Developer', skills: ['React', 'JavaScript'], availability: 'Evenings', teamStatus: 'Looking for a team', interests: ['AI', 'Education'], bio: 'Builds responsive frontend experiences with a focus on clarity.', year: '3rd year · B.Tech IT', department: 'Information Technology', initials: 'KK' },
  { id: 'sneha-rai', name: 'Sneha Rai', role: 'Data Scientist', skills: ['Python', 'SQL', 'Data Visualization'], availability: 'Flexible', teamStatus: 'Looking for a team', interests: ['Climate', 'Health'], bio: 'Turns messy datasets into stories teams can act on.', year: '3rd year · BSc CS', department: 'Computer Science', initials: 'SR' },
  { id: 'bibek-gurung', name: 'Bibek Gurung', role: 'Backend Developer', skills: ['Backend', 'Firebase', 'APIs'], availability: 'Evenings', teamStatus: 'Already in a team', interests: ['Civic tech', 'Fintech'], bio: 'Builds dependable APIs and the details that make products last.', year: '4th year · BCS', department: 'Computer Science', initials: 'BG' },
];

const currentUserId = 'aarav-shrestha';
const teamStatuses = ['Looking for a team', 'Already in a team', 'Not looking for a team'];
const availabilityOptions = ['Flexible', 'Weekdays', 'Weekends', 'Evenings'];
type StudentData = { students: Candidate[]; currentUserId: string; updateStudent: (student: Candidate) => void };
const StudentContext = createContext<StudentData | null>(null);
function useStudentData() {
  const value = useContext(StudentContext);
  if (!value) throw new Error('Student context is missing');
  return value;
}

const hackathons: Hackathon[] = [
  { id: 'it-happens', number: '05', name: 'IT Happens @ RAALE', theme: 'Code. Collaborate. Create Impact.', date: '20 August 2026 · 5:00 PM–8:00 PM', location: 'RAALE Innovation Lab', status: 'TeamConnect Demo', accent: 'blue', description: 'A focused build sprint where students turn useful ideas into working prototypes with the right team around them.', requiredSkills: ['Python', 'AI/ML', 'Backend', 'Firebase', 'Frontend', 'UI/UX'], teams: 14, minTeamSize: 3, maxTeamSize: 3 },
  { id: 'ai-innovation', number: '06', name: 'AI Innovation Challenge', theme: 'Build with responsible AI', date: '08–10 November 2026', location: 'RAALE Innovation Lab + online', status: 'Registration open', accent: 'orange', description: 'Explore useful applications of AI and prototype a solution with a team built around complementary skills.', requiredSkills: ['Python', 'Machine Learning', 'Frontend', 'Data', 'Product Design'], teams: 9, minTeamSize: 2, maxTeamSize: 5 },
  { id: 'smart-campus', number: '07', name: 'Smart Campus Challenge', theme: 'Improve student life', date: '06–08 December 2026', location: 'RAALE Health Studio', status: 'Coming soon', accent: 'teal', description: 'Build practical tools that make campus life easier to navigate, understand, and participate in.', requiredSkills: ['Mobile Development', 'IoT', 'Visual Design', 'Content Design'], teams: 6, minTeamSize: 3, maxTeamSize: 5 },
];

const teams: Team[] = [
  {
    id: 'innovators',
    name: 'Innovators',
    hackathonId: 'it-happens',
    goal: 'A simple way for students to find and reserve useful spaces around campus.',
    requiredSkills: ['Python', 'AI/ML', 'Backend', 'Firebase', 'Frontend', 'UI/UX'],
    interests: ['AI', 'Hackathons'],
    members: [
      { ...students[0], contribution: 'AI/ML and Python' },
      { ...students[5], contribution: 'Backend and Firebase' },
    ],
  },
  {
    id: 'north-star',
    name: 'North Star',
    hackathonId: 'civic-sprint',
    goal: 'Make municipal services easier to understand for first-time applicants.',
    requiredSkills: ['User Research', 'Service Design', 'Frontend Development'],
    interests: ['Civic tech', 'Health'],
    members: [
      { ...students[7], contribution: 'Field research' },
      { ...students[1], contribution: 'Frontend build' },
    ],
  },
];

const queryClient = new QueryClient();

function Avatar({ person, size = 'md' }: { person: { name: string; initials: string }; size?: 'sm' | 'md' | 'lg' }) {
  const colors = ['bg-[#d9eff8] text-[#17627d]', 'bg-[#fff0d5] text-[#8d5b13]', 'bg-[#e6e8fb] text-[#4b5597]', 'bg-[#dff2ea] text-[#1b6f55]'];
  const color = colors[person.name.charCodeAt(0) % colors.length];
  return <div aria-label={`${person.name} avatar`} className={`${color} ${size === 'lg' ? 'h-16 w-16 text-lg' : size === 'sm' ? 'h-8 w-8 text-[10px]' : 'h-11 w-11 text-xs'} flex shrink-0 items-center justify-center rounded-full font-bold tracking-tight`}>{person.initials}</div>;
}

function AppLogo() {
  return <Link href="/" data-testid="link-brand" className="flex items-center gap-2.5">
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#087fba] text-white shadow-[0_5px_12px_rgba(8,127,186,.22)]"><span className="h-3 w-3 rounded-full border-2 border-white border-t-transparent rotate-45" /></span>
    <span className="text-[15px] font-bold tracking-[-.02em] text-[#18354b]">RAALE <span className="font-normal text-[#4e7185]">TeamConnect</span></span>
  </Link>;
}

function formatTeamSize(hackathon: Hackathon) {
  return hackathon.minTeamSize === hackathon.maxTeamSize
    ? `${hackathon.minTeamSize} member${hackathon.minTeamSize === 1 ? '' : 's'}`
    : `${hackathon.minTeamSize}–${hackathon.maxTeamSize} members`;
}

function Shell({ children }: { children: ReactNode }) {
  const { students } = useStudentData();
  const currentUser = students.find((student) => student.id === currentUserId) ?? students[0];
  const [location, setLocation] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const nav = [
    { href: '/', label: 'Hackathons', icon: Trophy },
    { href: '/teams/innovators', label: 'My team', icon: LayoutDashboard },
    { href: '/matches', label: 'Recommended Teammates', icon: Sparkles },
    { href: '/find-team', label: 'Find a Team', icon: Users },
  ];
  return <div className="min-h-[100dvh] bg-[#f5f9fc]">
    <header className="sticky top-0 z-30 border-b border-[#dbe8ef] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <div className="flex items-center gap-8"><AppLogo /><div className="hidden h-6 w-px bg-[#dbe8ef] md:block" /><p className="hidden text-xs text-[#6a8797] md:block">Build the right team, faster.</p></div>
        <div className="hidden items-center gap-5 md:flex"><Link href="/matches" data-testid="link-help" className="flex items-center gap-2 text-sm font-medium text-[#648091] transition-colors hover:text-[#087fba]"><CircleHelp className="h-4 w-4" />How it works</Link><div className="h-8 w-px bg-[#dbe8ef]" /><Link href="/profile" className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition-colors hover:bg-[#f1f8fb]"><Avatar person={currentUser} size="sm" /><span className="text-sm font-semibold text-[#244255]">{currentUser.name.split(' ')[0]}</span></Link></div>
        <button type="button" data-testid="button-mobile-menu" aria-label="Toggle navigation" onClick={() => setMobileOpen((open) => !open)} className="rounded-lg p-2 text-[#31576e] hover:bg-[#eef7fb] md:hidden"><Menu className="h-5 w-5" /></button>
      </div>
    </header>
    <aside className={`${mobileOpen ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-[72px] left-0 z-20 w-64 border-r border-[#dbe8ef] bg-[#edf7fb] p-5 transition-transform md:translate-x-0`}>
      <nav aria-label="Main navigation" className="space-y-1">
        <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-[#7b99a8]">Workspace</p>
        {nav.map(({ href, label, icon: Icon }) => <Link key={href} href={href} onClick={() => setMobileOpen(false)} data-testid={`link-nav-${label.toLowerCase().replaceAll(' ', '-')}`} className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${location === href || (href !== '/' && location.startsWith(href)) ? 'bg-white text-[#087fba] shadow-sm' : 'text-[#527083] hover:bg-white/70 hover:text-[#087fba]'}`}><span className="flex items-center gap-3"><Icon className="h-[17px] w-[17px]" />{label}</span>{label === 'Recommended Teammates' && <span className="rounded-full bg-[#ffca73] px-1.5 py-0.5 text-[10px] font-bold text-[#795010]">3</span>}</Link>)}
      </nav>
      <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-[#cfe5ee] bg-white p-4">
        <div className="mb-2 flex items-center gap-2 text-[#087fba]"><Info className="h-4 w-4" /><span className="text-[11px] font-bold uppercase tracking-[.1em]">Prototype</span></div>
        <p className="text-xs leading-5 text-[#618092]">A focused TeamConnect concept. Your data stays local in this demo.</p>
      </div>
    </aside>
    <main className="md:pl-64">{children}</main>
  </div>;
}

function PageIntro({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="mx-auto flex max-w-[1100px] flex-col justify-between gap-5 px-5 pb-8 pt-10 sm:px-8 lg:flex-row lg:items-end lg:px-12 lg:pt-14">
    <div className="fade-up max-w-2xl"><p className="mb-3 font-mono-app text-[10px] font-bold uppercase tracking-[.18em] text-[#087fba]">{eyebrow}</p><h1 className="text-3xl font-bold tracking-[-.04em] text-[#18354b] sm:text-[42px] sm:leading-[1.08]">{title}</h1><p className="mt-4 max-w-xl text-[15px] leading-7 text-[#6a8797]">{description}</p></div>
    {action && <div className="fade-up fade-up-delay-1 shrink-0">{action}</div>}
  </div>;
}

function HackathonCard({ hackathon }: { hackathon: Hackathon }) {
  const themeMap = { blue: 'bg-[#e7f6fc] text-[#087fba]', orange: 'bg-[#fff2df] text-[#9a6018]', teal: 'bg-[#e7f6f1] text-[#22765d]' };
  return <Link href={`/hackathons/${hackathon.id}`} data-testid={`card-hackathon-${hackathon.id}`} className="card-lift group relative block overflow-hidden rounded-2xl border border-[#dbe8ef] bg-white">
    <div className={`h-1.5 ${hackathon.accent === 'blue' ? 'bg-[#087fba]' : hackathon.accent === 'orange' ? 'bg-[#e49a3a]' : 'bg-[#43a889]'}`} />
    <div className="p-5 sm:p-6">
      <div className="mb-7 flex items-start justify-between"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.08em] ${themeMap[hackathon.accent as keyof typeof themeMap]}`}>{hackathon.status}</span><span className="font-mono-app text-2xl font-bold text-[#d5e4eb]">#{hackathon.number}</span></div>
      <p className="mb-1 text-xs font-semibold text-[#7895a4]">{hackathon.theme}</p><h2 className="text-xl font-bold tracking-[-.025em] text-[#1d4056]">{hackathon.name}</h2><p className="mt-3 line-clamp-2 text-sm leading-6 text-[#6a8797]">{hackathon.description}</p>
      <div className="mt-6 space-y-2 border-t border-[#edf2f5] pt-4 text-xs text-[#648091]"><p className="flex items-center gap-2"><CalendarDays className="h-3.5 w-3.5 text-[#48a8ce]" />{hackathon.date}</p><p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-[#48a8ce]" />{hackathon.location}</p></div>
      <div className="mt-5 flex items-end justify-between gap-3"><div className="space-y-1"><span className="flex items-center gap-1.5 text-xs font-semibold text-[#527083]"><Users className="h-3.5 w-3.5" />{hackathon.teams} active teams</span><span className="block text-xs text-[#7895a4]">Team size: {formatTeamSize(hackathon)}</span></div><span className="flex items-center gap-1 text-xs font-bold text-[#087fba] transition-transform group-hover:translate-x-1">View event <ArrowRight className="h-3.5 w-3.5" /></span></div>
    </div>
  </Link>;
}

function CreateTeamModal({ hackathon, onClose }: { hackathon: Hackathon; onClose: () => void }) {
  const [created, setCreated] = useState(false);
  return <div role="dialog" aria-modal="true" aria-labelledby="create-team-title" className="fixed inset-0 z-50 flex items-end justify-center bg-[#17394b]/35 p-0 backdrop-blur-[2px] sm:items-center sm:p-5"><div className="fade-up w-full max-w-lg rounded-t-3xl border border-[#dbe8ef] bg-white p-6 shadow-2xl sm:rounded-3xl sm:p-8">
    <div className="flex items-start justify-between gap-4"><div><p className="font-mono-app text-[10px] font-bold uppercase tracking-[.14em] text-[#087fba]">Create a team</p><h2 id="create-team-title" className="mt-2 text-2xl font-bold tracking-[-.035em] text-[#18354b]">Start with a clear direction.</h2></div><button type="button" aria-label="Close create team" onClick={onClose} className="rounded-lg p-1 text-[#7895a4] hover:bg-[#edf7fb]"><X className="h-5 w-5" /></button></div>
    {created ? <div className="py-10 text-center"><CheckCircle2 className="mx-auto h-12 w-12 text-[#3f9b78]" /><h3 className="mt-4 text-lg font-bold text-[#244255]">Team draft created.</h3><p className="mt-2 text-sm text-[#648091]">Your team follows the selected hackathon's requirements.</p><button type="button" onClick={onClose} className="mt-6 rounded-xl bg-[#087fba] px-5 py-3 text-sm font-bold text-white hover:bg-[#066d9f]">Continue</button></div> : <form onSubmit={(event) => { event.preventDefault(); setCreated(true); }} className="mt-6 space-y-4">
      <div className="rounded-xl bg-[#eaf7fb] p-4"><p className="text-[10px] font-bold uppercase tracking-[.1em] text-[#087fba]">Hackathon</p><p className="mt-1 font-bold text-[#244255]">{hackathon.name}</p><p className="mt-1 text-sm text-[#648091]">Team requirement: {formatTeamSize(hackathon)}</p></div>
      <label className="block text-sm font-semibold text-[#31576e]">Team name<input required placeholder="e.g. Innovators" className="mt-2 w-full rounded-xl border border-[#dbe8ef] px-3 py-3 text-sm outline-none focus:border-[#72c2dd]" /></label>
      <label className="block text-sm font-semibold text-[#31576e]">Your role<input required placeholder="e.g. Frontend Developer" className="mt-2 w-full rounded-xl border border-[#dbe8ef] px-3 py-3 text-sm outline-none focus:border-[#72c2dd]" /></label>
      <label className="block text-sm font-semibold text-[#31576e]">Required skills<input required placeholder="React, UI/UX, Figma" className="mt-2 w-full rounded-xl border border-[#dbe8ef] px-3 py-3 text-sm outline-none focus:border-[#72c2dd]" /></label>
      <button type="submit" className="w-full rounded-xl bg-[#087fba] px-4 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#066d9f]">Create team</button>
    </form>}
  </div></div>;
}

function HackathonsPage() {
  return <Shell><div className="shell-grid min-h-[calc(100dvh-72px)]">
    <PageIntro eyebrow="RAALE / 2026 season" title="Build the right team, faster." description="Browse hackathons, review team requirements, and find teammates whose skills complement yours." action={<Link href="/find-team" data-testid="link-browse-guide" className="flex items-center gap-2 rounded-xl border border-[#cfe5ee] bg-white px-4 py-2.5 text-sm font-semibold text-[#31576e] shadow-sm transition-colors hover:-translate-y-0.5 hover:border-[#8bcbe4] hover:text-[#087fba]"><Compass className="h-4 w-4" />Find a team</Link>} />
    <section aria-labelledby="hackathons-heading" className="mx-auto max-w-[1100px] px-5 pb-16 sm:px-8 lg:px-12"><div className="mb-5 flex items-center justify-between"><h2 id="hackathons-heading" className="text-sm font-bold text-[#31576e]">Open hackathons</h2><span className="font-mono-app text-[11px] text-[#85a0ae]">03 EVENTS</span></div><div className="grid gap-5 lg:grid-cols-3">{hackathons.map((hackathon, index) => <div key={hackathon.id} className={`fade-up fade-up-delay-${Math.min(index + 1, 3)}`}><HackathonCard hackathon={hackathon} /></div>)}</div>
       <div className="mt-10 flex flex-col items-start gap-4 rounded-2xl border border-[#cfe5ee] bg-[#eaf7fb] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"><div className="flex items-start gap-3"><div className="mt-0.5 rounded-lg bg-white p-2 text-[#087fba]"><Lightbulb className="h-4 w-4" /></div><div><h3 className="text-sm font-bold text-[#244255]">Looking for the right fit?</h3><p className="mt-1 text-sm text-[#648091]">Find teammates whose skills complement yours and help your team move forward.</p></div></div><Link href="/matches" data-testid="link-find-matches-banner" className="flex shrink-0 items-center gap-1 text-sm font-bold text-[#087fba] hover:underline">View recommendations <ChevronRight className="h-4 w-4" /></Link></div>
    </section>
  </div></Shell>;
}

function HackathonDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const hackathon = hackathons.find((item) => item.id === id) ?? hackathons[0];
  const eventTeams = teams.filter((team) => team.hackathonId === hackathon.id);
  const [createOpen, setCreateOpen] = useState(false);
  return <Shell><div className="min-h-[calc(100dvh-72px)]">
    <div className="mx-auto max-w-[1100px] px-5 pt-7 sm:px-8 lg:px-12"><Link href="/" data-testid="link-back-hackathons" className="inline-flex items-center gap-2 text-sm font-semibold text-[#648091] hover:text-[#087fba]"><ArrowLeft className="h-4 w-4" />All hackathons</Link></div>
    <div className="mx-auto max-w-[1100px] px-5 pb-12 pt-9 sm:px-8 lg:px-12"><div className="rounded-3xl bg-[#087fba] p-6 text-white shadow-[0_14px_34px_rgba(8,127,186,.18)] sm:p-10"><div className="flex flex-col justify-between gap-8 md:flex-row md:items-end"><div className="max-w-2xl"><span className="font-mono-app text-[11px] font-bold uppercase tracking-[.16em] text-[#a8e3f7]">HACKATHON #{hackathon.number}</span><h1 className="mt-4 text-3xl font-bold tracking-[-.04em] sm:text-5xl">{hackathon.name}</h1><p className="mt-4 max-w-xl text-sm leading-7 text-[#d5f1fa]">{hackathon.description}</p></div><div className="grid shrink-0 grid-cols-2 gap-x-8 gap-y-4 text-sm text-[#d5f1fa]"><span className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-[#9fdef1]" />{hackathon.date}</span><span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[#9fdef1]" />{hackathon.location}</span><span className="flex items-center gap-2"><Users className="h-4 w-4 text-[#9fdef1]" />Team size: {formatTeamSize(hackathon)}</span><span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#9fdef1]" />Open event</span></div></div></div>
       <div className="mt-8 grid gap-5 lg:grid-cols-[1.15fr_.85fr]"><div className="rounded-2xl border border-[#dbe8ef] bg-white p-6 shadow-[var(--shadow-soft)]"><div className="mb-5 flex items-center justify-between"><h2 className="text-base font-bold text-[#244255]">What teams are solving</h2><span className="rounded-full bg-[#edf7fb] px-2.5 py-1 text-[10px] font-bold text-[#087fba]">TEAMCONNECT READY</span></div><p className="text-sm leading-7 text-[#648091]">Teams are working on practical ideas with a clear path to testing them in the real world. Join an existing direction or bring the missing skill to one.</p><div className="mt-6 flex flex-wrap gap-2">{hackathon.requiredSkills.map((skill) => <span key={skill} className="rounded-full border border-[#dbe8ef] bg-[#f8fbfd] px-3 py-1.5 text-xs font-medium text-[#527083]">{skill}</span>)}</div></div><div className="rounded-2xl border border-[#dbe8ef] bg-[#f0f9fc] p-6"><p className="mb-3 font-mono-app text-[10px] font-bold uppercase tracking-[.15em] text-[#087fba]">How do you want to participate?</p><div className="space-y-3"><button type="button" onClick={() => setCreateOpen(true)} className="card-lift w-full rounded-xl border border-[#cfe5ee] bg-white p-4 text-left"><p className="text-xs font-bold uppercase tracking-[.08em] text-[#087fba]">Create a team</p><p className="mt-1 text-sm text-[#648091]">Start a team and invite students whose skills complement yours.</p></button><Link href="/find-team" className="card-lift block rounded-xl border border-[#cfe5ee] bg-white p-4"><p className="text-xs font-bold uppercase tracking-[.08em] text-[#087fba]">Find a team</p><p className="mt-1 text-sm text-[#648091]">Join an existing team that needs your skills.</p></Link></div></div></div>
      <div className="mt-9"><div className="mb-4 flex items-center justify-between"><h2 className="text-base font-bold text-[#244255]">Teams in this event</h2><span className="text-xs text-[#85a0ae]">{eventTeams.length} featured</span></div>{eventTeams.length ? <div className="grid gap-4 sm:grid-cols-2">{eventTeams.map((team) => <Link href={`/teams/${team.id}`} key={team.id} data-testid={`card-team-${team.id}`} className="card-lift rounded-2xl border border-[#dbe8ef] bg-white p-5"><div className="flex items-start justify-between"><div><h3 className="font-bold text-[#244255]">{team.name}</h3><p className="mt-1 text-xs text-[#7895a4]">{team.members.length} members · needs {getMissingSkills(team.requiredSkills, team.members).length} skills</p></div><ChevronRight className="h-4 w-4 text-[#8aa8b7]" /></div><p className="mt-4 line-clamp-2 text-sm leading-6 text-[#648091]">{team.goal}</p></Link>)}</div> : <EmptyState icon={<Users className="h-5 w-5" />} title="Teams are forming now" body="Check back soon to see teams looking for a complementary teammate." />}</div>
    </div>
   </div>{createOpen && <CreateTeamModal hackathon={hackathon} onClose={() => setCreateOpen(false)} />}</Shell>;
}

function EmptyState({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return <div className="rounded-2xl border border-dashed border-[#cfe0e8] bg-white/70 p-8 text-center"><div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf7fb] text-[#087fba]">{icon}</div><h3 className="text-sm font-bold text-[#31576e]">{title}</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#7895a4]">{body}</p></div>;
}

function TeamDashboardPage() {
  const { id } = useParams<{ id: string }>();
  const { students } = useStudentData();
  const team = teams.find((item) => item.id === id) ?? teams[0];
  const hackathon = hackathons.find((item) => item.id === team.hackathonId) ?? hackathons[0];
  const [memberCount, setMemberCount] = useState(team.members.length);
  const teamMembers = useMemo(() => team.members.map((member) => students.find((student) => student.id === member.id) ? { ...students.find((student) => student.id === member.id)!, contribution: member.contribution } : member), [team, students]);
  const missing = getMissingSkills(team.requiredSkills, teamMembers);
  const capacityPercent = Math.min(100, Math.round((memberCount / hackathon.maxTeamSize) * 100));
  const remaining = hackathon.maxTeamSize - memberCount;
  const capacityMessage = memberCount >= hackathon.maxTeamSize ? 'Team is full' : memberCount < hackathon.minTeamSize ? `${hackathon.minTeamSize - memberCount} more member required` : `Team can participate — ${remaining} ${remaining === 1 ? 'spot' : 'spots'} remaining`;
  return <Shell><div className="min-h-[calc(100dvh-72px)] bg-[#f7fbfd]"><div className="mx-auto max-w-[1100px] px-5 pb-16 pt-8 sm:px-8 lg:px-12">
    <Link href={`/hackathons/${hackathon.id}`} data-testid="link-back-event" className="inline-flex items-center gap-2 text-sm font-semibold text-[#648091] hover:text-[#087fba]"><ArrowLeft className="h-4 w-4" />{hackathon.name}</Link>
     <div className="mt-8 rounded-2xl border border-[#dbe8ef] bg-white p-5 shadow-[var(--shadow-soft)] sm:p-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><p className="text-[10px] font-bold uppercase tracking-[.12em] text-[#8aa4b1]">Team capacity</p><p className="mt-1 text-xl font-bold text-[#244255]">{memberCount} / {hackathon.maxTeamSize} members</p><p className={`mt-1 text-sm font-semibold ${memberCount >= hackathon.minTeamSize ? 'text-[#2e7a61]' : 'text-[#a6651d]'}`}>{capacityMessage}</p></div><div className="w-full max-w-xs"><div className="h-2 overflow-hidden rounded-full bg-[#e6f0f4]"><div className="capacity-fill h-full rounded-full bg-[#087fba]" style={{ width: `${capacityPercent}%` }} /></div><div className="mt-2 flex justify-between text-[10px] font-semibold text-[#7895a4]"><span>{hackathon.minTeamSize} minimum</span><span>{remaining} spots remaining</span></div></div></div></div>
      <div className="mt-8 grid gap-5 lg:grid-cols-[1.25fr_.75fr]"><section className="rounded-2xl border border-[#dbe8ef] bg-white p-5 shadow-[var(--shadow-soft)] sm:p-6"><div className="mb-5 flex items-center justify-between"><div><h2 className="text-base font-bold text-[#244255]">Team members</h2><p className="mt-1 text-xs text-[#7895a4]">{memberCount} of {hackathon.maxTeamSize} members</p></div><span className="rounded-full bg-[#fff2dc] px-2.5 py-1 text-[10px] font-bold text-[#98631f]">{memberCount >= hackathon.maxTeamSize ? 'FULL' : 'FORMING'}</span></div><div className="space-y-1">{teamMembers.slice(0, memberCount).map((member) => <div key={member.id} data-testid={`row-member-${member.id}`} className="flex items-center gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-[#f5fafc]"><Avatar person={member} /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-x-2 gap-y-0.5"><p className="text-sm font-bold text-[#31576e]">{member.name}</p><span className="text-[10px] text-[#93aab5]">{member.role}</span></div><p className="mt-0.5 text-xs text-[#7895a4]">{member.contribution}</p></div><span className="hidden rounded-full bg-[#edf7fb] px-2 py-1 text-[10px] font-semibold text-[#4e8298] sm:block">{member.skills[0]}</span></div>)}</div><div className="mt-4 grid grid-cols-2 gap-2"><button type="button" disabled={memberCount >= hackathon.maxTeamSize} onClick={() => setMemberCount((count) => Math.min(hackathon.maxTeamSize, count + 1))} className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#bcd8e3] py-3 text-sm font-semibold text-[#087fba] transition hover:border-[#087fba] disabled:cursor-not-allowed disabled:opacity-40"><Plus className="h-4 w-4" />Add teammate</button><button type="button" disabled={memberCount <= 0} onClick={() => setMemberCount((count) => Math.max(0, count - 1))} className="rounded-xl border border-[#dbe8ef] py-3 text-sm font-semibold text-[#648091] transition hover:border-[#087fba] disabled:opacity-40">Remove</button></div></section>
       <section className="rounded-2xl border border-[#b7e1ef] bg-[#eaf8fc] p-5 sm:p-6"><div className="flex items-start justify-between"><div><div className="flex items-center gap-2 text-[#087fba]"><Sparkles className="h-4 w-4" /><h2 className="text-base font-bold">Team skill gap</h2></div><p className="mt-2 text-sm leading-6 text-[#628394]">These skills are not currently represented in your team.</p></div><span className="font-mono-app text-2xl font-bold text-[#087fba]">{missing.length.toString().padStart(2, '0')}</span></div><div className="mt-6 space-y-2">{missing.map((skill) => <div key={skill} className="fade-up flex items-center gap-3 rounded-xl border border-[#c9e8f1] bg-white/75 px-3 py-3"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ffcd7a] text-[#815512]"><BriefcaseBusiness className="h-3.5 w-3.5" /></span><span className="text-sm font-semibold text-[#31576e]">{skill}</span></div>)}</div>{missing.length ? <Link href="/matches" data-testid="link-see-matches" className="mt-5 flex items-center justify-between rounded-xl bg-[#087fba] px-4 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#066d9f]"><span>Complete Your Team</span><ArrowRight className="h-4 w-4" /></Link> : <div className="mt-5 rounded-xl bg-white/75 p-3 text-xs font-semibold text-[#2e7a61]">Your team’s core skills are covered.</div>}</section></div>
    <section className="mt-5 rounded-2xl border border-[#dbe8ef] bg-white p-5 shadow-[var(--shadow-soft)] sm:p-6"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 className="text-base font-bold text-[#244255]">Build brief</h2><p className="mt-1 text-xs text-[#7895a4]">Shared context helps the right people find you.</p></div><span className="flex items-center gap-1.5 text-xs font-semibold text-[#7895a4]"><Clock3 className="h-3.5 w-3.5" />Sprint starts in 12 days</span></div><div className="mt-5 grid gap-4 sm:grid-cols-3"><div className="rounded-xl bg-[#f6fafc] p-4"><p className="text-[10px] font-bold uppercase tracking-[.1em] text-[#8aa4b1]">Focus</p><p className="mt-2 text-sm font-semibold text-[#31576e]">Everyday access</p></div><div className="rounded-xl bg-[#f6fafc] p-4"><p className="text-[10px] font-bold uppercase tracking-[.1em] text-[#8aa4b1]">Looking for</p><p className="mt-2 text-sm font-semibold text-[#31576e]">{missing.join(' · ')}</p></div><div className="rounded-xl bg-[#f6fafc] p-4"><p className="text-[10px] font-bold uppercase tracking-[.1em] text-[#8aa4b1]">Interests</p><p className="mt-2 text-sm font-semibold text-[#31576e]">{team.interests.join(' · ')}</p></div></div></section>
  </div></div></Shell>;
}

function ProfileModal({ candidate, onClose, onConnect, sent }: { candidate: Candidate; onClose: () => void; onConnect: () => void; sent: boolean }) {
  return <div role="dialog" aria-modal="true" aria-labelledby="profile-modal-title" className="fixed inset-0 z-50 flex items-end justify-center bg-[#17394b]/35 p-0 backdrop-blur-[2px] sm:items-center sm:p-5"><div className="fade-up w-full max-w-lg rounded-t-3xl border border-[#dbe8ef] bg-white p-6 shadow-2xl sm:rounded-3xl sm:p-8"><div className="flex justify-end"><button type="button" data-testid="button-close-profile" aria-label="Close profile" onClick={onClose} className="rounded-lg p-1 text-[#7895a4] hover:bg-[#edf7fb] hover:text-[#31576e]"><X className="h-5 w-5" /></button></div><div className="flex items-start gap-4"><Avatar person={candidate} size="lg" /><div><span className="rounded-full bg-[#eaf7fb] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.08em] text-[#087fba]">Student profile</span><h2 id="profile-modal-title" className="mt-3 text-2xl font-bold tracking-[-.035em] text-[#18354b]">{candidate.name}</h2><p className="mt-1 text-sm text-[#648091]">{candidate.role} · {candidate.year}</p></div></div><p className="mt-7 text-sm leading-7 text-[#527083]">{candidate.bio}</p><div className="mt-6"><p className="mb-2 text-[10px] font-bold uppercase tracking-[.12em] text-[#8aa4b1]">Skills</p><div className="flex flex-wrap gap-2">{candidate.skills.map((skill) => <span key={skill} className="rounded-full border border-[#cfe5ee] bg-[#f8fbfd] px-3 py-1.5 text-xs font-semibold text-[#527083]">{skill}</span>)}</div></div><div className="mt-6 flex flex-wrap gap-4 border-t border-[#edf2f5] pt-5 text-xs font-semibold text-[#648091]"><span className="flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5 text-[#087fba]" />{candidate.availability}</span><span className="flex items-center gap-1.5"><Compass className="h-3.5 w-3.5 text-[#087fba]" />{candidate.interests.join(' · ')}</span></div><button type="button" data-testid={`button-modal-connect-${candidate.id}`} disabled={sent} onClick={onConnect} className={`mt-7 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-colors ${sent ? 'cursor-not-allowed bg-[#e4f1f4] text-[#5f8a88]' : 'bg-[#087fba] text-white hover:bg-[#066d9f]'}`}>{sent ? <><Check className="h-4 w-4" />Request sent</> : <><Send className="h-4 w-4" />Connect with {candidate.name.split(' ')[0]}</>}</button></div></div>;
}

function AnimatedScore({ score }: { score: number }) {
  const [visibleScore, setVisibleScore] = useState(0);
  useEffect(() => {
    let frame = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - started) / 850);
      setVisibleScore(Math.round(score * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [score]);
  return <span className="font-mono-app text-3xl font-bold text-[#087fba]">{visibleScore}%</span>;
}

function MatchesPage({ sentRequests, setSentRequests }: { sentRequests: string[]; setSentRequests: (value: string[]) => void }) {
  const { students, currentUserId } = useStudentData();
  const team = teams[0];
  const teamMembers = useMemo(() => team.members.map((member) => students.find((student) => student.id === member.id) ? { ...students.find((student) => student.id === member.id)!, contribution: member.contribution } : member), [team, students]);
  const missing = useMemo(() => getMissingSkills(team.requiredSkills, teamMembers), [team, teamMembers]);
  const [profile, setProfile] = useState<Candidate | null>(null);
  const [query, setQuery] = useState('');
   const [availableOnly, setAvailableOnly] = useState(false);
  const [connectedName, setConnectedName] = useState<string | null>(null);
   const ranked = useMemo(() => students
     .filter((candidate) => candidate.id !== currentUserId && !teamMembers.some((member) => member.id === candidate.id))
     .filter((candidate) => candidate.teamStatus === 'Looking for a team' && candidate.availability)
     .map((candidate) => ({ candidate, match: calculateMatch(missing, candidate, { roles: teamMembers.map((member) => member.role), interests: team.interests }) }))
     .sort((a, b) => b.match.score - a.match.score), [missing, team, teamMembers, students, currentUserId]);
   const shown = ranked.filter(({ candidate }) => `${candidate.name} ${candidate.role} ${candidate.skills.join(' ')}`.toLowerCase().includes(query.toLowerCase()) && (!availableOnly || candidate.availability));
  const connect = (candidate: Candidate) => {
    if (sentRequests.includes(candidate.id)) return;
    setSentRequests([...sentRequests, candidate.id]);
    setConnectedName(candidate.name);
    setProfile(null);
  };
  return <Shell><div className="min-h-[calc(100dvh-72px)]"><div className="mx-auto max-w-[1100px] px-5 pb-16 pt-8 sm:px-8 lg:px-12">
    <Link href="/teams/innovators" data-testid="link-back-team" className="inline-flex items-center gap-2 text-sm font-semibold text-[#648091] hover:text-[#087fba]"><ArrowLeft className="h-4 w-4" />Innovators team</Link>
      <div className="mt-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end"><div className="fade-up"><p className="mb-3 flex items-center gap-2 font-mono-app text-[10px] font-bold uppercase tracking-[.16em] text-[#087fba]"><Sparkles className="h-3.5 w-3.5" />TEAMCONNECT / RECOMMENDATIONS</p><h1 className="text-3xl font-bold tracking-[-.04em] text-[#18354b] sm:text-[42px] sm:leading-[1.08]">Recommended Teammates</h1><p className="mt-4 max-w-2xl text-[15px] leading-7 text-[#6a8797]">Students whose skills and roles complement your team's current needs.</p></div><div className="flex items-center gap-2 rounded-xl border border-[#cfe5ee] bg-white px-3 py-2.5 shadow-sm"><div className="flex -space-x-2">{teamMembers.map((member) => <div key={member.id} className="rounded-full border-2 border-white"><Avatar person={member} size="sm" /></div>)}</div><span className="ml-1 text-xs font-semibold text-[#648091]">Innovators · {teamMembers.length} members</span></div></div>
     <div className="mt-9 rounded-2xl border border-[#b8e1ee] bg-[#eaf8fc] p-5 sm:p-6"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"><div><div className="flex items-center gap-2 text-sm font-bold text-[#31576e]"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ffca73] text-[#815512]"><BriefcaseBusiness className="h-3.5 w-3.5" /></span>Your team needs</div><div className="mt-3 flex flex-wrap gap-2">{missing.map((skill) => <span key={skill} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#087fba] shadow-sm">{skill}</span>)}</div></div><div className="max-w-xs text-left text-xs leading-5 text-[#648091] sm:text-right"><p className="font-bold text-[#31576e]">How we rank</p><p className="mt-1">Skill fit 60% · role complement 20% · availability 10% · interests 10%</p></div></div></div>
     <div className="mt-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 className="text-base font-bold text-[#244255]">Top recommendations</h2><p className="mt-1 text-xs text-[#7895a4]">{shown.length} students fit your search</p></div><div className="flex gap-2"><label className="relative flex-1 sm:w-56"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8aa4b1]" /><input data-testid="input-search-matches" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search students" className="w-full rounded-xl border border-[#dbe8ef] bg-white py-2.5 pl-9 pr-3 text-sm text-[#31576e] placeholder:text-[#9aafb9] focus:border-[#72c2dd] focus:outline-none" /></label><button type="button" data-testid="button-filter-matches" aria-pressed={availableOnly} onClick={() => setAvailableOnly((active) => !active)} className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${availableOnly ? 'border-[#8bcbe4] bg-[#eaf7fb] text-[#087fba]' : 'border-[#dbe8ef] bg-white text-[#527083] hover:border-[#9acdde] hover:text-[#087fba]'}`}><SlidersHorizontal className="h-4 w-4" /><span className="hidden sm:inline">{availableOnly ? 'Available only' : 'Filter'}</span></button></div></div>
     {connectedName && <div role="status" data-testid="status-connection-sent" className="toast-in mt-5 flex items-center gap-3 rounded-xl border border-[#b9e3d2] bg-[#effaf4] px-4 py-3 text-sm font-semibold text-[#267358]"><CheckCircle2 className="h-4 w-4 shrink-0" /><span>Connection request sent to {connectedName}. They’ll see your team context next.</span><button type="button" data-testid="button-dismiss-success" onClick={() => setConnectedName(null)} className="ml-auto rounded p-1 hover:bg-[#dff2e8]"><X className="h-4 w-4" /></button></div>}
     <section aria-label="Smart match results" className="mt-5 space-y-4">{shown.length ? shown.map(({ candidate, match }, index) => <article key={candidate.id} data-testid={`card-match-${candidate.id}`} className={`card-lift fade-up fade-up-delay-${Math.min(index + 1, 3)} rounded-2xl border bg-white p-5 sm:p-6 ${index === 0 ? 'border-[#9bd5e8] shadow-[0_12px_30px_rgba(8,127,186,.1)]' : 'border-[#dbe8ef]'}`}><div className="flex flex-col gap-5 sm:flex-row sm:items-start"><div className="flex min-w-0 flex-1 items-start gap-3.5"><Avatar person={candidate} /><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="text-base font-bold text-[#244255]">{candidate.name}</h3>{index === 0 && <span className="rounded-full bg-[#fff0d5] px-2 py-0.5 text-[10px] font-bold text-[#8c5c17]">BEST FIT</span>}</div><p className="mt-1 text-xs text-[#7895a4]">{candidate.role} · {candidate.year}</p><div className="mt-3 flex flex-wrap gap-1.5">{candidate.skills.slice(0, 4).map((skill) => <span key={skill} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${match.matchedSkills.includes(skill) ? 'bg-[#e7f6fc] text-[#087fba]' : 'bg-[#f4f8fa] text-[#688493]'}`}>{skill}</span>)}</div></div></div><div className="flex items-center gap-4 sm:block sm:min-w-[76px] sm:text-right"><div><AnimatedScore score={match.score} /><p className="text-[10px] font-bold uppercase tracking-[.12em] text-[#8aa4b1]">compatibility</p></div><div className="mt-2 hidden items-center justify-end gap-1 text-[11px] font-semibold text-[#668392] sm:flex"><Clock3 className="h-3 w-3" />{candidate.availability}</div></div></div><div className="mt-5 grid gap-3 border-t border-[#edf2f5] pt-4 md:grid-cols-[1fr_auto] md:items-center"><div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#5d7b8b]">{match.reasons.map((reason) => <span key={reason} className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-[#50a982]" />{reason}</span>)}</div><div className="flex gap-2"><button type="button" data-testid={`button-profile-${candidate.id}`} onClick={() => setProfile(candidate)} className="flex-1 rounded-lg border border-[#cfe0e8] px-3 py-2 text-xs font-bold text-[#527083] transition-colors hover:border-[#087fba] hover:text-[#087fba] md:flex-none">View profile</button><button type="button" data-testid={`button-connect-${candidate.id}`} disabled={sentRequests.includes(candidate.id)} onClick={() => connect(candidate)} className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors md:flex-none ${sentRequests.includes(candidate.id) ? 'cursor-not-allowed bg-[#e4f1f4] text-[#5f8a88]' : 'bg-[#087fba] text-white hover:bg-[#066d9f]'}`}>{sentRequests.includes(candidate.id) ? <><Check className="h-3.5 w-3.5" />Request sent</> : <><Send className="h-3.5 w-3.5" />Connect</>}</button></div></div></article>) : <EmptyState icon={<Search className="h-5 w-5" />} title="No candidates found" body="Try a different name, role, or skill. We’ll keep the match logic focused on complementary skills." />}</section>
    <div className="mt-10 flex items-start gap-3 rounded-xl border border-[#e3edf1] bg-white/70 p-4 text-xs leading-5 text-[#7895a4]"><Info className="mt-0.5 h-4 w-4 shrink-0 text-[#78a9ba]" /><p><span className="font-bold text-[#527083]">A note on privacy:</span> this prototype shows lightweight student profiles only. Firebase, auth, and Skill Passport integrations are <span className="font-bold text-[#527083]">FUTURE SCOPE</span>.</p></div>
     </div>{profile && <ProfileModal candidate={profile} onClose={() => setProfile(null)} onConnect={() => connect(profile)} sent={sentRequests.includes(profile.id)} />}</div></Shell>;
}

function FindTeamPage() {
  const { students, currentUserId } = useStudentData();
  const student = students.find((item) => item.id === currentUserId) ?? students[0];
  const [requested, setRequested] = useState<string[]>([]);
  const teamsWithMatches = teams.map((team) => {
    const missing = getMissingSkills(team.requiredSkills, team.members);
    const match = calculateMatch(missing, student, { roles: team.members.map((member) => member.role), interests: team.interests });
    return { team, missing, match };
  }).sort((a, b) => b.match.score - a.match.score);
  return <Shell><div className="min-h-[calc(100dvh-72px)]"><div className="mx-auto max-w-[1100px] px-5 pb-16 pt-10 sm:px-8 lg:px-12">
    <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#648091] hover:text-[#087fba]"><ArrowLeft className="h-4 w-4" />Hackathons</Link>
    <div className="mt-8 fade-up"><p className="font-mono-app text-[10px] font-bold uppercase tracking-[.16em] text-[#087fba]">FIND A TEAM</p><h1 className="mt-3 text-3xl font-bold tracking-[-.04em] text-[#18354b] sm:text-[42px]">Find a Team</h1><p className="mt-4 max-w-2xl text-[15px] leading-7 text-[#6a8797]">Discover teams that are looking for your skills.</p></div>
    <section className="mt-8 rounded-2xl border border-[#dbe8ef] bg-white p-5 shadow-[var(--shadow-soft)] sm:p-6"><p className="text-[10px] font-bold uppercase tracking-[.12em] text-[#8aa4b1]">Your profile</p><div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center"><Avatar person={student} size="lg" /><div><h2 className="text-xl font-bold text-[#244255]">{student.name}</h2><p className="mt-1 text-sm text-[#648091]">{student.role} · {student.year}</p><div className="mt-3 flex flex-wrap gap-2">{student.skills.slice(0, 4).map((skill) => <span key={skill} className="rounded-full bg-[#eaf7fb] px-2.5 py-1 text-xs font-semibold text-[#087fba]">{skill}</span>)}</div></div><div className="sm:ml-auto"><span className="rounded-full bg-[#e8f7ef] px-3 py-1.5 text-xs font-bold text-[#2e7a61]">Looking for a team</span></div></div></section>
    <div className="mt-9"><h2 className="text-base font-bold text-[#244255]">Teams that need your skills</h2><p className="mt-1 text-sm text-[#7895a4]">Ranked by how well your profile complements each team's current needs.</p><div className="mt-4 space-y-4">{teamsWithMatches.map(({ team, missing, match }, index) => <article key={team.id} className={`card-lift fade-up fade-up-delay-${Math.min(index + 1, 3)} rounded-2xl border border-[#dbe8ef] bg-white p-5 sm:p-6`}><div className="flex flex-col gap-4 sm:flex-row sm:items-start"><div className="flex-1"><div className="flex items-center gap-2"><h3 className="text-lg font-bold text-[#244255]">{team.name}</h3><span className="rounded-full bg-[#eaf7fb] px-2 py-1 text-[10px] font-bold text-[#087fba]">{team.members.length} / {hackathons.find((hackathon) => hackathon.id === team.hackathonId)?.maxTeamSize} members</span></div><p className="mt-2 text-sm text-[#648091]">Needs: <span className="font-semibold text-[#31576e]">{missing.join(' · ') || 'No additional skills right now'}</span></p><div className="mt-3 flex flex-wrap gap-2">{student.skills.filter((skill) => missing.some((need) => need.toLowerCase() === skill.toLowerCase() || (need.toLowerCase().includes('frontend') && skill.toLowerCase().includes('react')))).map((skill) => <span key={skill} className="rounded-full bg-[#e7f6fc] px-2.5 py-1 text-xs font-bold text-[#087fba]">Covers {skill}</span>)}</div></div><div className="flex items-center gap-4 sm:block sm:min-w-[100px] sm:text-right"><span className="font-mono-app text-3xl font-bold text-[#087fba]">{match.score}%</span><p className="text-[10px] font-bold uppercase tracking-[.12em] text-[#8aa4b1]">your match</p></div></div><div className="mt-5 flex flex-col gap-2 border-t border-[#edf2f5] pt-4 sm:flex-row sm:justify-end"><Link href={`/teams/${team.id}`} className="rounded-lg border border-[#cfe0e8] px-4 py-2 text-center text-xs font-bold text-[#527083] hover:border-[#087fba] hover:text-[#087fba]">View team</Link><button type="button" disabled={requested.includes(team.id)} onClick={() => setRequested((items) => [...items, team.id])} className="rounded-lg bg-[#087fba] px-4 py-2 text-xs font-bold text-white hover:bg-[#066d9f] disabled:cursor-not-allowed disabled:bg-[#e4f1f4] disabled:text-[#5f8a88]">{requested.includes(team.id) ? 'Request sent' : 'Request to join'}</button></div></article>)}</div></div>
  </div></div></Shell>;
}

function ProfilePage() {
  const { students, currentUserId, updateStudent } = useStudentData();
  const base = students.find((item) => item.id === currentUserId) ?? students[0];
  const [role, setRole] = useState(base.role);
  const [department, setDepartment] = useState(base.department);
  const [availability, setAvailability] = useState(base.availability);
  const [teamStatus, setTeamStatus] = useState(base.teamStatus);
  const [skills, setSkills] = useState(base.skills);
  const [newSkill, setNewSkill] = useState('');
  const [saved, setSaved] = useState(false);
  const save = (event: React.FormEvent) => { event.preventDefault(); updateStudent({ ...base, role, department, availability, teamStatus, skills: [...skills] }); setSaved(true); window.setTimeout(() => setSaved(false), 2200); };
  return <Shell><div className="min-h-[calc(100dvh-72px)]"><div className="mx-auto max-w-[760px] px-5 pb-16 pt-10 sm:px-8 lg:px-12"><Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#648091] hover:text-[#087fba]"><ArrowLeft className="h-4 w-4" />Hackathons</Link><div className="mt-8"><p className="font-mono-app text-[10px] font-bold uppercase tracking-[.16em] text-[#087fba]">STUDENT PROFILE</p><h1 className="mt-3 text-3xl font-bold tracking-[-.04em] text-[#18354b]">Your profile</h1><p className="mt-3 text-sm leading-6 text-[#6a8797]">Keep your skills and availability current so teams can make better decisions.</p></div><form onSubmit={save} className="mt-8 space-y-5"><div className="rounded-2xl border border-[#dbe8ef] bg-white p-6 shadow-[var(--shadow-soft)]"><div className="flex items-center gap-4"><Avatar person={base} size="lg" /><div><h2 className="text-lg font-bold text-[#244255]">{base.name}</h2><p className="text-sm text-[#648091]">{base.year}</p></div></div><label className="mt-6 block text-sm font-semibold text-[#31576e]">Department<input value={department} onChange={(event) => setDepartment(event.target.value)} className="mt-2 w-full rounded-xl border border-[#dbe8ef] px-3 py-3 text-sm outline-none focus:border-[#72c2dd]" /></label><label className="mt-5 block text-sm font-semibold text-[#31576e]">Role<select value={role} onChange={(event) => setRole(event.target.value)} className="mt-2 w-full rounded-xl border border-[#dbe8ef] bg-white px-3 py-3 text-sm text-[#31576e] outline-none focus:border-[#72c2dd]"><option>Frontend Developer</option><option>UI/UX Designer</option><option>Backend Developer</option><option>AI/ML Developer</option></select></label><div className="mt-5"><p className="text-sm font-semibold text-[#31576e]">Skills</p><div className="mt-2 flex flex-wrap gap-2">{skills.map((skill) => <span key={skill} className="inline-flex items-center gap-1 rounded-full bg-[#eaf7fb] px-3 py-1.5 text-xs font-bold text-[#087fba]">{skill}<button type="button" aria-label={`Remove ${skill}`} onClick={() => setSkills((items) => items.filter((item) => item !== skill))} className="rounded-full hover:bg-white/70"><X className="h-3 w-3" /></button></span>)}</div><div className="mt-3 flex gap-2"><input value={newSkill} onChange={(event) => setNewSkill(event.target.value)} placeholder="Add a skill" className="min-w-0 flex-1 rounded-xl border border-[#dbe8ef] px-3 py-2.5 text-sm outline-none focus:border-[#72c2dd]" /><button type="button" onClick={() => { if (newSkill.trim() && !skills.includes(newSkill.trim())) { setSkills((items) => [...items, newSkill.trim()]); setNewSkill(''); } }} className="rounded-xl border border-[#cfe5ee] px-3 py-2.5 text-sm font-bold text-[#087fba] hover:bg-[#eaf7fb]">Add</button></div></div><label className="mt-5 block text-sm font-semibold text-[#31576e]">Team status<select value={teamStatus} onChange={(event) => setTeamStatus(event.target.value)} className="mt-2 w-full rounded-xl border border-[#dbe8ef] bg-white px-3 py-3 text-sm text-[#31576e] outline-none focus:border-[#72c2dd]">{teamStatuses.map((status) => <option key={status}>{status}</option>)}</select></label><label className="mt-5 block text-sm font-semibold text-[#31576e]">Availability<select value={availability} onChange={(event) => setAvailability(event.target.value)} className="mt-2 w-full rounded-xl border border-[#dbe8ef] bg-white px-3 py-3 text-sm text-[#31576e] outline-none focus:border-[#72c2dd]">{availabilityOptions.map((option) => <option key={option}>{option}</option>)}</select></label><button type="submit" className="mt-6 w-full rounded-xl bg-[#087fba] px-4 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#066d9f]">Save profile</button></div></form>{saved && <div role="status" className="toast-in fixed bottom-6 right-6 flex items-center gap-2 rounded-xl border border-[#b9e3d2] bg-[#effaf4] px-4 py-3 text-sm font-bold text-[#267358] shadow-lg"><CheckCircle2 className="h-4 w-4" />Profile updated.</div>}</div></div></Shell>;
}

function CandidatePage() {
  const { studentId } = useParams<{ studentId: string }>();
  const { students } = useStudentData();
  const candidate = students.find((student) => student.id === studentId);
  if (!candidate) return <Shell><div className="mx-auto max-w-[760px] p-12"><EmptyState icon={<Search className="h-5 w-5" />} title="Student not found" body="This profile is no longer available." /></div></Shell>;
  return <Shell><div className="mx-auto max-w-[760px] px-5 pb-16 pt-10 sm:px-8 lg:px-12"><Link href="/matches" className="inline-flex items-center gap-2 text-sm font-semibold text-[#648091] hover:text-[#087fba]"><ArrowLeft className="h-4 w-4" />Recommended Teammates</Link><div className="mt-8 rounded-2xl border border-[#dbe8ef] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8"><div className="flex items-start gap-4"><Avatar person={candidate} size="lg" /><div><p className="text-[10px] font-bold uppercase tracking-[.12em] text-[#087fba]">Student profile</p><h1 className="mt-2 text-3xl font-bold text-[#18354b]">{candidate.name}</h1><p className="mt-1 text-sm text-[#648091]">{candidate.year} · {candidate.department}</p></div></div><p className="mt-7 text-sm leading-7 text-[#527083]">{candidate.bio}</p><div className="mt-6 grid gap-4 sm:grid-cols-2"><div><p className="text-[10px] font-bold uppercase tracking-[.12em] text-[#8aa4b1]">Role</p><p className="mt-2 font-semibold text-[#31576e]">{candidate.role}</p></div><div><p className="text-[10px] font-bold uppercase tracking-[.12em] text-[#8aa4b1]">Team status</p><p className="mt-2 font-semibold text-[#31576e]">{candidate.teamStatus}</p></div><div><p className="text-[10px] font-bold uppercase tracking-[.12em] text-[#8aa4b1]">Availability</p><p className="mt-2 font-semibold text-[#31576e]">{candidate.availability}</p></div><div><p className="text-[10px] font-bold uppercase tracking-[.12em] text-[#8aa4b1]">Hackathon interests</p><p className="mt-2 font-semibold text-[#31576e]">{candidate.interests.join(' · ')}</p></div></div><div className="mt-6"><p className="text-[10px] font-bold uppercase tracking-[.12em] text-[#8aa4b1]">Skills</p><div className="mt-2 flex flex-wrap gap-2">{candidate.skills.map((skill) => <span key={skill} className="rounded-full bg-[#eaf7fb] px-3 py-1.5 text-xs font-bold text-[#087fba]">{skill}</span>)}</div></div></div></div></Shell>;
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function Router({ sentRequests, setSentRequests }: { sentRequests: string[]; setSentRequests: (value: string[]) => void }) {
  return <RoutedErrorBoundary><Switch><Route path="/" component={HackathonsPage} /><Route path="/hackathons/:id" component={HackathonDetailsPage} /><Route path="/teams/:id" component={TeamDashboardPage} /><Route path="/students/:studentId" component={CandidatePage} /><Route path="/matches"><MatchesPage sentRequests={sentRequests} setSentRequests={setSentRequests} /></Route><Route path="/find-team" component={FindTeamPage} /><Route path="/profile" component={ProfilePage} /><Route component={NotFound} /></Switch></RoutedErrorBoundary>;
}

function App() {
  const [sentRequests, setSentRequests] = useState<string[]>([]);
  const [studentRecords, setStudentRecords] = useState<Candidate[]>(() => students.map((student) => ({ ...student, skills: [...student.skills], interests: [...student.interests] })));
  const updateStudent = (student: Candidate) => setStudentRecords((records) => records.map((record) => record.id === student.id ? { ...student, skills: [...student.skills], interests: [...student.interests] } : record));
  return <QueryClientProvider client={queryClient}><TooltipProvider><StudentContext.Provider value={{ students: studentRecords, currentUserId, updateStudent }}><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><Router sentRequests={sentRequests} setSentRequests={setSentRequests} /></WouterRouter></StudentContext.Provider><Toaster /></TooltipProvider></QueryClientProvider>;
}

export default App;