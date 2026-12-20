import type { EducationItem } from '../data/types';

interface EducationSectionProps {
  education: EducationItem[];
}

export function EducationSection({ education }: EducationSectionProps) {
  return (
    <section aria-label="Education">
      <h2 className="section-heading">Education</h2>
      {education.map((edu) => (
        <div key={edu.institution} className="edu-item">
          <div className="entry-header">
            <h3 className="entry-org">{edu.institution}</h3>
            <span className="entry-meta">{edu.period}</span>
          </div>
          <p className="edu-degree">{edu.degree}</p>
          {edu.highlights.map((line, idx) => (
            <p key={idx} className="edu-highlight">
              {line}
            </p>
          ))}
        </div>
      ))}
    </section>
  );
}
