/**
 * Slim header and footer for /portfolio. The shared Navbar and Footer are the
 * Silver Sphere agency's (What We Do, Contact Us), which reads wrong on a
 * personal page aimed at hiring managers.
 */

export const CONTACT = {
  email: "matthew@silversphere.tech",
  linkedin: "https://www.linkedin.com/in/matthewevansxr/",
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
    <header className="fixed top-0 inset-x-0 z-50 h-16 bg-[#0a0a0a]/85 backdrop-blur border-b border-white/[0.06]">
      <div className="h-full max-w-7xl mx-auto px-5 md:px-12 flex items-center justify-between gap-4">
        <a
          href="#top"
          className="font-headline font-bold tracking-tight text-[#F8F8F8] text-base md:text-lg whitespace-nowrap"
        >
          Matthew Evans
        </a>
        <nav aria-label="Contact" className="flex items-center gap-4 md:gap-7">
          {CONTACT_LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              {...external(l.href)}
              className="font-mono text-[11px] uppercase tracking-widest text-outline hover:text-[#F8F8F8] transition-colors"
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>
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
          className={`inline-flex items-center min-h-11 px-5 rounded-full text-sm font-medium border transition-colors ${
            i === 0
              ? "bg-secondary border-secondary text-[#00363a] hover:bg-[#b7ece2]"
              : "border-[#007668]/60 text-[#cfe6e2] hover:border-secondary hover:text-white"
          }`}
        >
          {i === 0 ? CONTACT.email : l.label}
        </a>
      ))}
    </div>
  );
}

export function PortfolioFooter() {
  return (
    <footer className="w-full px-6 md:px-12 py-16 bg-black border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto flex flex-col items-center gap-6 text-center">
        <p className="font-headline font-bold tracking-tight text-2xl md:text-3xl text-[#F8F8F8]">
          Hiring?{" "}
          <a
            href={`mailto:${CONTACT.email}`}
            className="text-secondary hover:text-[#b7ece2] transition-colors"
          >
            Email me
          </a>
        </p>
        <nav aria-label="Contact" className="flex flex-wrap justify-center gap-6 md:gap-8">
          {CONTACT_LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              {...external(l.href)}
              className="font-mono text-[11px] uppercase tracking-widest text-outline hover:text-[#F8F8F8] transition-colors"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <p className="font-mono text-[11px] uppercase tracking-widest text-outline opacity-50">
          &copy;{new Date().getFullYear()} Matthew Evans
        </p>
      </div>
    </footer>
  );
}
