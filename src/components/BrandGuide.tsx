"use client";

const colors = [
  // Surfaces
  { name: "Surface", token: "--color-surface", hex: "#131313", label: "Page background" },
  { name: "Surface Container", token: "--color-surface-container", hex: "#201f1f", label: "Cards, panels" },
  { name: "Surface Container High", token: "--color-surface-container-high", hex: "#2a2a2a", label: "Elevated cards" },
  { name: "Surface Bright", token: "--color-surface-bright", hex: "#3a3939", label: "Borders, dividers" },
  // Primary
  { name: "Primary", token: "--color-primary", hex: "#dbfcff", label: "Primary text" },
  { name: "Primary Container", token: "--color-primary-container", hex: "#00f0ff", label: "Active accents, links" },
  { name: "On Primary", token: "--color-on-primary", hex: "#00363a", label: "Text on primary" },
  // Secondary
  { name: "Secondary", token: "--color-secondary", hex: "#7cd6c5", label: "Secondary accents" },
  { name: "Secondary Container", token: "--color-secondary-container", hex: "#007668", label: "Secondary fills" },
  // Neutral
  { name: "On Surface", token: "--color-on-surface", hex: "#e5e2e1", label: "Body text" },
  { name: "Outline", token: "--color-outline", hex: "#849495", label: "Muted text, borders" },
  { name: "Outline Variant", token: "--color-outline-variant", hex: "#3b494b", label: "Subtle borders" },
  // Error
  { name: "Error", token: "--color-error", hex: "#ffb4ab", label: "Error states" },
];

const gradients = [
  {
    name: "Metal Text",
    css: "linear-gradient(180deg, #e8e8e8 0%, #959595 100%)",
    usage: "Hero headline, system label — simple two-stop silver. Applied via .metal-text with drop-shadow filter.",
  },
  {
    name: "Button Fill",
    css: "linear-gradient(to bottom, #F8F8F8, #849495)",
    usage: "CTA buttons, consultation — matches the chrome palette",
  },
];

const typography = [
  {
    role: "Display / Headline",
    font: "Space Grotesk",
    variable: "--font-headline",
    weights: "700–900",
    usage: "Hero h1, navbar logo, section headers, buttons",
    sample: "INTELLIGENT AUTOMATION",
    className: "font-headline font-black text-3xl tracking-tighter uppercase",
  },
  {
    role: "Body",
    font: "Inter",
    variable: "--font-body / --font-sans",
    weights: "300–500",
    usage: "Paragraphs, descriptions, UI labels",
    sample: "Custom AI systems built around your operations.",
    className: "font-sans font-light text-base",
  },
  {
    role: "Mono",
    font: "CommitMono",
    variable: "--font-mono",
    weights: "400",
    usage: "System labels, config values, code",
    sample: "INTELLIGENT AUTOMATION SYSTEMS",
    className: "font-mono text-xs tracking-widest uppercase",
  },
];

const effects = [
  {
    name: "Metal Text",
    class: ".metal-text",
    description: "5-stop gradient clipped to text. Simulates brushed metal with overhead highlight and dark base. Applied to hero h1 and system label.",
  },
  {
    name: "Geodesic Dot Sphere",
    class: "<DotGrid />",
    description: "Canvas 2D. Icosahedron-subdivided sphere rendered as filled triangle panels with empty edge gaps. Depth-based opacity/size, cursor warp, cursor flashlight, assembly animation (press M).",
  },
  {
    name: "Background Dot Grid",
    class: "<DotGrid />",
    description: "Same canvas pass as sphere. Dots fade out inside sphere bounding area. Cursor pulls nearby dots toward it. Fades toward bottom of viewport.",
  },
  {
    name: "HUD Brackets",
    class: ".hud-bracket-{tl,tr,bl,br}",
    description: "Corner accent lines in primary-container cyan. Used for framing UI elements in a technical/industrial style.",
  },
  {
    name: "Light Overlay",
    class: "bg-light.webp",
    description: "Atmospheric light burst image that fades in on Consultation button hover via LightContext. Masked to fade from bottom.",
  },
];

const principles = [
  {
    title: "Dark by default",
    body: "Pure black (#000) for hero, #131313 for the rest of the site. Contrast is achieved through brightness and gradients, not color blocks.",
  },
  {
    title: "Metal over neon",
    body: "Cyan (#00f0ff) is used sparingly — active nav links, HUD brackets, selection. The dominant palette is silver/gray gradients that read as premium metal.",
  },
  {
    title: "Depth through motion",
    body: "The sphere's 3D presence comes from depth-shading (back dots near-invisible, front dots full brightness) and perspective projection — not shadows or glows alone.",
  },
  {
    title: "Sparse > dense",
    body: "Empty space between triangle panels is intentional. The dot grid fades at the bottom. Restraint in density makes active areas feel more significant.",
  },
  {
    title: "Technical but not loud",
    body: "Uppercase tracking, mono labels, and HUD brackets suggest precision. But type is set at light weight and the copy is plain English — intelligence expressed, not performed.",
  },
];

