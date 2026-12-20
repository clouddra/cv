import type { SkillGroup } from '../data/types';

interface SkillsSectionProps {
  skills: SkillGroup[];
}

export function SkillsSection({ skills }: SkillsSectionProps) {
  return (
    <section aria-label="Technical Skills">
      <h2 className="section-heading">Technical Skills</h2>
      <div className="skills-list">
        {skills.map((group) => (
          <p key={group.category} className="skills-row">
            <strong className="skills-category">{group.category}:</strong>{' '}
            {group.items.join(', ')}
          </p>
        ))}
      </div>
    </section>
  );
}
