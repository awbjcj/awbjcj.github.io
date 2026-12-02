"use client";

import { useEffect, useRef, useState } from "react";
import { CommandMenu } from "./enhancements";
import { PreferenceControls, useContent } from "./preferences";
import { ArrowUpIcon } from "./primitives";
import { TechnicalIcon } from "./technical-icon";

export function SiteHeader() {
  const { profile, siteConfig } = useContent();
  const { accessibility, navigation } = siteConfig;
  const bar = useRef<HTMLElement>(null);
  const [active, setActive] = useState("");

  useEffect(() => {
    const header = bar.current;
    if (!header) return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section[id]"));
    let frame = 0;
    function update() {
      frame = 0;
      const edge = (header?.offsetHeight ?? 0) + 36;
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const current = atBottom ? sections.at(-1) : sections.filter(section => section.getBoundingClientRect().top <= edge).at(-1);
      setActive(current?.id === "featured" ? "#work" : current ? "#" + current.id : "");
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(() => {
      document.documentElement.style.setProperty("--header-height", header.offsetHeight + "px");
      schedule();
    });
    observer.observe(header);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.documentElement.style.removeProperty("--header-height");
    };
  }, []);

  return <>
    <a className="skip-link" href="#main-content">{accessibility.skipToContent}</a>
    <header className="site-header" ref={bar}>
      <div className="header-inner">
        <a className="brand" href="#top" aria-label={profile.name + ", " + accessibility.backToTop}>
          <span className="brand-mark" aria-hidden="true">{profile.initials}</span>
          <span>{profile.name}</span>
        </a>
        <nav aria-label={accessibility.primaryNavigation}>
          {navigation.map(item => <a href={item.href} key={item.href} aria-current={active === item.href ? "location" : undefined}>{item.label}</a>)}
        </nav>
        <div className="header-actions"><CommandMenu /><PreferenceControls /></div>
      </div>
    </header>
  </>;
}

export function Masthead() {
  const { profile, contact, siteConfig, casebook } = useContent();
  const { hero } = siteConfig;
  return <div className="masthead">
      <div className="masthead-inner">
        <div className="masthead-copy">
          <p className="masthead-meta"><strong>{profile.title}</strong><span><TechnicalIcon name="pin" />{profile.location}</span></p>
          <h1>{hero.titleLead}<span>{hero.titleEmphasis}</span></h1>
          <p className="masthead-summary">{casebook.introduction}</p>
          <div className="masthead-actions">
            <a className="button button-primary" href={contact.resumeFile} download aria-label={siteConfig.sections.resume.downloadLabel}><TechnicalIcon name="file" />{casebook.labels.resume} (PDF)</a>
            <a className="button button-outline" href="#contact">{casebook.labels.contact}<TechnicalIcon name="mail" /></a>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- the locally hosted architectural drawing is decorative */}
        <img className="campus-art" src="/images/campus.png" alt="" width={2170} height={725} decoding="async" />
      </div>
    </div>;
}

export function SiteFooter() {
  const { profile, siteConfig } = useContent();
  return <footer className="site-footer"><div className="wrap footer-inner">
    <p>© {new Date().getFullYear()} {profile.name}</p><p>{siteConfig.footer.note}</p>
    <a href="#top">{siteConfig.footer.backToTopLabel}<ArrowUpIcon /></a>
  </div></footer>;
}
