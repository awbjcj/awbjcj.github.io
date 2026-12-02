"use client";

import { useContent } from "./preferences";
import { ArrowIcon, ExternalLinkHint, SectionHeading } from "./primitives";

export function LiveProductsSection() {
  const { liveProducts, siteConfig } = useContent();
  const { sections } = siteConfig;

  return (
    <section className="section live-section" id="live">
      <div className="wrap">
        <SectionHeading {...sections.live} />
        <div className="live-grid">
          {liveProducts.map((product, productIndex) => {
            const fieldIdPrefix = `trial-${productIndex + 1}`;

            return (
              <article className="live-card" key={product.name}>
                <h3>{product.name}</h3>
                <div className="live-head"><p className="live-tagline">{product.tagline}</p><span className="live-status">{sections.live.statusLabel}</span></div>
                <p className="live-copy">{product.description}</p>
                <ul className="live-facts">
                  {product.facts.map((fact) => <li key={fact}>{fact}</li>)}
                </ul>

                <a className="live-action" href={product.href} target="_blank" rel="noreferrer">
                  {product.actionLabel} <ArrowIcon /><ExternalLinkHint />
                </a>

                {product.trial ? <details className="trial-disclosure">
                  <summary>{product.trial.heading}</summary>
                  <form className="trial-form" action={product.trial.action} method="get" target="_blank" rel="noreferrer">
                    <p className="trial-note">{product.trial.note}</p>
                    <div className="trial-fields">
                      <label htmlFor={`${fieldIdPrefix}-name`}>
                        <span>{product.trial.nameField}</span>
                        <input id={`${fieldIdPrefix}-name`} name="name" type="text" autoComplete="name" required placeholder={product.trial.namePlaceholder} />
                      </label>
                      <label htmlFor={`${fieldIdPrefix}-email`}>
                        <span>{product.trial.emailField}</span>
                        <input id={`${fieldIdPrefix}-email`} name="email" type="email" autoComplete="email" required placeholder={product.trial.emailPlaceholder} />
                      </label>
                    </div>
                    <button className="button button-primary" type="submit">
                      {product.trial.submitLabel} <ArrowIcon /><ExternalLinkHint destination="registration" />
                    </button>
                  </form>
                </details> : null}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
