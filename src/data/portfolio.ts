/**
 * Matthew Evans — personal portfolio (/portfolio).
 *
 * Copy comes from "Portfolio page text.md" (the old CyberSodaXR Webflow site)
 * and is used as written. Projects with no write-up yet have `description:
 * null`, which renders a visibly marked placeholder instead of invented copy.
 * Looping clips in /public/portfolio were converted from the original GIFs.
 */

export const CATEGORIES = [
  "Web and AI",
  "Unity",
  "8th Wall & A-Frame",
  "Meta Spark Studio",
] as const;
export type Category = (typeof CATEGORIES)[number];

/**
 * The project sections below Featured, in page order (the old CyberSodaXR
 * site's order). `shape` sets the card aspect to suit the source clips:
 * 8th Wall and Meta Spark were recorded on a phone (portrait), the Unity
 * GIFs are near-square, and the web projects are wide screenshots.
 */
export const SECTIONS: {
  category: Category;
  id: string;
  heading: string;
  shape: "wide" | "square" | "portrait";
}[] = [
  { category: "Web and AI", id: "web-and-ai", heading: "Web & AI", shape: "wide" },
  { category: "Unity", id: "unity", heading: "Unity Showcase", shape: "square" },
  { category: "8th Wall & A-Frame", id: "8th-wall", heading: "8th Wall & A-Frame", shape: "portrait" },
  { category: "Meta Spark Studio", id: "meta-spark", heading: "Meta Spark Studio", shape: "portrait" },
];

export type Media =
  /** Looping clip converted from a GIF; `poster` is its first frame. */
  | { kind: "video"; src: string; poster: string }
  | { kind: "image"; src: string; alt: string }
  /** No visual yet — renders a marked placeholder. */
  | { kind: "none" };

export type PortfolioProject = {
  slug: string;
  title: string;
  category: Category;
  media: Media;
  /** YouTube id; the detail view plays this instead of the loop. */
  youtube?: string;
  /** Paragraphs. `null` = no write-up yet (shows a placeholder). */
  description: string[] | null;
  tags?: string[];
  link?: { href: string; label: string };
  /** Position in the Featured section; omitted = grid only. */
  featured?: number;
};

const clip = (name: string): Media => ({
  kind: "video",
  src: `/portfolio/${name}.mp4`,
  poster: `/portfolio/${name}.jpg`,
});

