import { normalizeSkill } from './skillGap';

export type Candidate = {
  id: string;
  name: string;
  role: string;
  skills: string[];
  availability: string;
  teamStatus: string;
  department: string;
  interests: string[];
  bio: string;
  year: string;
  initials: string;
};

export type MatchTeam = {
  roles: string[];
  interests: string[];
};

export function calculateMatch(missingSkills: string[], candidate: Candidate, team: MatchTeam) {
  const candidateSkills = new Set(candidate.skills.map(normalizeSkill));
  const matched = missingSkills.filter((skill) => candidateSkills.has(normalizeSkill(skill)));
  const skillScore = missingSkills.length ? matched.length / missingSkills.length : 0;
  const candidateRole = candidate.role.toLowerCase();
  const roleFamily = ['designer', 'frontend', 'backend', 'data', 'ml', 'researcher'].find((family) => candidateRole.includes(family));
  const roleScore = roleFamily && !team.roles.some((existing) => existing.toLowerCase().includes(roleFamily)) ? .9 : .7;
  const availabilityScore = candidate.availability.toLowerCase().includes('available') || candidate.availability.toLowerCase().includes('weekends') ? .9 : candidate.availability.toLowerCase().includes('evenings') ? .82 : .65;
  const interestScore = candidate.interests.some((interest) => team.interests.some((teamInterest) => interest.toLowerCase() === teamInterest.toLowerCase())) ? .9 : .65;
  const score = Math.round((skillScore * 60 + roleScore * 20 + availabilityScore * 10 + interestScore * 10));
  const reasons = [
    matched.length ? `Brings ${matched.slice(0, 2).join(' and ')}` : 'Adds a useful adjacent skill set',
    `${candidate.role} complements your current mix`,
    candidate.availability === 'Weekends' ? 'Available across the full build sprint' : `Available ${candidate.availability.toLowerCase()}`,
  ];
  return { score, matchedSkills: matched, reasons };
}