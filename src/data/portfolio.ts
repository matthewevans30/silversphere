/**
 * Matthew Evans — personal portfolio (/portfolio).
 *
 * XR copy comes from "Portfolio page text.md" (the old CyberSodaXR Webflow
 * site); web copy is adapted from the /work case studies. Projects with no write-up yet have `description:
 * null`, which renders a visibly marked placeholder instead of invented copy.
 * Looping clips in /public/portfolio were converted from the original GIFs.
 */

export const CATEGORIES = [
  "AI and Product",
  "Client Websites",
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
  { category: "AI and Product", id: "ai-and-product", heading: "AI and Product", shape: "wide" },
  { category: "Client Websites", id: "client-websites", heading: "Client Websites", shape: "wide" },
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
  /** Who it was for and when, e.g. "ContemPlay · May 2024 to present". */
  label: string;
  media: Media;
  /**
   * A second image shown beside the main one in the detail view only, e.g. the
   * event poster next to the meetup cover. Needs its pixel size for layout.
   */
  detailExtra?: { src: string; alt: string; width: number; height: number };
  /**
   * Pixel size of the main image (or video poster). Featured cards take their
   * shape from it; also required when `detailExtra` is set.
   */
  mediaSize?: { width: number; height: number };
  /**
   * More images for the detail view, stepped through with arrows after the
   * main one. They are shown in the main image's frame, so keep them close to
   * its shape.
   */
  gallery?: { src: string; alt: string }[];
  /** Small note shown under the image (e.g. "Recreation with sample data"). */
  caption?: string;
  /** YouTube id; the detail view plays this instead of the loop. */
  youtube?: string;
  /** Paragraphs. `null` = no write-up yet (shows a placeholder). */
  description: string[] | null;
  tags?: string[];
  link?: { href: string; label: string };
  /**
   * Media for the Featured card when it differs from the grid's, e.g. a
   * widescreen clip where the grid uses a square one. `mediaSize` then
   * describes this.
   */
  featuredMedia?: Media;
  /** Position in the Featured section; omitted = grid only. */
  featured?: number;
};

const clip = (name: string): Media => ({
  kind: "video",
  src: `/portfolio/${name}.mp4`,
  poster: `/portfolio/${name}.jpg`,
});

