export default function TechStack() {
  return (
    <section className="border-t border-outline-variant/10 pt-16">
      <div className="flex flex-col md:flex-row justify-between items-start gap-12">
        <div className="max-w-md">
          <h2 className="font-headline text-2xl font-bold text-primary uppercase mb-4 tracking-wide">
            The Framework of Frictionless Operations
          </h2>
          <p className="text-outline text-sm">
            We don&apos;t just build scripts; we build cognitive architecture.
            Every deployment is hardened with enterprise-grade security and
            audited for ethical compliance.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-12 gap-y-8">
          <div>
            <span className="font-mono text-[10px] text-primary-container block mb-2 uppercase tracking-widest">
              // Engine
            </span>
            <p className="font-headline font-bold text-on-surface uppercase">
              Sphere Core Alpha
            </p>
          </div>
          <div>
            <span className="font-mono text-[10px] text-primary-container block mb-2 uppercase tracking-widest">
              // Model
            </span>
            <p className="font-headline font-bold text-on-surface uppercase">
              Quantum-v8
            </p>
          </div>
          <div>
            <span className="font-mono text-[10px] text-primary-container block mb-2 uppercase tracking-widest">
              // Latency
            </span>
            <p className="font-headline font-bold text-on-surface uppercase">
              &lt; 14ms
            </p>
          </div>
          <div>
            <span className="font-mono text-[10px] text-primary-container block mb-2 uppercase tracking-widest">
              // Security
            </span>
            <p className="font-headline font-bold text-on-surface uppercase">
              E2EE Protocol
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