export default function BrandGuide() {
  return (
    <div className="min-h-screen bg-black text-[#e5e2e1] font-sans">
      <div className="max-w-5xl mx-auto px-8 py-20">

        {/* Header */}
        <div className="mb-20 border-b border-white/10 pb-12">
          <p className="font-mono text-[10px] tracking-widest text-[#849495] uppercase mb-4">Silver Sphere</p>
          <h1 className="font-headline font-black text-6xl tracking-tighter uppercase metal-text mb-4">
            Brand Guidelines
          </h1>
          <p className="text-[#606060] text-sm max-w-lg">
            Visual language for a premium AI automation agency. Built on restraint, depth, and industrial precision.
          </p>
        </div>

        {/* Principles */}
        <section className="mb-20">
          <h2 className="font-mono text-[10px] tracking-widest text-[#444] uppercase mb-8">Design Principles</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/5">
            {principles.map((p) => (
              <div key={p.title} className="bg-black p-6">
                <div className="font-headline font-bold text-sm uppercase tracking-wide text-[#c8c8c8] mb-2">{p.title}</div>
                <p className="text-[#555] text-sm leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Colors */}
        <section className="mb-20">
          <h2 className="font-mono text-[10px] tracking-widest text-[#444] uppercase mb-8">Color System</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {colors.map((c) => (
              <div key={c.token}>
                <div
                  className="h-16 w-full mb-2 border border-white/5"
                  style={{ backgroundColor: c.hex }}
                />
                <div className="text-[#888] text-[11px] font-medium">{c.name}</div>
                <div className="font-mono text-[10px] text-[#444]">{c.hex}</div>
                <div className="text-[#333] text-[10px] mt-0.5">{c.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Gradients */}
        <section className="mb-20">
          <h2 className="font-mono text-[10px] tracking-widest text-[#444] uppercase mb-8">Gradients</h2>
          <div className="flex flex-col gap-4">
            {gradients.map((g) => (
              <div key={g.name} className="flex gap-6 items-center">
                <div
                  className="h-12 w-48 shrink-0 border border-white/5"
                  style={{ background: g.css }}
                />
                <div>
                  <div className="text-[#888] text-sm font-medium mb-1">{g.name}</div>
                  <div className="text-[#444] text-[11px]">{g.usage}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Typography */}
        <section className="mb-20">
          <h2 className="font-mono text-[10px] tracking-widest text-[#444] uppercase mb-8">Typography</h2>
          <div className="flex flex-col gap-8">
            {typography.map((t) => (
              <div key={t.role} className="border-t border-white/5 pt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <div className="text-[#888] text-xs font-medium mb-1">{t.role}</div>
                  <div className="font-mono text-[10px] text-[#444]">{t.font}</div>
                  <div className="font-mono text-[10px] text-[#333]">Weight {t.weights}</div>
                  <div className="text-[#333] text-[10px] mt-2">{t.usage}</div>
                </div>
                <div className="md:col-span-2 flex items-center">
                  <span className={`${t.className} text-[#c8c8c8]`}>{t.sample}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Effects */}
        <section className="mb-20">
          <h2 className="font-mono text-[10px] tracking-widest text-[#444] uppercase mb-8">Effects & Components</h2>
          <div className="flex flex-col gap-px bg-white/5">
            {effects.map((e) => (
              <div key={e.name} className="bg-black p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <div className="text-[#888] text-sm font-medium mb-1">{e.name}</div>
                  <div className="font-mono text-[10px] text-[#444]">{e.class}</div>
                </div>
                <div className="md:col-span-2">
                  <p className="text-[#555] text-sm leading-relaxed">{e.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Spacing / misc note */}
        <section>
          <h2 className="font-mono text-[10px] tracking-widest text-[#444] uppercase mb-8">Usage Notes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[#444] text-sm">
            <div>
              <div className="text-[#666] font-medium mb-1">Buttons</div>
              <p>Primary: white pill, black text, rounded-full. Secondary: text link with → arrow. No outlined buttons with full border on dark bg — too heavy.</p>
            </div>
            <div>
              <div className="text-[#666] font-medium mb-1">Navigation</div>
              <p>Uppercase, tracked out (tracking-[0.2em]), Space Grotesk. Active state: cyan underline. Inactive: outline gray, hover to near-white.</p>
            </div>
            <div>
              <div className="text-[#666] font-medium mb-1">System Labels</div>
              <p>CommitMono, 10px, widest tracking, uppercase, metal-text gradient. Preceded by a short horizontal rule in matching gray (#787878).</p>
            </div>
            <div>
              <div className="text-[#666] font-medium mb-1">Backgrounds</div>
              <p>Hero: pure black. Rest of site: #131313 (surface token). Never use white or light backgrounds — the brand lives in the dark.</p>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
