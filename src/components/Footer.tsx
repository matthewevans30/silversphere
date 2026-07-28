export default function Footer() {
  return (
    <footer className="w-full px-6 md:px-12 py-16 flex flex-col items-center gap-8 bg-black relative">
      <div className="text-lg font-bold text-[#F8F8F8] font-headline">
        SILVER SPHERE
      </div>
      <div className="flex flex-wrap justify-center gap-6 md:gap-8">
        <a
          className="font-mono text-[11px] uppercase tracking-widest text-outline hover:text-[#F8F8F8] transition-colors"
          href="/#what-we-do"
        >
          What We Do
        </a>
        <a
          className="font-mono text-[11px] uppercase tracking-widest text-outline hover:text-[#F8F8F8] transition-colors"
          href="/work"
        >
          Work
        </a>
        <a
          className="font-mono text-[11px] uppercase tracking-widest text-outline hover:text-[#F8F8F8] transition-colors"
          href="/about"
        >
          About
        </a>
        <a
          className="font-mono text-[11px] uppercase tracking-widest text-outline hover:text-[#F8F8F8] transition-colors"
          href="/events"
        >
          Events
        </a>
        <a
          className="font-mono text-[11px] uppercase tracking-widest text-outline hover:text-[#F8F8F8] transition-colors"
          href="/contact"
        >
          Contact
        </a>
      </div>
      <div className="text-center">
        <p className="font-mono text-[11px] uppercase tracking-widest text-outline opacity-50">
          &copy;{new Date().getFullYear()} SILVER SPHERE TECH
        </p>
      </div>
      {/* Ambient Glow Decor */}
      <div className="w-64 h-1 bg-primary-container/20 blur-xl absolute bottom-0 left-1/2 -translate-x-1/2" />
    </footer>
  );
}
