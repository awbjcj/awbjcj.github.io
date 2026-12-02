"use client";

import { useContent } from "./preferences";
import { ExternalLink, SectionHeading } from "./primitives";
import { featuredProjectIds } from "../../content/casebook.config";

export function ProjectsSection() {
  const { projects, siteConfig, locale, casebook } = useContent();
  const { projects: section } = siteConfig.sections;

  return (
    <section className="section work-section" id="work">
      <div className="wrap">
        <SectionHeading
          label={section.label}
          title={section.title}
          description={section.description}
          count={`${projects.length} ${section.countNoun}`}
        />
        <div className="project-grid">
          {projects.map((project) => (
            <article className="project-card" id={`project-${project.id}`} key={project.id}>
              <div className="project-head">
                <h3>{project.name}</h3>
                <p className="project-kind">{project.kind}</p>
                <p className="project-signal">{project.signal}</p>
              </div>
              <div className="project-content">
                <p>{project.description}</p>
                <ul className="tags" aria-label={`${project.name} ${siteConfig.accessibility.technologies}`}>
                  {project.skills.map((skill) => <li key={skill}>{skill}</li>)}
                </ul>
                <div className="project-links">
                  {featuredProjectIds.some(id => id === project.id) && (
                    <ExternalLink href={`/project-architectures.html#${project.id}-${locale}`}>
                      {casebook.labels.architecture}
                    </ExternalLink>
                  )}
                  {project.live ? (
                    <ExternalLink className="project-link project-link-live" href={project.live.href}>
                      {project.live.label}
                    </ExternalLink>
                  ) : null}
                  {project.repo ? (
                    <ExternalLink className="project-link" href={project.repo.href} destination="source">
                      {project.repo.label}
                    </ExternalLink>
                  ) : null}
                  {!project.live && !project.repo ? (
                    <span className="project-private">{section.privateNote}</span>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
