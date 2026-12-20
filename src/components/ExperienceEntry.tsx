import type { ExperienceItem } from '../data/types';

interface ExperienceEntryProps {
  item: ExperienceItem;
  showSectionHeading?: boolean;
}

export function ExperienceEntry({ item, showSectionHeading = false }: ExperienceEntryProps) {
  const isSingleRole = item.roles.length === 1;
  const headerPeriod = isSingleRole
    ? item.roles[0].period
    : `${item.roles[item.roles.length - 1].period.split('–')[0].trim()} – ${item.roles[0].period.split('–')[1]?.trim() ?? ''}`;

  return (
    <article className="exp-entry">
      {showSectionHeading && <h2 className="section-heading">Experience</h2>}

      <div className="entry-header">
        <h3 className="entry-org">
          {item.company}
          {item.team && <span className="entry-team"> — {item.team}</span>}
        </h3>
        <span className="entry-meta">
          {headerPeriod} · {item.location}
        </span>
      </div>

      <p className="entry-roles">
        {isSingleRole ? (
          item.roles[0].title
        ) : (
          <>
            {item.roles[0].title}{' '}
            <span className="entry-role-period">
              (promoted from {item.roles.slice(1).map((r) => r.title).join(', ')})
            </span>
          </>
        )}
      </p>

      <ul className="bullet-list">
        {item.bullets.map((bullet, idx) => (
          <li key={idx}>{bullet}</li>
        ))}
      </ul>

      {item.techStack.length > 0 && (
        <div className="entry-stack" aria-label="Tech stack">
          {item.techStack.map((tech) => (
            <span key={tech} className="tech-pill">
              {tech}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
