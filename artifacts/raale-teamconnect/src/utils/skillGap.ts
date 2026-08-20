export type SkillProfile = {
  skills: string[];
};

export function normalizeSkill(skill: string) {
  return skill.trim().toLowerCase().replace(/[^\w\s+#.-]/g, '').replace(/\s+/g, ' ');
}

export function getMissingSkills(requiredSkills: string[], teamMembers: SkillProfile[]) {
  const covered = new Set(teamMembers.flatMap((member) => member.skills.map(normalizeSkill)));
  const seen = new Set<string>();
  return requiredSkills.filter((skill) => {
    const normalized = normalizeSkill(skill);
    if (covered.has(normalized) || seen.has(normalized)) return false;
    seen.add(normalized);
    return true;
  });
}