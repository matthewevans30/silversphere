export const brandColors = [
  {
    name: "Surface",
    token: "--color-surface",
    hex: "#131313",
    label: "Page background",
  },
  {
    name: "Surface Container",
    token: "--color-surface-container",
    hex: "#201f1f",
    label: "Cards, panels",
  },
  {
    name: "Surface Container High",
    token: "--color-surface-container-high",
    hex: "#2a2a2a",
    label: "Elevated cards",
  },
  {
    name: "Surface Bright",
    token: "--color-surface-bright",
    hex: "#3a3939",
    label: "Borders, dividers",
  },
  {
    name: "Primary",
    token: "--color-primary",
    hex: "#dbfcff",
    label: "Primary text",
  },
  {
    name: "Primary Container",
    token: "--color-primary-container",
    hex: "#00f0ff",
    label: "Active accents, links",
  },
  {
    name: "On Primary",
    token: "--color-on-primary",
    hex: "#00363a",
    label: "Text on primary",
  },
  {
    name: "Secondary",
    token: "--color-secondary",
    hex: "#7cd6c5",
    label: "Secondary accents",
  },
  {
    name: "Deep Teal",
    token: "--color-secondary-container",
    hex: "#1a6878",
    label: "Accent bars, bullets, selected states",
  },
  {
    name: "On Surface",
    token: "--color-on-surface",
    hex: "#e5e2e1",
    label: "Body text",
  },
  {
    name: "Outline",
    token: "--color-outline",
    hex: "#849495",
    label: "Muted text, borders",
  },
  {
    name: "Outline Variant",
    token: "--color-outline-variant",
    hex: "#3b494b",
    label: "Subtle borders",
  },
  {
    name: "Error",
    token: "--color-error",
    hex: "#ffb4ab",
    label: "Error states",
  },
] as const;

export const brandGradients = [
  {
    name: "Metal Text",
    css: "linear-gradient(180deg, #e8e8e8 0%, #959595 100%)",
    usage:
      "Hero headline, system label — simple two-stop silver. Applied via .metal-text with drop-shadow filter.",
  },
  {
    name: "Halftone — Warm / Cyan (default)",
    css: "linear-gradient(135deg, #e87040 0%, #8a5060 33%, #1a6878 66%, #00f0ff 100%)",
    usage:
      "Hero background halftone dot grid. 4-stop gradient at 135°: #e87040 (warm orange) → #8a5060 (mauve) → #1a6878 (teal) → #00f0ff (cyan). These are the brand accent colors — used only for glows, borders, and background gradients, never as text fill.",
  },
  {
    name: "Hero Text Veil",
    css: "radial-gradient(ellipse 55% 70% at 22% 50%, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.28) 55%, transparent 100%)",
    usage:
      "Dark radial overlay behind hero text to lift it off the halftone pattern. Centered on left 22% of viewport.",
  },
] as const;

export const brandTypography = [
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
] as const;

export const brandEffects = [
  {
    name: "Metal Text",
    class: ".metal-text",
    description:
      "Gradient clipped to text (180deg, #e8e8e8→#959595). Simulates brushed metal with overhead highlight and dark base. Applied to hero h1 and system label.",
  },
  {
    name: "Colored Halftone + Sphere",
    class: "<DotGridColor />",
    description:
      "Single canvas pass. Colored halftone dot grid with 4-stop gradient, rectangular Lp-norm falloff, and cursor morph (dots pull toward mouse). Geodesic sphere assembles on top right at 78% viewport width — depth-shaded gray dots, cursor warp. Fully configurable via on-page panel (Edit Dots).",
  },
  {
    name: "Page Load Animation Sequence",
    class: "Hero / DotGridColor",
    description:
      "Three-phase entrance: (1) halftone dots sweep left→right with easeOutExpo over ~1.8s, (2) hero text stagger-fades up once sweep completes (0.15s → 0.8s delays), (3) sphere assembles from scattered positions after text animations finish (~1.6s after text start).",
  },
  {
    name: "Nav Entrance",
    class: ".animate-fade-down",
    description:
      "Navbar drops in from above on page load. 0.6s cubic-bezier ease.",
  },
  {
    name: "HUD Brackets",
    class: ".hud-bracket-{tl,tr,bl,br}",
    description:
      "Corner accent lines in primary-container cyan. Used for framing UI elements in a technical/industrial style.",
  },
] as const;

export const brandPrinciples = [
  {
    title: "Dark by default",
    body: "Pure black (#000) for hero, #131313 for the rest of the site. Contrast is achieved through brightness and gradients, not color blocks.",
  },
  {
    title: "Metal over neon",
    body: "All text is silver (metal-text gradient), gray, or white. The halftone accent colors — orange (#e87040), mauve (#8a5060), teal (#1a6878), cyan (#00f0ff) — are strictly for background gradients, glows, border accents, and hover highlights. Never use accent colors as text fill, button backgrounds, or card fills.",
  },
  {
    title: "Depth through motion",
    body: "The hero entrance is a sequence, not a splash: halftone rushes in, then text, then the sphere assembles. Each layer earns its reveal. The sphere's depth comes from shading and perspective projection — not shadows or glows.",
  },
  {
    title: "Sparse > dense",
    body: "Empty space between triangle panels is intentional. The dot grid fades at the bottom. Restraint in density makes active areas feel more significant.",
  },
  {
    title: "Technical but not loud",
    body: "Uppercase tracking, mono labels, and HUD brackets suggest precision. But type is set at light weight and the copy is plain English — intelligence expressed, not performed.",
  },
] as const;

export const brandAssets = [
  {
    name: "Primary Logo",
    path: "/silversphereLogo.webp",
    usage: "Website navbar, email header, high-contrast dark surfaces",
  },
  {
    name: "App Icon / Favicon",
    path: "/android-chrome-192x192.png",
    usage: "Browser icons, email-safe logo fallback, social profile image",
  },
] as const;

export const brandVoice = [
  "Plain English before jargon.",
  "Practical proof before abstract possibility.",
  "Calm, technical confidence without hype.",
  "Human approval is part of the system, not an afterthought.",
] as const;
