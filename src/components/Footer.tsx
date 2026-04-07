export default function Footer() {
  return (
    <footer className="w-full px-6 md:px-12 py-16 flex flex-col items-center gap-8 bg-surface-container-lowest border-t border-surface-container-highest/15 relative">
      <div className="text-lg font-bold text-[#F8F8F8] font-headline">
        SILVER SPHERE
      </div>
      <div className="flex gap-8">
        <a
          className="font-mono text-[10px] uppercase tracking-widest text-outline hover:text-primary-container transition-opacity"
          href="#"
        >
          Systems
        </a>
        <a
          className="font-mono text-[10px] uppercase tracking-widest text-outline hover:text-primary-container transition-opacity"
          href="#"
        >
          Protocols
        </a>
        <a
          className="font-mono text-[10px] uppercase tracking-widest text-outline hover:text-primary-container transition-opacity"
          href="#"
        >
          Privacy
        </a>
        <a
          className="font-mono text-[10px] uppercase tracking-widest text-outline hover:text-primary-container transition-opacity"
          href="#"
        >
          Terms
        </a>
      </div>
      <div className="text-center">
        <p className="font-mono text-[10px] uppercase tracking-widest text-outline opacity-50">
          &copy;{new Date().getFullYear()} SILVER SPHERE TECH [DATA_REF_001]
        </p>
      </div>
      {/* Ambient Glow Decor */}
      <div className="w-64 h-1 bg-primary-container/20 blur-xl absolute bottom-0 left-1/2 -translate-x-1/2" />
    </footer>
  );
}