export const portfolio: PortfolioProject[] = [
  // ── AI and Product ──────────────────────────────────────────────────────
  {
    slug: "contemplay-platform",
    title: "ContemPlay AI Platform",
    category: "AI and Product",
    label: "ContemPlay · May 2024 to present",
    featured: 1,
    media: {
      kind: "image",
      src: "/portfolio/contemplay-home-hero.webp",
      alt: "ContemPlay homepage hero: Content that asks",
    },
    mediaSize: { width: 2400, height: 1251 },
    gallery: [
      {
        src: "/portfolio/contemplay-home-listen.webp",
        alt: "ContemPlay homepage section: Most content talks at people. Contemplay makes it ask, and listen",
      },
      {
        src: "/portfolio/sites/contemplay-art-3-full.webp",
        alt: "The ContemPlay web app: a painting fills the screen while the AI facilitator and the user trade observations in a chat beside it",
      },
      {
        src: "/portfolio/sites/contemplay-apartment-therapy-full.webp",
        alt: "ContemPlay embedded on apartmenttherapy.com, inside Apartment Therapy's own navigation and branding",
      },
      {
        src: "/portfolio/sites/contemplay-apartment-therapy-3-full.webp",
        alt: "A ContemPlay session on Apartment Therapy: a reader looking at a room while the AI facilitator asks what caught their eye",
      },
    ],
    tags: ["Next.js", "React", "Node / Express", "Prisma", "Postgres", "OpenAI", "Gemini", "Stripe", "Firebase Auth", "Webpack", "Mixpanel"],
    // From git history across the Q3 app/widget, backend, CMS and v2 repos (Dec 2026 inventory).
    description: [
      "An AI-guided contemplation platform: a consumer product, an embeddable widget that runs inside partner sites, and a CMS where those partners upload their own images and see how their audience engaged. Two and a half years from MVP to a platform serving two national enterprise clients, Apartment Therapy and Homegrown National Park. It began as a daily art-reflection web app with two landing pages, which I built in React and Next.js with AI-generated prompts from the OpenAI API. From February to October 2026 it logged about 27,000 plays, and it now has more than 10,000 registered user accounts.",
      "I started both core codebases, the web app and the Node/Express API, and wrote about 85% of their 2,700-plus commits. I built the embeddable widget on my own: a Shadow DOM bundle a partner drops into their site with one init call, domain-locked embed keys, and three auth modes, including signed single sign-on so a partner's logged-in users arrive already identified.",
      "The AI stack is mine too: facilitator personas on OpenAI (Assistants, then the Responses API with structured output) and Gemini, embeddings and per-experience vector stores for semantic search, Whisper and AssemblyAI transcription, realtime voice, and an LLM moderation layer that scores community comments before they are shown.",
      "I also built Google sign-in, the Stripe backend (checkout, webhooks, customer portal and subscription changes), the Airtable content sync and scheduled image publishing, the email system with streak reminders and new-image announcements, the Mixpanel analytics pipeline and admin dashboard, and deployment across Vercel, DigitalOcean and Firebase Hosting. I'm now engineering lead on the v2 rebuild in Next.js, Fastify and Prisma.",
    ],
    link: { href: "https://contemplay.ai", label: "contemplay.ai" },
  },

  {
    slug: "medicare-voice-ai",
    title: "Medicare Voice-AI System",
    category: "AI and Product",
    label: "ContemPlay client · May to Jul 2026",
    featured: 2,
    // Concept illustrations plus a recreation of the client dashboard. All
    // names, dates and numbers are invented; the client is not named.
    media: {
      kind: "image",
      src: "/portfolio/medicare-voice-call-1b.webp",
      alt: "Sample qualifying call: the assistant discloses that it is an AI and that the call is recorded, the lead asks for a call back tomorrow at two, and the booking tool call, saved outcome and scheduled call back are shown beside the transcript",
    },
    mediaSize: { width: 2400, height: 1500 },
    gallery: [
      {
        src: "/portfolio/medicare-voice-flow.webp",
        alt: "Diagram: a new lead from the CRM is called by a qualifying voice assistant, passed by live handoff or scheduled call back to a Medicare intake assistant, and ends as an enrollment call booked on the broker's calendar. A third assistant answers inbound calls",
      },
      {
        src: "/portfolio/medicare-voice-ai.jpg",
        alt: "Voice-agent operations dashboard showing today's calls, urgent leads and upcoming appointments (sample data)",
      },
    ],
    caption: "Illustrations and dashboard recreation, with sample data",
    tags: ["Vapi", "GoHighLevel", "Node.js", "Next.js", "PostgreSQL", "Google Cloud Run", "Two-factor auth"],
    description: [
      "An AI phone system for a licensed Medicare insurance broker. It turns a new lead into a pre-qualified, fully briefed enrollment call on the broker's calendar, without anyone on the team dialing first. A short qualifying call either handed the lead live to a second assistant or booked that assistant to call back later. The second assistant ran a full Medicare intake of about 30 data points and booked the broker's enrollment call. A third assistant answered every inbound call, identified the caller, and routed them or confirmed an existing appointment.",
      "As lead developer, I built the backend that received new leads from the CRM, queued and placed the calls, served the assistants' calendar and booking tools mid-call, and wrote each outcome back to the contact record. I also built the operations dashboard for the team to use inside their CRM, with per-user login protected by two-factor authentication (authenticator-app codes, set up by scanning a QR code), call outcomes and recordings, and a daily view of urgent leads and appointments. The system ran on HIPAA-covered infrastructure under signed business associate agreements.",
      "I built it in about ten weeks, from May 19 to July 31, 2026, across 67 commits: three voice assistants, the calling backend and the dashboard. It was tested end to end on team test calls and handed off with full documentation before it took live leads.",
    ],
  },
  {
    slug: "easystay-ai",
    title: "EasyStayAI Rental Assistant",
    category: "AI and Product",
    label: "Personal product · Jul 2024 to Mar 2025",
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
    slug: "cook-smart",
    title: "Cook Smart Voice Recipe Assistant",
    category: "AI and Product",
    label: "Personal project · Oct 2024 to Jan 2025",
    // Recreation of the demo page; the dish photo is AI-generated.
    media: {
      kind: "image",
      src: "/portfolio/cook-smart-demo.jpg",
      alt: "Demo recipe page for a chocolate lava cake with a Cook Smart button in the corner",
    },
    caption: "Demo page",
    tags: ["OpenAI Realtime API", "WebSockets", "React", "Node / Express", "Prisma", "PostgreSQL"],
    // Checked against the recipe-assistant-frontend and -backend repos. The
    // Chrome extension is from Matthew's own description, not in those repos.
    description: [
      "Cook Smart is a voice assistant for recipe pages. Tap the button and ask about the recipe you're cooking, such as the next step, a substitution or a conversion, without picking up your phone with messy hands. I built it in late 2024 while testing OpenAI's Realtime API.",
      "It's a script a recipe site can drop into its pages, and it also ran as a Chrome extension. The script reads the recipe data already embedded in the page, so the assistant knows the dish, the ingredients and the steps. Audio streams over a WebSocket to a Node and Express relay server, which forwards it to OpenAI and keeps the API key out of the browser. Each site gets its own key, and every session's transcript and token usage is logged through Prisma, so a site owner can see what people ask most.",
    ],
  },
  {
    slug: "elk-ridge",
    title: "Elk Ridge New Homes",
    category: "Client Websites",
    label: "SilverSphere client · Jul 2025 to present",
    featured: 3,
    media: {
      kind: "image",
      src: "/portfolio/sites/elk-ridge-full.webp",
      alt: "Elk Ridge New Homes home page",
    },
    mediaSize: { width: 2320, height: 1227 },
    tags: ["Eleventy", "Decap CMS", "Express", "Prisma", "PostgreSQL", "Firebase Auth"],
    // Adapted into first person from the Elk Ridge case study in src/data/work.ts.
    description: [
      "A fast, client-editable marketing site for a Texas homebuilder, with a homeowner warranty portal and a full lead pipeline behind it. Since launch in March 2026 its forms have captured more than 180 leads, plus 66 sign-ups during a two-week pre-launch countdown.",
      "The front end is a static Eleventy build with Decap CMS across thirteen content collections, so the client's team publishes floorplans, communities and spec homes without a developer. One dataset generates 29 county and city landing pages for local search. Behind it, an Express, Prisma and Postgres API runs six lead pipelines. Each lead lands in the database, notifies the team, syncs to Mailchimp and is mirrored into the Excel workbook the team runs their day from. Homeowners log in to submit warranty requests with photos and track them to resolution; 16 have come in so far.",
      "I designed and built the site, and I continue to maintain and extend it.",
    ],
    link: { href: "https://www.elkridgenewhomes.com", label: "elkridgenewhomes.com" },
  },
  {
    slug: "self-hosted-automation",
    title: "Self-Hosted AI Automation Stack",
    category: "AI and Product",
    label: "Personal · Mar to Jun 2026",
    featured: 4,
    // Real n8n canvas (the Slack agent workflow), credential-warning badges removed.
    // Real n8n canvas (the Slack agent workflow), credential-warning badges
    // removed. The lead image is the agent half enlarged; the gallery adds an
    // architecture drawing and the whole workflow rearranged into two rows.
    media: {
      kind: "image",
      src: "/portfolio/automation-agent-tools.webp",
      alt: "n8n workflow, agent section: a Claude agent with a chat model, Postgres memory and Gmail, Calendar, Drive, Slack and Postgres tools, replying in the Slack thread and updating the session in Neon",
    },
    mediaSize: { width: 2400, height: 1500 },
    gallery: [
      {
        src: "/portfolio/automation-blueprint.webp",
        alt: "Architecture drawing: a Slack DM talks to a Claude agent inside n8n on my DigitalOcean server, alongside three MCP servers and the client git repos, connected to Gmail, Calendar, Drive and Tasks, with one session per thread in Neon Postgres",
      },
      {
        src: "/portfolio/automation-n8n-workflow.webp",
        alt: "n8n workflow: a Slack-triggered Claude agent with session storage in Neon Postgres and Gmail, Google Calendar, Google Drive, Slack and Postgres tools",
      },
    ],
    tags: ["n8n", "Claude", "MCP", "Slack", "Neon Postgres", "DigitalOcean"],
    // From the n8n exports (Main Workflow, Agent Tools, MCP Tools, Claude CLI), Mar to Jun 2026.
    description: [
      "A private business assistant I ran on my own DigitalOcean server. I message it in Slack, and a Claude agent built in n8n researches, drafts and acts across my Gmail, Google Calendar, Google Drive and Google Tasks, and reads the client git repositories on the server.",
      "It runs as four n8n workflows. Each Slack thread is a session stored in Neon Postgres. A DM trigger filters out bot messages, then the workflow loads or creates the session, pulls the thread history from Slack and formats it as the agent's conversation. The agent has Postgres chat memory and tools for Gmail, Calendar, Drive, Slack and Postgres. I also built three MCP servers in n8n, for Gmail, Calendar and Tasks, so other AI clients can use the same tools. After every turn it replies in the thread and writes what it looked up and what it did back to the session as structured JSON.",
      "It never sends an email or creates an event on its own. It researches, presents a draft, and only executes once I approve it in the thread. Every executed action is logged with a type, timestamp and reference ID.",
    ],
  },
  {
    slug: "ai-seminar-may-2026",
    title: "Practical AI for Businesses & Professionals",
    category: "AI and Product",
    label: "Woodlands AI & Automations Meetup · May 2026",
    featured: 6,
    media: {
      kind: "image",
      src: "/portfolio/woodlands-meetup-cover.jpg",
      alt: "Cover image for The Woodlands AI & Automations Meetup: Practical AI & automations, in person",
    },
    mediaSize: { width: 1600, height: 1067 },
    detailExtra: {
      src: "/portfolio/ai-seminar-poster.jpg",
      alt: "Event poster: Practical AI for Professionals, Saturday May 16, Kevin Brady Community Center, The Woodlands, TX",
      width: 1200,
      height: 1552,
    },
    tags: ["Claude", "MCP", "n8n", "Next.js", "Prisma", "Neon Postgres", "Resend"],
    description: [
      "Free 90-minute seminar for The Woodlands AI & Automations Meetup, May 2026, with live demos built using Claude, MCP and n8n.",
      "I also built the signup and handout pages with Next.js, Prisma, Neon Postgres and Resend.",
    ],
    link: { href: "/seminar", label: "Seminar page" },
  },
  // ── From the /work page (copy adapted into first person from src/data/work.ts) ──

  {
    slug: "trunorth-realty",
    title: "TruNorth Realty Group",
    category: "Client Websites",
    label: "SilverSphere client · Nov 2025 to present",
    media: { kind: "image", src: "/portfolio/sites/trunorth-full.webp", alt: "TruNorth Realty Group homepage" },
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
    category: "Client Websites",
    label: "SilverSphere client · Jan to Mar 2026",
    media: { kind: "image", src: "/portfolio/sites/dibella-full.webp", alt: "DiBella Baking storefront" },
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
    category: "Client Websites",
    label: "SilverSphere · advisor, engineer, designer · Nov 2025 to Feb 2026",
    media: { kind: "image", src: "/portfolio/sites/courseswap-full.webp", alt: "CourseSwap landing page" },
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
    category: "Client Websites",
    label: "Demo project · May 2025",
    media: { kind: "image", src: "/portfolio/sites/jake-bennett-full.webp", alt: "Jake Bennett Luxury Realty concept site" },
    tags: ["Eleventy", "Nunjucks", "SASS", "JavaScript"],
    description: [
      "A spec build, not a client site: a luxury-realty concept made to show what the high end of a realtor's brand can look like. The agent is invented.",
      "I designed and built it from brand direction through to code and art-directed the imagery for a luxury price point. The pacing is deliberately unhurried so the properties feel expensive, and every section routes toward contacting the agent.",
    ],
  },
  {
    slug: "silver-sphere-tech",
    title: "Silver Sphere Tech",
    category: "Client Websites",
    label: "Personal · Apr 2026 to present",
    media: { kind: "image", src: "/work/silver-sphere/home.webp", alt: "Silver Sphere Tech homepage" },
    tags: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Canvas", "Prisma", "Neon Postgres", "Resend"],
    // Facts checked against this repo (first commit 2026-04-05, src/app/api, prisma schema).
    description: [
      "My own agency site. In April 2026 I rebranded High Tide Web Designs as Silver Sphere Tech, with a broader full-stack and AI focus, and designed and built the new site from scratch.",
      "The homepage centres on a sphere drawn dot by dot on a 2D canvas. Behind the pages, a Next.js app handles the contact form, event sign-ups and a newsletter with one-click unsubscribe, storing submissions in Postgres through Prisma and sending email with Resend. The ten case studies on the work page are generated from a single data file.",
    ],
    link: { href: "https://www.silversphere.tech", label: "silversphere.tech" },
  },
  {
    slug: "high-tide-web-designs",
    title: "High Tide Web Designs",
    category: "Client Websites",
    label: "Personal · Mar 2025 to Jan 2026",
    media: { kind: "image", src: "/portfolio/sites/high-tide-full.webp", alt: "High Tide Web Designs homepage" },
    tags: ["Eleventy", "Nunjucks", "SASS", "Decap CMS", "Netlify"],
    description: [
      "High Tide Web Designs was my 2025 agency brand: custom-coded sites for small businesses, with a full marketing site, CMS-backed blog and pricing funnel built for myself. In 2026 I rebranded it as Silver Sphere Tech, with a broader full-stack and AI focus.",
      "I designed and built the whole site (services, pricing, a five-step process, FAQ and portfolio), built the blog and lead capture, and wrote all the positioning and copy.",
    ],
  },
  {
    slug: "animatediff",
    title: "AnimateDiff with Stable Diffusion",
    category: "AI and Product",
    label: "Personal · 2023 to 2024",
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
    label: "Personal · 2023 to 2024",
    media: clip("valentines-filter"),
    description: [
      "This filter was created using facial tracking to apply a face mesh mask created in GIMP, along with particle systems triggered through facial gestures. Two render passes are used to apply a LUT to the screen as well as the face retouch mesh.",
    ],
  },
  {
    slug: "robocop-filter",
    title: "RoboCop Filter",
    category: "Meta Spark Studio",
    label: "Personal · 2023 to 2024",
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
    label: "Personal · 2023 to 2024",
    media: clip("crt-scanline"),
    description: [
      "This demo features a CRT scanline shader converted from an open-source Shadertoy project to Meta Spark SL in order to be used in a filter.",
    ],
  },
  {
    slug: "sunglasses-filter",
    title: "Audio Reactive Sunglasses",
    category: "Meta Spark Studio",
    label: "Personal · 2023 to 2024",
    media: clip("sunglasses-filter"),
    description: [
      "This filter uses the audio analysis patch to loop through different pairs of sunglasses parented to the user's head. The pulse is obtained through the patch and reacted to in a custom script.",
    ],
  },
  {
    slug: "texture-shader",
    title: "Texture-Sampled Shader",
    category: "Meta Spark Studio",
    label: "Personal · 2023 to 2024",
    media: clip("texture-shader"),
    description: [
      "This custom shader samples values from a provided texture in order to tint each grid segment by the corresponding color.",
    ],
  },
  {
    slug: "fruit-challenge",
    title: "Fruit Challenge Filter",
    category: "Meta Spark Studio",
    label: "Personal · 2023 to 2024",
    media: clip("fruit-challenge"),
    description: [
      "This filter game uses a mix of patches and scripts to recognize the user's mouth closing and approximate the distance from any of the active fruit pieces. The game ends after 15 seconds and can be replayed indefinitely.",
    ],
  },
  {
    slug: "screen-ripple",
    title: "Screen Ripple Effect",
    category: "Meta Spark Studio",
    label: "Personal · 2023 to 2024",
    media: clip("screen-ripple"),
    description: [
      "This project passes a screen-space position obtained through a tap gesture to a Shadertoy-converted shader in order to create a ripple effect in the desired location.",
    ],
  },
  {
    slug: "virtual-lighting",
    title: "Virtual Lighting Filter",
    category: "Meta Spark Studio",
    label: "Personal · 2023 to 2024",
    media: clip("virtual-lighting"),
    description: [
      "This filter showcases an effect achieved by using virtual lighting on a transparent, reflective face mask.",
    ],
  },
  {
    slug: "glitch-shader",
    title: "Glitch Shader",
    category: "Meta Spark Studio",
    label: "Personal · 2023 to 2024",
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
    label: "Personal · 2023 to 2024",
    media: clip("concert-posters"),
    description: [
      "This demo was created using custom image targets with their respective audio, video, and artist information presented when tapped. These features give the user a deeper experience with the posters and significantly increase engagement time.",
    ],
  },
  {
    slug: "ar-music-visualizer",
    title: "AR Music Visualizer",
    category: "8th Wall & A-Frame",
    label: "Personal · 2023 to 2024",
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
    label: "Personal · 2023 to 2024",
    media: clip("ar-portal"),
    description: [
      "This AR portal demo was created from the template portal project, utilizing the same occlusion setup to create the effect. The virtual environment objects were downloaded and edited in Blender and the sky is an equirectangular sunset texture.",
    ],
  },
  {
    slug: "photo-frame",
    title: "Photo Frame Memory Box",
    category: "8th Wall & A-Frame",
    label: "Personal · 2023 to 2024",
    media: clip("photo-frame"),
    description: [
      "This demo showcases image tracking combined with anchored occluders to create an AR photo frame. Through a QR code on the back, the viewer can watch the original photo morph into others, timed to the beat of a song.",
    ],
  },
  {
    slug: "ar-balloons",
    title: "AR Animated Balloons",
    category: "8th Wall & A-Frame",
    label: "Personal · 2023 to 2024",
    media: clip("ar-balloons"),
    description: [
      "These scene reflective balloons with realtime shadows were created and animated in Blender before being imported to 8th Wall. The tap-place, pinch-scale, and two-finger rotate components are implemented to correctly position the model.",
    ],
  },
  {
    slug: "ar-sky",
    title: "AR Sky Effect",
    category: "8th Wall & A-Frame",
    label: "Personal · 2023 to 2024",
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
    label: "Chicken Waffle · Mar 2023 to May 2024",
    featured: 5,
    media: clip("steelcore"),
    // 0:56 to 1:03 of the AR teaser trailer.
    featuredMedia: clip("steelcore-wide"),
    mediaSize: { width: 1280, height: 720 },
    youtube: "CPl52yt6_SI",
    tags: ["Unity", "Meta Presence Platform", "Passthrough", "Meta Avatars"],
    description: [
      "SteelCore: Meta Mechs is a grant-funded Unity project created at Chicken Waffle Studios for Meta to showcase its Presence Platform API. As lead developer, I worked directly with the documentation to build a room-scale wave shooter with 4 unique enemy types, 5 unique weapons and an original player-controller, and I had a hand in designing and implementing the enemies, weapons, object-pooling, gameplay, sound effects and music. Passthrough, scene-information, spatialized audio, haptic-feedback and Meta avatars were all combined to create a compelling XR experience.",
    ],
  },
  {
    slug: "daydream-vr",
    title: "Daydream VR Experience",
    category: "Unity",
    label: "Personal · Sep 2022 to Jan 2023",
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
    label: "Personal · 2023 to 2024",
    media: clip("fusion-avatars"),
    description: [
      "This demo was built using the Photon Fusion networking API in order to create a smooth multiplayer experience in which each players' Meta Avatar is automatically loaded. Players can interact with physics objects and fly through the scene on physics-based hoverboards.",
    ],
  },
  {
    slug: "solo-dance-party",
    title: "Solo Dance Party",
    category: "Unity",
    label: "Chicken Waffle · Mar 2023 to May 2024",
    media: clip("solo-dance-party"),
    description: [
      "Solo Dance Party was created for Meta's Presence Platform Hackathon. The app allows the user to record dance moves and see them played back on 'Ready Player Me' avatars before transitioning from AR to a full VR nightclub.",
    ],
  },
  {
    slug: "baby-hands",
    title: "Baby Hands",
    category: "Unity",
    label: "Chicken Waffle · Mar 2023 to May 2024",
    media: clip("baby-hands"),
    description: [
      "Baby Hands is a VR title released in 2018. I have contributed to the recent update for the new generation of headsets and developed a new locomotion system that enables climbing.",
    ],
  },
  {
    slug: "shadow-of-valhalla",
    title: "Shadow of Valhalla",
    category: "Unity",
    label: "Chicken Waffle · Mar 2023 to May 2024",
    media: clip("shadow-of-valhalla"),
    description: [
      "Shadow of Valhalla is a Chicken Waffle title officially released in December of 2023. My contribution to the project includes optimizing for Meta Quest headsets, updating out-of-date APIs, adding new enemies, creating a new level, improving gameplay, and general bug fixes.",
    ],
  },
  {
    slug: "particle-grid",
    title: "Audio Reactive Particle Grid",
    category: "Unity",
    label: "Personal · Jan to Feb 2023",
    media: clip("particle-grid"),
    description: [
      "This project was created as a real time audio-reactivity test and demonstration. The particle positions are affected by audio amplitudes and noise values from a 2D noise map, which is 'scrolled' through in order to create a wave-like effect.",
    ],
  },
  {
    slug: "kings-court",
    title: "King's Court VR Tower Defense",
    category: "Unity",
    label: "Personal · Dec 2022",
    media: clip("kings-court"),
    description: [
      "King's Court VR is a table-top tower defense game using AI navigation agents, XR Interaction toolkit, and custom locomotion for a fun and simple VR demo.",
    ],
  },
  {
    slug: "phyllotactic",
    title: "Phyllotactic VR Music Visualizers",
    category: "Unity",
    label: "Personal · Jan 2023",
    media: clip("phyllotactic"),
    description: [
      "This VR demo was created using phyllotactic spirals and line renderers driven by the beat of a song. The user has control over each parameter of the pattern to create infinitely customizable music visuals.",
    ],
  },
];

export const featured = portfolio
  .filter((p) => p.featured)
  .sort((a, b) => a.featured! - b.featured!);
