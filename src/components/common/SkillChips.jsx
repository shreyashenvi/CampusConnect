export default function SkillChips({ skills = [], highlight = [] }) {
  const highlightSet = new Set(highlight.map((s) => s.toLowerCase()));
  return (
    <div>
      {skills.map((skill) => (
        <span
          key={skill}
          className="skill-chip"
          style={highlightSet.has(skill.toLowerCase()) ? { background: 'var(--color-sage)', color: '#fff' } : undefined}
        >
          {skill}
        </span>
      ))}
    </div>
  );
}
