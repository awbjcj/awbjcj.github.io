"use client";

import { useContent } from "./preferences";
import { ExternalLinkHint, Field, SectionHeading, ArrowIcon } from "./primitives";

export function ResumeSection() {
  const { contact, profile, resume, siteConfig } = useContent();
  const { resume: section } = siteConfig.sections;

  return (
    <section className="section resume-section" id="resume">
      <div className="wrap">
        <SectionHeading {...section} />
        <div className="resume-layout">
          <div className="resume-aside">
            <a className="button button-primary resume-download" href={contact.resumeFile} download>
              {section.downloadLabel}
            </a>
            <dl className="resume-facts">
              <div><dt>{section.locationLabel}</dt><dd>{profile.location}</dd></div>
              <div><dt>{section.focusLabel}</dt><dd>{profile.title}</dd></div>
              <div><dt>{section.statusLabel}</dt><dd>{profile.availability}</dd></div>
            </dl>
            <nav className="resume-index" aria-label={section.label}>
              <a href="#resume-experience">{section.experienceLabel}</a>
              <a href="#resume-education">{section.educationLabel}</a>
              <a href="#resume-publications">{section.publicationsLabel}</a>
            </nav>
          </div>

          <div className="resume-main">
            <h3 className="resume-group-label" id="resume-experience">{section.experienceLabel}</h3>
            <ol className="resume-timeline">
              {resume.roles.map((role, index) => (
                <li className="resume-entry" key={index}>
                  <div className="resume-period"><Field value={role.period} /></div>
                  <div className="resume-detail">
                    <Field as="h4" value={role.role} />
                    <p className="resume-org">
                      <Field value={role.company} /> <span aria-hidden="true">·</span> <Field value={role.location} />
                    </p>
                    <ul>
                      {role.highlights.map((highlight, highlightIndex) => (
                        <li key={highlightIndex}><Field value={highlight} /></li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>

            <h3 className="resume-group-label" id="resume-education">{section.educationLabel}</h3>
            <ol className="resume-timeline">
              {resume.education.map((entry, index) => (
                <li className="resume-entry" key={index}>
                  <div className="resume-period"><Field value={entry.period} /></div>
                  <div className="resume-detail">
                    <Field as="h4" value={entry.credential} />
                    <p className="resume-org"><Field value={entry.school} /></p>
                    <p className="resume-note"><Field value={entry.detail} /></p>
                  </div>
                </li>
              ))}
            </ol>

            <h3 className="resume-group-label" id="resume-publications">{section.publicationsLabel}</h3>
            <ol className="resume-timeline">
              {resume.publications.map((publication, index) => (
                <li className="resume-entry" key={index}>
                  <div className="resume-period"><Field value={publication.year} /></div>
                  <div className="resume-detail">
                    <h4>
                      <a className="resume-publication-link" href={publication.href} target="_blank" rel="noreferrer">
                        <Field value={publication.title} /> <ArrowIcon />
                        <ExternalLinkHint destination="publication" />
                      </a>
                    </h4>
                    {publication.originalTitle ? <p className="resume-note resume-original-title" lang="en">{publication.originalTitle}</p> : null}
                    <p className="resume-org" lang="en"><Field value={publication.authors} /></p>
                    <p className="resume-note" lang="en"><Field value={publication.venue} /></p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
