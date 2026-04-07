export default function BentoGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-24">
      {/* Large Feature: Neural Synthesis */}
      <div className="md:col-span-8 bg-surface-container-lowest p-8 rounded-xl relative overflow-hidden min-h-[400px] flex flex-col justify-end group">
        <div className="absolute top-0 right-0 p-8">
          <svg
            className="w-9 h-9 text-primary-container"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z"
            />
          </svg>
        </div>

        {/* HUD Decor */}
        <div className="absolute top-4 left-4 w-4 h-4 hud-bracket-tl opacity-40" />
        <div className="absolute bottom-4 right-4 w-4 h-4 hud-bracket-br opacity-40" />

        {/* Background image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt="Abstract neural network"
          className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-screen group-hover:scale-105 transition-transform duration-700"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuChqDwhJannKjHbhDMQH0C5ACmAJNHafMbMYI_aix0AbIRXWbDJ2v76vFwOKkICIgPxtacwsFxzpsyzKAOWYMidhQHlU3CCCJBu1Awh3sxAYdZ8XDuvUqfNXy1J4hUNEu5MZ_ClsqzEcc50axzcaGS8WEntO6rWpCxrQoj1l4hfaOg2x1sZwbeK1BFeOQP1bD9UfRSjLXqHj941OCpdWpB3_gtI4uIJUR8SZOtT3dBmMgIhbCtIm6n-UxFvFcBgPdcKke9wuVB3d0M"
        />

        <div className="relative z-10">
          <h3 className="font-headline text-3xl font-bold uppercase tracking-tight text-primary mb-4">
            Neural Synthesis
          </h3>
          <p className="text-outline max-w-md">
            Our core AI engine deciphers complex market signals and automates
            decision-making workflows at machine speed.
          </p>
          <div className="mt-8 flex gap-4">
            <div className="px-3 py-1 border border-outline-variant/30 font-mono text-[9px] text-primary-container uppercase tracking-widest">
              Protocol-01
            </div>
            <div className="px-3 py-1 border border-outline-variant/30 font-mono text-[9px] text-primary-container uppercase tracking-widest">
              Latency-Low
            </div>
          </div>
        </div>
      </div>

      {/* Side Card: Real-time Data */}
      <div className="md:col-span-4 bg-surface-container p-8 rounded-xl border border-outline-variant/10 flex flex-col justify-between">
        <div>
          <svg
            className="w-6 h-6 text-primary mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125"
            />
          </svg>
          <h3 className="font-headline text-xl font-bold uppercase tracking-tight text-on-surface mb-2">
            Immutable Data
          </h3>
          <p className="text-outline text-sm">
            Synchronizing operational datasets with zero integrity loss across
            decentralized clusters.
          </p>
        </div>
        <div className="mt-12">
          <div className="h-[2px] w-full bg-outline-variant/20 relative">
            <div className="absolute top-0 left-0 h-full w-[70%] bg-primary-container shadow-[0_0_8px_rgba(0,240,255,0.6)]" />
          </div>
          <div className="flex justify-between mt-2 font-mono text-[10px] text-outline uppercase">
            <span>Sync Status</span>
            <span className="text-primary-container">Active</span>
          </div>
        </div>
      </div>

      {/* Bottom Small Card: Speed */}
      <div className="md:col-span-4 bg-surface-container-low p-8 rounded-xl border border-outline-variant/10 relative">
        <svg
          className="w-6 h-6 text-primary mb-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
          />
        </svg>
        <h3 className="font-headline text-xl font-bold uppercase tracking-tight text-on-surface mb-2">
          Kinetic Speed
        </h3>
        <p className="text-outline text-sm">
          Execution cycles reduced from minutes to milliseconds through
          optimized LLM orchestration.
        </p>
        {/* Crosshair Decor */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
          <svg
            className="w-16 h-16"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={0.5}
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="2" x2="12" y2="22" />
            <line x1="2" y1="12" x2="22" y2="12" />
          </svg>
        </div>
      </div>

      {/* Bottom Wide Card: Automation Logic */}
      <div className="md:col-span-8 bg-surface-container-high p-8 rounded-xl flex flex-col md:flex-row gap-8 items-center">
        <div className="flex-1">
          <svg
            className="w-6 h-6 text-primary mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5"
            />
          </svg>
          <h3 className="font-headline text-xl font-bold uppercase tracking-tight text-on-surface mb-2">
            Autonomous Protocols
          </h3>
          <p className="text-outline text-sm">
            Self-healing automation workflows that identify operational
            bottlenecks and re-route logic paths in real-time.
          </p>
        </div>
        <div className="flex-none flex gap-2">
          <div className="w-12 h-24 bg-surface-container-lowest rounded-lg border border-outline-variant/10 flex items-end p-1">
            <div className="w-full bg-primary-container/20 h-[40%] rounded-sm" />
          </div>
          <div className="w-12 h-24 bg-surface-container-lowest rounded-lg border border-outline-variant/10 flex items-end p-1">
            <div className="w-full bg-primary-container/60 h-[80%] rounded-sm" />
          </div>
          <div className="w-12 h-24 bg-surface-container-lowest rounded-lg border border-outline-variant/10 flex items-end p-1">
            <div className="w-full bg-primary-container/40 h-[60%] rounded-sm" />
          </div>
        </div>
      </div>
    </div>
  );
}
