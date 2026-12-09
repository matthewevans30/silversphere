/**
 * Slim header and footer for /portfolio. The shared Navbar and Footer are the
 * Silver Sphere agency's (What We Do, Contact Us), which reads wrong on a
 * personal page aimed at hiring managers.
 */

export const CONTACT = {
  email: "matthew@silversphere.tech",
  linkedin: "https://www.linkedin.com/in/matthew-evans-dev/",
  github: "https://github.com/matthewevans30",
  // Add `resume: "/matthew-evans-resume.pdf"` once the PDF exists.
};

export const CONTACT_LINKS = [
  { label: "Email", href: `mailto:${CONTACT.email}` },
  { label: "LinkedIn", href: CONTACT.linkedin },
  { label: "GitHub", href: CONTACT.github },
];

const external = (href: string) =>
  href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {};

export function PortfolioHeader() {
  return (
    <header className="pf-header fixed top-0 inset-x-0 z-50 h-16 px-6 md:px-12 backdrop-blur">
      {/* Same padding and width as the page sections, so the name lines up with the headline. */}
      <div className="h-full max-w-7xl mx-auto flex items-center justify-between gap-4">
        <a
          href="#top"
          className="pf-head text-base md:text-lg whitespace-nowrap"
        >
          Matthew Evans
        </a>
        <nav aria-label="Contact" className="flex items-center gap-4 md:gap-7">
          {CONTACT_LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              {...external(l.href)}
              className="pf-navlink"
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>
      <span aria-hidden className="pf-progress" />
    </header>
  );
}

/** Email as the primary button, profiles as outlined ones. Sits in the hero. */
export function ContactStrip() {
  return (
    <div className="flex flex-wrap gap-3">
      {CONTACT_LINKS.map((l, i) => (
        <a
          key={l.label}
          href={l.href}
          {...external(l.href)}
          className={`pf-magnet inline-flex items-center min-h-11 px-5 text-sm font-medium ${
            i === 0 ? "pf-btn" : "pf-pill"
          }`}
        >
          {i === 0 ? CONTACT.email : l.label}
          {i === 0 && <span aria-hidden className="pf-beam" />}
        </a>
      ))}
    </div>
  );
}

export function PortfolioFooter() {
  return (
    <footer className="pf-footer relative w-full px-6 md:px-12 py-16">
      <div className="max-w-7xl mx-auto flex flex-col items-center gap-6 text-center">
        <p className="pf-cta pf-head text-2xl md:text-3xl">
          Hiring?{" "}
          <a
            href={`mailto:${CONTACT.email}`}
            className="pf-accent-link"
          >
            Email me
          </a>
          <span aria-hidden className="pf-beam" />
        </p>
        <nav aria-label="Contact" className="flex flex-wrap justify-center gap-6 md:gap-8">
          {CONTACT_LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              {...external(l.href)}
              className="pf-navlink"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <p className="pf-caption opacity-70">
          &copy;{new Date().getFullYear()} Matthew Evans
        </p>
      </div>
    </footer>
  );
}