export const portfolio: PortfolioProject[] = [
  // ── Web and AI ──────────────────────────────────────────────────────────
  {
    slug: "contemplay-q3",
    title: "Q3 Mobile App for Contemplay.AI",
    category: "Web and AI",
    featured: 1,
    media: {
      kind: "image",
      src: "/portfolio/contemplay-q3.jpg",
      alt: "The Q3 app by Contemplay.AI on a phone",
    },
    tags: ["React", "Next.js", "OpenAI API"],
    description: [
      "Contemplay's Q3 app is an interactive, web-based experience designed to enhance visual and critical thinking through daily art engagement. As the lead developer, I built the fully responsive app and two custom landing pages using React and Next.js, ensuring seamless performance across all devices. The app leverages the OpenAI API to provide AI-driven prompts that guide users through thoughtful reflection on art. This flagship project, now in its investment stage, represents the first in a series of AI-powered experiences focused on mindfulness and play.",
    ],
  },
  {
    slug: "medicare-voice-ai",
    title: "Medicare Voice-AI System",
    category: "Web and AI",
    featured: 2,
    // Recreation of the client dashboard with invented data; client not named.
    media: {
      kind: "image",
      src: "/portfolio/medicare-voice-ai.jpg",
      alt: "Voice-agent operations dashboard showing today's calls, urgent leads and upcoming appointments (sample data)",
    },
    tags: ["Vapi", "GoHighLevel", "Node.js", "Next.js", "PostgreSQL", "Google Cloud Run"],
    // Drafted from the project's codebase and docs; needs Matthew's review.
    description: [
      "An AI phone system for a licensed Medicare insurance broker. It turns a new lead into a pre-qualified, fully briefed enrollment call on the broker's calendar, without anyone on the team dialing first. A short qualifying call either hands the lead live to a second assistant or books that assistant to call back later. The second assistant runs a full Medicare intake of about 30 data points and books the broker's enrollment call. A third assistant answers every inbound call, identifies the caller, and routes them or confirms an existing appointment.",
      "As lead developer, I built the backend that receives new leads from the CRM, queues and places the calls, serves the assistants' calendar and booking tools mid-call, and writes each outcome back to the contact record. I also built the operations dashboard the team uses inside their CRM, with per-user login and two-factor authentication, call outcomes and recordings, and a daily view of urgent leads and appointments. The system runs on HIPAA-covered infrastructure under signed business associate agreements.",
    ],
  },
  {
    slug: "easystay-ai",
    title: "EasyStayAI Rental Assistant",
    category: "Web and AI",
    featured: 3,
    media: {
      kind: "image",
      src: "/portfolio/easystay.jpg",
      alt: "EasyStayAI home page",
    },
    tags: ["DigitalOcean", "PostgreSQL", "Auth.js", "Stripe", "OpenAI", "Sendblue"],
    description: [
      "EasyStayAI is an AI-powered assistant designed to streamline guest communication for property hosts. It enables 24/7 support through iMessage and SMS, providing guests with personalized responses within 45 seconds. By referencing property details and leveraging location-based search, the assistant offers tailored check-in/out instructions and local recommendations. Built with DigitalOcean VPS, PostgreSQL, Auth.js, Stripe, OpenAI, and Sendblue, the platform ensures secure user authentication, payment processing, and seamless guest interactions without the need for additional apps or logins.",
    ],
  },
  {
    slug: "elk-ridge",
    title: "Elk Ridge New Homes",
    category: "Web and AI",
    featured: 4,
    media: {
      kind: "image",
      src: "/work/elk-ridge/home.webp",
      alt: "Elk Ridge New Homes home page",
    },
    tags: ["Eleventy", "Decap CMS", "Express", "Prisma", "PostgreSQL", "Firebase Auth"],
    // Adapted into first person from the Elk Ridge case study in src/data/work.ts.
    description: [
      "A fast, client-editable marketing site for a Texas homebuilder, with a homeowner warranty portal and a full lead pipeline behind it.",
      "The front end is a static Eleventy build with Decap CMS across thirteen content collections, so the client's team publishes floorplans, communities and spec homes without a developer. One dataset generates 29+ county and city landing pages for local search. Behind it, an Express, Prisma and Postgres API runs six lead pipelines. Each lead lands in the database, notifies the team, syncs to Mailchimp and is mirrored into the Excel workbook the team runs their day from. Homeowners log in to submit warranty requests with photos and track them to resolution.",
      "I designed and built the site, and I continue to maintain and extend it.",
    ],
    link: { href: "https://www.elkridgenewhomes.com", label: "elkridgenewhomes.com" },
  },
  {
    slug: "self-hosted-automation",
    title: "Self-Hosted AI Automation Stack",
    category: "Web and AI",
    featured: 5,
    // Real n8n canvas (the Slack agent workflow), credential-warning badges removed.
    media: {
      kind: "image",
      src: "/portfolio/n8n-slack-agent-v2.jpg",
      alt: "n8n workflow: a Slack-triggered Claude agent with session storage in Neon Postgres and Gmail, Google Calendar, Google Drive, Slack and Postgres tools",
    },
    tags: ["n8n", "Docker", "DigitalOcean"],
    description: [
      "n8n and Claude-powered automations running on my own DigitalOcean infrastructure.",
    ],
  },
  {
    slug: "ai-seminar-may-2026",
    title: "Practical AI for Professionals",
    category: "Web and AI",
    featured: 6,
    media: {
      kind: "image",
      src: "/portfolio/ai-seminar-poster.jpg",
      alt: "Event poster: Practical AI for Professionals, Saturday May 16, Kevin Brady Community Center, The Woodlands, TX",
    },
    tags: ["Claude", "MCP", "n8n", "Next.js"],
    description: [
      "Free 90-minute seminar for The Woodlands AI & Automations Meetup, May 2026, with live demos built using Claude, MCP and n8n.",
    ],
    link: { href: "/seminar", label: "Seminar page" },
  },
  // ── From the /work page (copy adapted into first person from src/data/work.ts) ──
  {
    slug: "contemplay-platform",
    title: "ContemPlay AI Platform",
    category: "Web and AI",
    media: { kind: "image", src: "/work/contemplay/home.webp", alt: "ContemPlay homepage" },
    tags: ["Next.js", "React", "TypeScript", "Node / Express", "Prisma", "Postgres", "OpenAI", "Gemini", "Mixpanel"],
    description: [
      "An AI-guided contemplation platform: a consumer product, an embeddable widget that runs inside partner sites, and a CMS where those partners upload their own images and see how their audience engaged. Two and a half years from MVP to a platform serving two national enterprise clients.",
      "As lead engineer across all three repositories, I built the original MVP and every layer since. That includes the Shadow-DOM widget that lets one component tree serve both the standalone product and embedded partner deployments, multi-tenant theming with per-partner facilitator personas and prompts, the AI stack (two LLM providers, semantic search, realtime voice and a moderation layer), and the client-facing analytics dashboards.",
    ],
    link: { href: "https://contemplay.ai", label: "contemplay.ai" },
  },
  {
    slug: "trunorth-realty",
    title: "TruNorth Realty Group",
    category: "Web and AI",
    media: { kind: "image", src: "/work/trunorth/home.webp", alt: "TruNorth Realty Group homepage" },
    tags: ["Eleventy", "Decap CMS", "IDX Broker", "Node / Express", "Prisma", "Postgres"],
    description: [
      "A brand-forward site for a Houston-area brokerage, with MLS search folded in to match the rest of the site. Buyers search every listing without leaving, and their inquiries go straight to the agent.",
      "I built the full site, including seven community area guides for local search, and restyled the IDX Broker MLS search end to end so it carries the site's own fonts and styles across its subdomain. Behind it, an API handles the home-value funnel, buyer and seller inquiries, contact and subscriptions, and mirrors every submission into the spreadsheet the team already works from. The team publishes their own content through the CMS.",
    ],
    link: { href: "https://trunorthrealtygroup.com", label: "trunorthrealtygroup.com" },
  },
  {
    slug: "dibella-baking",
    title: "DiBella Baking",
    category: "Web and AI",
    media: { kind: "image", src: "/work/dibella/home.webp", alt: "DiBella Baking storefront" },
    tags: ["Shopify", "Liquid", "CSS", "WordPress migration"],
    description: [
      "A broken WordPress store rebuilt on Shopify for a fifth-generation Italian baking company, established in 1863, without losing the brand it took a century to build.",
      "I migrated every product and asset off WordPress, rebuilt the storefront styling in Shopify so returning customers landed somewhere familiar, and fixed the broken checkout so the store could take orders again. It now sits on the same platform as their other stores, managed from one admin.",
    ],
    link: { href: "https://dibellabaking.com", label: "dibellabaking.com" },
  },
  {
    slug: "courseswap",
    title: "CourseSwap",
    category: "Web and AI",
    media: { kind: "image", src: "/work/courseswap/home.webp", alt: "CourseSwap landing page" },
    tags: ["HTML", "SCSS", "JavaScript", "Vite", "React", "TypeScript"],
    description: [
      "A launch landing page for an edtech tool that shows students which AP exams and community-college credits actually transfer toward their major, and what that's worth in tuition.",
      "I designed and built the landing page end to end, structured around the problem, how transfer credit works and the dollar savings. It's hand-written with critical CSS inlined so it appears instantly on a parent's phone. I'm also advising on the React application's architecture as the team builds the product.",
    ],
    link: { href: "https://courseswap.org", label: "courseswap.org" },
  },
  {
    slug: "jake-bennett-realty",
    title: "Jake Bennett Luxury Realty (concept)",
    category: "Web and AI",
    media: { kind: "image", src: "/work/jake-bennett/home.webp", alt: "Jake Bennett Luxury Realty concept site" },
    tags: ["Eleventy", "Nunjucks", "SASS", "JavaScript"],
    description: [
      "A spec build, not a client site: a luxury-realty concept made to show what the high end of a realtor's brand can look like. The agent is invented.",
      "I designed and built it from brand direction through to code and art-directed the imagery for a luxury price point. The pacing is deliberately unhurried so the properties feel expensive, and every section routes toward contacting the agent.",
    ],
  },
  {
    slug: "high-tide-web-designs",
    title: "High Tide Web Designs",
    category: "Web and AI",
    media: { kind: "image", src: "/work/high-tide/home.webp", alt: "High Tide Web Designs homepage" },
    tags: ["Eleventy", "Nunjucks", "SASS", "Decap CMS", "Netlify"],
    description: [
      "My agency brand before Silver Sphere: custom-coded sites for small businesses, with a full marketing site, CMS-backed blog and pricing funnel built for myself in 2024.",
      "I designed and built the whole site (services, pricing, a five-step process, FAQ and portfolio), built the blog and lead capture, and wrote all the positioning and copy. Most of my agency clients, including ContemPlay, came in through it.",
    ],
  },
  {
    slug: "animatediff",
    title: "AnimateDiff with Stable Diffusion",
    category: "Web and AI",
    media: {
      kind: "image",
      src: "/portfolio/animatediff.jpg",
      alt: "Stylized AnimateDiff render",
    },
    youtube: "75K5XFBdQbI",
    tags: ["Stable Diffusion", "AnimateDiff", "ComfyUI"],
    description: [
      "This Stable Diffusion render was created using AnimateDiff in ComfyUI. Data from the original footage was extracted via BodyPose and LineArt control nets before being fed into AnimateDiff with a customized prompt. The result was then upscaled and frame-interpolated to create a full size, 30-fps stylized animation.",
    ],
  },

  // ── Meta Spark ──────────────────────────────────────────────────────────
  {
    slug: "valentines-filter",
    title: "Valentine's Filter",
    category: "Meta Spark Studio",
    media: clip("valentines-filter"),
    description: [
      "This filter was created using facial tracking to apply a face mesh mask created in GIMP, along with particle systems triggered through facial gestures. Two render passes are used to apply a LUT to the screen as well as the face retouch mesh.",
    ],
  },
  {
    slug: "robocop-filter",
    title: "RoboCop Filter",
    category: "Meta Spark Studio",
    media: clip("robocop-filter"),
    youtube: "jOIr_dNMNlk",
    description: [
      "This RoboCop filter demo uses two separate shaders converted to Meta's Spark SL in order to recreate the original screen-space effects. The helmet is a face-anchored object with backside occlusion culling, and the screen typing is an animation created in Davinci Resolve imported and played back as a series of textures.",
    ],
  },
  {
    slug: "crt-scanline",
    title: "CRT Scanline Shader",
    category: "Meta Spark Studio",
    media: clip("crt-scanline"),
    description: [
      "This demo features a CRT scanline shader converted from an open-source Shadertoy project to Meta Spark SL in order to be used in a filter.",
    ],
  },
  {
    slug: "sunglasses-filter",
    title: "Audio Reactive Sunglasses",
    category: "Meta Spark Studio",
    media: clip("sunglasses-filter"),
    description: [
      "This filter uses the audio analysis patch to loop through different pairs of sunglasses parented to the user's head. The pulse is obtained through the patch and reacted to in a custom script.",
    ],
  },
  {
    slug: "texture-shader",
    title: "Texture-Sampled Shader",
    category: "Meta Spark Studio",
    media: clip("texture-shader"),
    description: [
      "This custom shader samples values from a provided texture in order to tint each grid segment by the corresponding color.",
    ],
  },
  {
    slug: "fruit-challenge",
    title: "Fruit Challenge Filter",
    category: "Meta Spark Studio",
    media: clip("fruit-challenge"),
    description: [
      "This filter game uses a mix of patches and scripts to recognize the user's mouth closing and approximate the distance from any of the active fruit pieces. The game ends after 15 seconds and can be replayed indefinitely.",
    ],
  },
  {
    slug: "screen-ripple",
    title: "Screen Ripple Effect",
    category: "Meta Spark Studio",
    media: clip("screen-ripple"),
    description: [
      "This project passes a screen-space position obtained through a tap gesture to a Shadertoy-converted shader in order to create a ripple effect in the desired location.",
    ],
  },
  {
    slug: "virtual-lighting",
    title: "Virtual Lighting Filter",
    category: "Meta Spark Studio",
    media: clip("virtual-lighting"),
    description: [
      "This filter showcases an effect achieved by using virtual lighting on a transparent, reflective face mask.",
    ],
  },
  {
    slug: "glitch-shader",
    title: "Glitch Shader",
    category: "Meta Spark Studio",
    media: clip("glitch-shader"),
    description: [
      "This demo features an open-source glitch shader converted to Meta Spark SL for use in a filter. The glitch effect is emphasized for demonstration purposes.",
    ],
  },

  // ── 8th Wall ────────────────────────────────────────────────────────────
  {
    slug: "concert-posters",
    title: "Live Concert Posters",
    category: "8th Wall & A-Frame",
    media: clip("concert-posters"),
    description: [
      "This demo was created using custom image targets with their respective audio, video, and artist information presented when tapped. These features give the user a deeper experience with the posters and significantly increase engagement time.",
    ],
  },
  {
    slug: "ar-music-visualizer",
    title: "AR Music Visualizer",
    category: "8th Wall & A-Frame",
    media: clip("ar-music-visualizer"),
    youtube: "9gn8jwvvpyk",
    description: [
      "This web AR music visualizer showcases 8th Wall's real-time reflection capabilities as well as dynamic shadows. The visual was built in Blender and deformed to the beat of the song, which was then imported to 8th Wall with the animations as morph targets. The morph targets are manually driven through a custom JavaScript component in order to keep the song and visual in sync.",
    ],
  },
  {
    slug: "ar-portal",
    title: "AR Portal Demo",
    category: "8th Wall & A-Frame",
    media: clip("ar-portal"),
    description: [
      "This AR portal demo was created from the template portal project, utilizing the same occlusion setup to create the effect. The virtual environment objects were downloaded and edited in Blender and the sky is an equirectangular sunset texture.",
    ],
  },
  {
    slug: "photo-frame",
    title: "Photo Frame Memory Box",
    category: "8th Wall & A-Frame",
    media: clip("photo-frame"),
    description: [
      "This demo showcases image tracking combined with anchored occluders to create an AR photo frame. Through a QR code on the back, the viewer can watch the original photo morph into others, timed to the beat of a song.",
    ],
  },
  {
    slug: "ar-balloons",
    title: "AR Animated Balloons",
    category: "8th Wall & A-Frame",
    media: clip("ar-balloons"),
    description: [
      "These scene reflective balloons with realtime shadows were created and animated in Blender before being imported to 8th Wall. The tap-place, pinch-scale, and two-finger rotate components are implemented to correctly position the model.",
    ],
  },
  {
    slug: "ar-sky",
    title: "AR Sky Effect",
    category: "8th Wall & A-Frame",
    media: clip("ar-sky"),
    description: [
      "This demo is built upon the sky effect template in 8th Wall. The robot animation was downloaded and converted to a GLTF in Blender before being imported and added to the sky scene component.",
    ],
  },

  // ── Unity ───────────────────────────────────────────────────────────────
  {
    slug: "steelcore",
    title: "SteelCore: Meta Mechs",
    category: "Unity",
    featured: 7,
    media: clip("steelcore"),
    youtube: "CPl52yt6_SI",
    tags: ["Unity", "Meta Presence Platform", "Passthrough", "Meta Avatars"],
    description: [
      "SteelCore: Meta Mechs is a grant-funded Unity project designed to showcase Meta's Presence Platform API. As lead developer on this title, I worked directly with the documentation to create a room-scale wave shooter with 4 unique enemy types, 5 unique weapons, an original player-controller, and engaging gameplay. Passthrough, scene-information, spatialized audio, haptic-feedback, and Meta avatars were all combined to create a compelling XR experience.",
      "Meta Mechs: Steel Core was created at Chicken Waffle Studios for Meta. As lead developer on this project, I had a hand in designing and implementing the enemies, weapons, player-controller, object-pooling, gameplay, sound effects, music and more.",
    ],
  },
  {
    slug: "daydream-vr",
    title: "Daydream VR Experience",
    category: "Unity",
    featured: 8,
    media: clip("daydream-vr"),
    youtube: "6Ksis3F5eLk",
    tags: ["Unity", "PC-VR", "Real-time audio analysis"],
    description: [
      "Daydream VR is a PC-VR music experience built in Unity. The app features real-time audio analysis in order to drive customizable parameters in the scene. The app has a file browser system which allows users to upload their personal music and cover art to appear in the virtual space. Drum set driven reactions as well as in-game photo capture are also featured.",
      "Daydream VR is an audio-visual sandbox experience. As sole developer on this project, I designed the scene and implemented customizable audio-reactive lights and elements that respond to pre-loaded or custom-selected songs.",
    ],
  },
  {
    slug: "fusion-avatars",
    title: "Fusion-Networked Meta Avatars",
    category: "Unity",
    media: clip("fusion-avatars"),
    description: [
      "This demo was built using the Photon Fusion networking API in order to create a smooth multiplayer experience in which each players' Meta Avatar is automatically loaded. Players can interact with physics objects and fly through the scene on physics-based hoverboards.",
    ],
  },
  {
    slug: "solo-dance-party",
    title: "Solo Dance Party",
    category: "Unity",
    media: clip("solo-dance-party"),
    description: [
      "Solo Dance Party was created for Meta's Presence Platform Hackathon. The app allows the user to record dance moves and see them played back on 'Ready Player Me' avatars before transitioning from AR to a full VR nightclub.",
    ],
  },
  {
    slug: "baby-hands",
    title: "Baby Hands",
    category: "Unity",
    media: clip("baby-hands"),
    description: [
      "Baby Hands is a VR title released in 2018. I have contributed to the recent update for the new generation of headsets and developed a new locomotion system that enables climbing.",
    ],
  },
  {
    slug: "shadow-of-valhalla",
    title: "Shadow of Valhalla",
    category: "Unity",
    media: clip("shadow-of-valhalla"),
    description: [
      "Shadow of Valhalla is a Chicken Waffle title officially released in December of 2023. My contribution to the project includes optimizing for Meta Quest headsets, updating out-of-date APIs, adding new enemies, creating a new level, improving gameplay, and general bug fixes.",
    ],
  },
  {
    slug: "particle-grid",
    title: "Audio Reactive Particle Grid",
    category: "Unity",
    media: clip("particle-grid"),
    description: [
      "This project was created as a real time audio-reactivity test and demonstration. The particle positions are affected by audio amplitudes and noise values from a 2D noise map, which is 'scrolled' through in order to create a wave-like effect.",
    ],
  },
  {
    slug: "kings-court",
    title: "King's Court VR Tower Defense",
    category: "Unity",
    media: clip("kings-court"),
    description: [
      "King's Court VR is a table-top tower defense game using AI navigation agents, XR Interaction toolkit, and custom locomotion for a fun and simple VR demo.",
    ],
  },
  {
    slug: "phyllotactic",
    title: "Phyllotactic VR Music Visualizers",
    category: "Unity",
    media: clip("phyllotactic"),
    description: [
      "This VR demo was created using phyllotactic spirals and line renderers driven by the beat of a song. The user has control over each parameter of the pattern to create infinitely customizable music visuals.",
    ],
  },
];

export const featured = portfolio
  .filter((p) => p.featured)
  .sort((a, b) => a.featured! - b.featured!);
