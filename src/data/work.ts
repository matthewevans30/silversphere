import contemplayLogo from "@/assets/partners/ContemplayLogo.webp";
import courseSwapLogo from "@/assets/partners/CourseSwapLogo.png";
import tnrLogo from "@/assets/partners/TNRLogo.png";
import dibellaLogo from "@/assets/partners/DibellaLogo.webp";
import erhLogo from "@/assets/partners/erhLogo.png";
import jakeBennettLogo from "@/assets/partners/JakeBennettLogo.png";
import highTideLogo from "@/assets/partners/HighTideLogo.svg";
import type { StaticImageData } from "next/image";

/**
 * How an image should be presented.
 * - "none"    — already framed (real browser chrome, or a pre-rendered device mockup)
 * - "browser" — synthetic browser chrome, for bare landscape screenshots
 * - "phone"   — synthetic phone bezel, for bare portrait screenshots
 */
export type Frame = "none" | "browser" | "phone";

export type Shot = {
  /** Stable id — this is what lands in the ?view= query param. */
  id: string;
  src: string;
  alt: string;
  frame: Frame;
  /** Domain shown in the synthetic address bar when frame is "browser". */
  browserUrl?: string;
  portrait?: boolean;
  /** Shown beside the image when expanded. */
  caption: string;
};

export type Beat = {
  heading: string;
  body: string;
  /** Optional technical aside for the reader who actually wants it. */
  detail?: string;
  shot?: Shot;
};

/** A named third-party deployment — used to break the rhythm for enterprise work. */
export type Deployment = {
  name: string;
  url: string;
  urlLabel: string;
  blurb: string;
  shots: Shot[];
};

export type Status = "live" | "in-development" | "concept" | "archived";

export type Project = {
  slug: string;
  name: string;
  logo: StaticImageData | null;
  url: string | null;
  urlLabel: string | null;
  status: Status;
  /** Honest one-word-ish label shown as a chip. */
  statusLabel: string;
  cover: Shot;
  kicker: string;
  tagline: string;
  /** Index-card blurb. */
  summary: string;
  /** Heading above the cover image inside the popup, so it matches the beats. */
  coverHeading?: string;
  /** Multiplier for logo height where a mark reads small at the shared size. */
  logoScale?: number;
  beats: Beat[];
  deployments?: Deployment[];
  role: string[];
  stack: string[];
  facts: { label: string; value: string }[];
};

/**
 * Defaults to the synthetic browser frame, since most shots were cropped free
 * of their chrome. Pass frame:"none" for images that already carry their own —
 * real captured chrome, or a device mockup.
 */
const shot = (
  id: string,
  src: string,
  alt: string,
  caption: string,
  opts: { frame?: Frame; portrait?: boolean; browserUrl?: string } = {},
): Shot => ({
  id,
  src,
  alt,
  caption,
  frame: opts.frame ?? "browser",
  browserUrl: opts.browserUrl,
  portrait: opts.portrait,
});

export const projects: Project[] = [
  // ───────────────────────────────────────────────────────────── ContemPlay
  {
    slug: "contemplay",
    name: "ContemPlay",
    logo: contemplayLogo,
    url: "https://contemplay.ai",
    urlLabel: "contemplay.ai",
    status: "live",
    statusLabel: "Live · Ongoing",
    kicker: "AI Product · Platform Engineering · 2.5 Years",
    tagline:
      "An AI-guided contemplation platform: a consumer product, an embeddable widget that runs inside partner sites, and a CMS where those partners upload their own images and see how their audience engaged.",
    summary:
      "Two and a half years from MVP to a platform serving two national enterprise clients. One codebase renders the consumer app and the embedded partner experience, which is why the same component tree can run inside somebody else's site.",
    coverHeading: "Where it stands today",
    cover: shot(
      "home",
      "/work/contemplay/home.webp",
      "ContemPlay homepage",
      "contemplay.ai is the consumer product, and the front door to everything else. The AI facilitator carries across every experience, whether someone lands here or meets it embedded in a partner's site. Three codebases sit behind this page: the API, the app and widget, and the CMS our enterprise clients run themselves.",
      { browserUrl: "contemplay.ai" },
    ),
    beats: [
      {
        heading: "The first version was one screen",
        body: "The original build was a single guided experience: show someone a piece of art, and have an AI facilitator walk them through noticing it — asking questions rather than explaining. Everything since has been built outward from that one interaction.",
        detail:
          "Node/Express API, Prisma against Postgres, OpenAI for the facilitator.",
        shot: shot(
          "art",
          "/work/contemplay/art.webp",
          "ContemPlay ART experience",
          "The ART experience. A painting, a facilitator, and a conversation — the interaction the whole platform grew out of.",
          { browserUrl: "contemplay.ai/art" },
        ),
      },
      {
        heading: "A product people pay for",
        body: "It became a full web product: themed experiences, saved sessions, streaks, subscriptions, and a community layer where observations can be shared once they clear a quality bar. There's no URL routing in the main app — page transitions run off one piece of shared state, which is what later made the widget possible.",
        detail:
          "Next.js on Vercel, Jotai for global state, Stripe subscriptions, Firebase auth.",
        shot: shot(
          "art-2",
          "/work/contemplay/art-2.webp",
          "ContemPlay guided session",
          "A session in progress. The facilitator guides attention rather than interpreting the work.",
          { browserUrl: "contemplay.ai/art" },
        ),
      },
      {
        heading: "Running inside partner sites",
        body: "Enterprise clients wanted the experience inside their own site, not a link away from it. So the same component tree got wrapped in a Shadow DOM, given three auth modes, and shipped as a standalone bundle a partner drops in. They pass their user context in; they get engagement insight back out.",
        detail:
          "Shared UI core built two ways — Next.js for the product, a Webpack UMD bundle for the widget. Shadow DOM isolation so partner styles can't collide.",
        shot: shot(
          "art-3",
          "/work/contemplay/art-3.webp",
          "ContemPlay experience",
          "One codebase, two delivery targets — the consumer product and the embeddable partner widget.",
          { browserUrl: "contemplay.ai/art" },
        ),
      },
      {
        heading: "Content and analytics they manage themselves",
        body: "Enterprise clients upload their own images, tag them, and order a publishing queue without going through us. They log in to a dashboard built on Mixpanel data and see how their audience actually engaged. Announcements go out on a schedule, so content keeps landing without anyone remembering to send it.",
        detail:
          "Next.js CMS on Vercel, Airtable as the authoring layer syncing one-way into Postgres, Mixpanel for engagement, scheduled cron jobs for publishing and email announcements.",
        shot: shot(
          "cms",
          "/work/contemplay/cms.webp",
          "ContemPlay enterprise CMS",
          "The CMS enterprise clients log into — upload, tag, queue, and see what their audience did with it.",
          { browserUrl: "enterprise.contemplay.ai" },
        ),
      },
    ],
    deployments: [
      {
        name: "Apartment Therapy",
        url: "https://www.apartmenttherapy.com/features/contemplay",
        urlLabel: "apartmenttherapy.com/features/contemplay",
        blurb:
          "A design-eye experience running inside Apartment Therapy's own site, under their branding and their navigation. Readers never leave the page.",
        shots: [
          shot(
            "apartment-therapy",
            "/work/contemplay/apartment-therapy.webp",
            "ContemPlay running on Apartment Therapy",
            "That's our code running on apartmenttherapy.com, inside their nav and under their brand. A reader never leaves the page they came for.",
            { browserUrl: "apartmenttherapy.com/features/contemplay" },
          ),
          shot(
            "apartment-therapy-3",
            "/work/contemplay/apartment-therapy-3.webp",
            "Apartment Therapy session",
            "A reader working through a room. Their content, their audience, our facilitator.",
            { browserUrl: "apartmenttherapy.com/features/contemplay" },
          ),
        ],
      },
      {
        name: "Homegrown National Park",
        url: "https://homegrownnationalpark.org/living-lens/",
        urlLabel: "homegrownnationalpark.org/living-lens",
        blurb:
          "Living Lens — a nature-observation experience built for a conservation nonprofit, with its own facilitator persona and a community image contribution flow.",
        shots: [
          shot(
            "living-lens",
            "/work/contemplay/living-lens.webp",
            "Living Lens on Homegrown National Park",
            "Living Lens on homegrownnationalpark.org — a different facilitator, a different brand, the same platform.",
            { browserUrl: "homegrownnationalpark.org/living-lens" },
          ),
          shot(
            "living-lens-2",
            "/work/contemplay/living-lens-2.webp",
            "Living Lens experience",
            "Observe. Connect. Restore. The experience is themed end-to-end for the client.",
            { browserUrl: "homegrownnationalpark.org/living-lens" },
          ),
        ],
      },
    ],
    role: [
      "Lead engineer across all three repositories for two and a half years — the API, the consumer app and widget, and the enterprise CMS.",
      "Built the original MVP and every layer since.",
      "Designed the Shadow-DOM widget architecture that lets one component tree serve both the standalone product and embedded partner deployments.",
      "Built the multi-tenant theming system — separate experiences each with their own branding, facilitator persona, prompt configuration, and progress flow.",
      "Built the content pipeline: Airtable authoring syncing one-way into Postgres, and a multi-stage image publish flow across two storage tiers.",
      "Integrated the AI stack — dual LLM providers, semantic search across community observations, realtime voice, and a moderation layer gating what gets surfaced publicly.",
      "Built the analytics layer — Mixpanel instrumentation per experience, feeding client-facing dashboards each partner logs into to see how their audience engaged.",
      "Built the scheduled jobs running the product's lifecycle: publishing, email announcements, streak notifications, and marketing sync.",
      "Onboarded both enterprise clients and continue as their engineering partner.",
    ],
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Node / Express",
      "Prisma",
      "Postgres",
      "OpenAI",
      "Gemini",
      "Stripe",
      "Firebase Auth",
      "Airtable",
      "Mixpanel",
      "Webpack",
      "Tailwind",
      "Vercel",
      "DigitalOcean",
    ],
    facts: [
      { label: "Years engaged", value: "2.5" },
      { label: "Repositories", value: "3" },
      { label: "Enterprise clients", value: "2" },
    ],
  },

  // ─────────────────────────────────────────────────────── Elk Ridge Homes
  {
    slug: "elk-ridge-new-homes",
    name: "Elk Ridge New Homes",
    logo: erhLogo,
    logoScale: 1.45,
    url: "https://www.elkridgenewhomes.com",
    urlLabel: "elkridgenewhomes.com",
    status: "live",
    statusLabel: "Live · Ongoing",
    kicker: "Homebuilder · Marketing Site & Owner Portal",
    tagline:
      "A fast, client-editable marketing site for a Texas homebuilder, with a homeowner warranty portal and a full lead pipeline behind it.",
    summary:
      "Two jobs in one site: sell homes to people still shopping, and serve the people who already bought one. A static front end for speed, a real API underneath for everything else.",
    coverHeading: "Fast because it's static",
    cover: shot(
      "erh-home",
      "/work/elk-ridge/home.webp",
      "Elk Ridge New Homes homepage",
      "The whole front end is a static build. Pages are generated ahead of time and served as flat files, so the site loads immediately for a buyer on their phone in a driveway, and it costs close to nothing to keep running. Everything dynamic happens behind it in the API.",
      { browserUrl: "elkridgenewhomes.com" },
    ),
    beats: [
      {
        heading: "Built to sell homes",
        body: "Floorplans, communities, spec homes, and build-on-your-lot options are all editable through a CMS, so the website admins can make customizations on their own.",
        detail:
          "Eleventy static build with Decap CMS on top. Thirteen content collections.",
        shot: shot(
          "erh-2",
          "/work/elk-ridge/home-2.webp",
          "Elk Ridge floorplans",
          "Homes and floorplans, published by the client's own team through the CMS.",
          { browserUrl: "elkridgenewhomes.com" },
        ),
      },
      {
        heading: "Found where buyers are looking",
        body: "New-home buyers search by place. Rather than hand-writing a page per city, the site generates a dedicated landing page for every county and city they build in from a single dataset — so coverage expands by editing data, not templates.",
        detail: "29+ generated location pages from one 430-line dataset.",
        shot: shot(
          "erh-3",
          "/work/elk-ridge/home-3.webp",
          "Elk Ridge communities",
          "Community and location pages — the local SEO surface, generated rather than hand-built.",
          { browserUrl: "elkridgenewhomes.com" },
        ),
      },
      {
        heading: "Every lead goes where the team already works",
        body: "General contact, realtor referrals, build-on-your-lot inquiries, exclusive offers — each writes to a database, notifies the team, syncs to their marketing list, and mirrors into the spreadsheet they actually run their day out of. Nothing about their workflow had to change.",
        detail:
          "Express + Prisma + Postgres, Zod validation, Resend, Mailchimp, and Microsoft Graph writing into their live Excel workbook.",
        shot: shot(
          "erh-4",
          "/work/elk-ridge/home-4.webp",
          "Elk Ridge contact",
          "One of six lead pipelines. Each one lands in the database, the inbox, and their spreadsheet.",
          { browserUrl: "elkridgenewhomes.com" },
        ),
      },
      {
        heading: "And it serves owners after the sale",
        body: "Homeowners log in to submit warranty requests with photos and track them through to resolution — turning what used to be a phone-tag process into something with a record.",
        detail: "Firebase auth, file upload to DigitalOcean Spaces.",
        shot: shot(
          "erh-5",
          "/work/elk-ridge/home-5.webp",
          "Elk Ridge warranty portal",
          "The authenticated homeowner side — warranty requests with photo upload and status tracking.",
          { browserUrl: "elkridgenewhomes.com" },
        ),
      },
    ],
    role: [
      "Designed and built the full marketing site, and continue to maintain and extend it.",
      "Set up the CMS across thirteen content collections so the client publishes without developer involvement.",
      "Built the location SEO system generating county and city pages from a single dataset.",
      "Built the backend API: lead capture, validation, persistence, and email notification routing across six pipelines.",
      "Built the authenticated homeowner warranty portal with photo upload.",
      "Built the internal admin views the team uses to work leads.",
      "Wired integrations that preserved their existing workflow rather than replacing it.",
      "Published machine-readable summaries of the business so both search engines and AI assistants answer questions about Elk Ridge accurately, instead of guessing from scraped page text.",
    ],
    stack: [
      "Eleventy",
      "Nunjucks",
      "SASS",
      "Decap CMS",
      "Node / Express",
      "Prisma",
      "Postgres",
      "Firebase Auth",
      "Resend",
      "Mailchimp",
      "Microsoft Graph",
      "Netlify",
    ],
    facts: [
      { label: "Location SEO pages", value: "29+" },
      { label: "CMS collections", value: "13" },
      { label: "Lead pipelines", value: "6" },
    ],
  },

  // ────────────────────────────────────────────────────────────── TruNorth
  {
    slug: "trunorth-realty",
    name: "TruNorth Realty Group",
    logo: tnrLogo,
    url: "https://trunorthrealtygroup.com",
    urlLabel: "trunorthrealtygroup.com",
    status: "live",
    statusLabel: "Live",
    kicker: "Real Estate · Brand Site & Lead Funnel",
    tagline:
      "A brand-forward site for a Houston-area brokerage, with a seamless MLS search folded in to match the rest of the site.",
    summary:
      "Buyers search every listing without leaving the site, and when something catches them, the inquiry goes straight to the agent rather than to whoever bought that lead first.",
    coverHeading: "The brand leads, not the listings",
    cover: shot(
      "tnr-home",
      "/work/trunorth/home.webp",
      "TruNorth Realty homepage",
      "Buyers pick an agent before they pick a house, so the homepage opens with the people and the brand instead of a wall of inventory. Search is one click away for anyone ready to use it, and everything on the page is built to get a visitor to the agent rather than to a listing portal.",
      { browserUrl: "trunorthrealtygroup.com" },
    ),
    beats: [
      {
        heading: "Seven areas, seven pages, on purpose",
        body: "People search for a realtor by place, not by brokerage. Each community TruNorth works has its own page with real content about living there, so those searches land on the site instead of on a national portal. It doubles as the thing that convinces a buyer this agent actually knows the area.",
        shot: shot(
          "tnr-2",
          "/work/trunorth/home-2.webp",
          "TruNorth brand story",
          "Behind the brand — the story pages that do the actual convincing.",
          { browserUrl: "trunorthrealtygroup.com" },
        ),
      },
      {
        heading: "Search that stays on the site",
        body: "Listings come from an IDX provider that normally lives on its own subdomain and looks nothing like the site around it. I restyled that layer to match the brand and served the site's own fonts, styles, and scripts across to it, so nobody has to leave to search for a home. Buyers stay in TruNorth's world from first click to inquiry, and the agent keeps the relationship instead of handing it to a portal.",
        detail:
          "IDX Broker with a full SCSS override layer, plus CORS headers so the subdomain can load first-party assets.",
        shot: shot(
          "tnr-3",
          "/work/trunorth/home-3.webp",
          "TruNorth area guides",
          "Seven area guides covering the communities they work.",
          { browserUrl: "trunorthrealtygroup.com" },
        ),
      },
      {
        heading: "Sellers start by asking what their house is worth",
        body: "That question is the highest-intent thing anyone does on the site, so it gets its own path. The request saves to the database, emails the team, and copies into the spreadsheet they track deals in. Buyer inquiries, contact forms, and mailing list signups run the same way.",
        detail: "Express + Prisma + Postgres, Resend, Google Sheets mirror.",
        shot: shot(
          "tnr-4",
          "/work/trunorth/home-4.webp",
          "TruNorth seller resources",
          "The seller funnel — the highest-intent path on the site.",
          { browserUrl: "trunorthrealtygroup.com" },
        ),
      },
    ],
    role: [
      "Built the full brand site: area guides, buyer and seller resources, reviews, and blog.",
      "Built the local SEO surface — a dedicated page per community they serve, so location searches find them directly.",
      "Integrated IDX Broker MLS search and restyled it end-to-end to match the brand.",
      "Solved cross-origin asset delivery so the IDX subdomain renders with first-party fonts and styles.",
      "Built the backend API for the home-value funnel, buyer and seller inquiries, contact, and subscriptions.",
      "Set up the CMS and wrote the guides so the team publishes their own content.",
      "Mirrored every submission into the spreadsheet workflow the team already used.",
    ],
    stack: [
      "Eleventy",
      "Nunjucks",
      "SASS",
      "Decap CMS",
      "IDX Broker",
      "Node / Express",
      "Prisma",
      "Postgres",
      "Resend",
      "Google Sheets",
      "Netlify",
    ],
    facts: [
      { label: "Area guides", value: "7" },
      { label: "Lead funnels", value: "5" },
      { label: "MLS search", value: "Fully skinned" },
    ],
  },

  // ───────────────────────────────────────────────────────────── CourseSwap
  {
    slug: "courseswap",
    name: "CourseSwap",
    logo: courseSwapLogo,
    logoScale: 1.35,
    url: "https://courseswap.org",
    urlLabel: "courseswap.org",
    status: "live",
    statusLabel: "Live",
    kicker: "EdTech · Landing Page & Product Consulting",
    tagline:
      "A launch landing page for an edtech tool that shows students which credits actually transfer — and what that's worth in tuition.",
    summary:
      "Built the marketing and landing page; advising on the product application as the team builds it out.",
    coverHeading: "Designed and built end to end",
    cover: shot(
      "cs-home",
      "/work/courseswap/home.webp",
      "CourseSwap landing page",
      "The CourseSwap landing page — hand-built, with critical CSS inlined for an immediate first paint.",
      { browserUrl: "courseswap.org" },
    ),
    beats: [
      {
        heading: "The pitch had to carry the product",
        body: "CourseSwap maps which AP exams and community-college courses genuinely transfer toward a given major at a given university, then shows what the cheaper path saves. The page had to make that legible to a stressed parent in about fifteen seconds.",
        shot: shot(
          "cs-2",
          "/work/courseswap/home-2.webp",
          "CourseSwap savings section",
          "The savings story — the part that turns an abstract idea into a dollar figure.",
          { browserUrl: "courseswap.org" },
        ),
      },
      {
        heading: "Built to show up instantly",
        body: "The page is hand-written rather than assembled out of a framework, so it appears the moment someone taps the link instead of waiting on code to download first. That matters when most of the traffic is a parent checking their phone. The product application itself is a separate React build, and my involvement there is architecture and technical direction.",
        detail: "Vanilla HTML/SCSS/JS landing; Vite + React + TypeScript app.",
        shot: shot(
          "cs-3",
          "/work/courseswap/home-3.webp",
          "CourseSwap page detail",
          "Further down the page — the explanation of how transfer credit actually works.",
          { browserUrl: "courseswap.org" },
        ),
      },
    ],
    role: [
      "Designed and built the marketing landing page end to end.",
      "Structured the page around the conversion story — the problem, how transfer credit works, and the dollar savings.",
      "Built it with critical CSS inlined and the remainder deferred for near-instant first paint.",
      "Consulting on the React application architecture and technical direction as the team builds the product.",
    ],
    stack: [
      "HTML",
      "SCSS",
      "JavaScript",
      "Vite",
      "React",
      "TypeScript",
      "Tailwind",
    ],
    facts: [
      { label: "Scope", value: "Landing page" },
      { label: "Product app", value: "Advisory" },
      { label: "Status", value: "Building" },
    ],
  },

  // ────────────────────────────────────────────────────────── DiBella Baking
  {
    slug: "dibella-baking",
    name: "DiBella Baking",
    logo: dibellaLogo,
    url: "https://dibellabaking.com",
    urlLabel: "dibellabaking.com",
    status: "live",
    statusLabel: "Live",
    kicker: "E-Commerce · WordPress to Shopify Migration",
    tagline:
      "A broken WordPress store rebuilt on Shopify for a fifth-generation Italian baking company, without losing the brand it took a century to build.",
    summary:
      "Shopify gives them a checkout that works, hosting they never have to think about, and one admin sitting alongside the other stores they already run. The team manages products and orders themselves.",
    coverHeading: "The old site was costing them orders",
    cover: shot(
      "db-home",
      "/work/dibella/home.webp",
      "DiBella Baking storefront",
      "DiBella came to us on WordPress. The site was bloated, running on deprecated plugins, and the checkout was broken, which on a store means every visitor is a lost sale. Patching it would have meant maintaining a stack already at the end of its life, so we moved them instead. This is the storefront after the move, and the look is the one their customers already knew.",
      { browserUrl: "dibellabaking.com" },
    ),
    beats: [
      {
        heading: "Rebuilt in Shopify, styled to match",
        body: "We moved every asset and every product across and rebuilt the storefront in Shopify with the same styling, so returning customers landed somewhere familiar. It loads fast, the checkout works, and buying takes a couple of taps. It also puts this store under the same umbrella as the other sites they run, so there's one place to manage all of it.",
        shot: shot(
          "db-2",
          "/work/dibella/home-2.webp",
          "DiBella Baking store",
          "Catalog and checkout the team runs themselves, on the same platform as their other stores.",
          { browserUrl: "dibellabaking.com" },
        ),
      },
    ],
    role: [
      "Migrated the store off WordPress and onto Shopify, moving all products and assets across.",
      "Rebuilt the storefront styling in Shopify so the brand carried over instead of being replaced by a stock theme.",
      "Fixed the broken checkout as part of the move, so the store could actually take orders again.",
      "Consolidated it onto the same platform as their other sites, so the team manages everything from one admin.",
    ],
    stack: ["Shopify", "Liquid", "CSS", "WordPress migration"],
    facts: [
      { label: "Platform", value: "Shopify" },
      { label: "Est.", value: "1863" },
      { label: "Generations", value: "5" },
    ],
  },

  // ────────────────────────────────────────────────────────────── EasyStayAI
  {
    slug: "easystay-ai",
    name: "EasyStayAI",
    logo: null,
    url: null,
    urlLabel: null,
    status: "archived",
    statusLabel: "Shelved · Built 2024–25",
    kicker: "AI SaaS · Own Product",
    tagline:
      "An AI assistant that answers short-term-rental guests over text, trained on each property's own house manual.",
    summary:
      "A product I built and ran myself: hosts upload a property guide, and a per-property assistant handles guest questions over SMS and iMessage without the host in the loop.",
    coverHeading: "The same twelve questions, forever",
    cover: shot(
      "es-main",
      "/work/easystay/home.webp",
      "EasyStayAI marketing site",
      "Every short-term-rental host answers the same things on repeat: the wifi password, where to park, how to check out. A host adds a property, uploads their house manual, and the system stands up an assistant trained on that document. It handles the questions from then on, and the host only hears about the ones that actually need them.",
      { browserUrl: "easystayai.com" },
    ),
    beats: [
      {
        heading: "It meets guests where they already are",
        body: "No app, no login, no portal. The assistant texts the guest before arrival and answers from then on, over real iMessage where possible and SMS otherwise. The host can read every conversation from a dashboard and step in whenever they want. Texting real phone numbers is regulated, so there's a full consent layer underneath it: per-property opt-in links, opt-out handling, and a send path that refuses to message anyone who hasn't agreed to it. That part wins no awards and it's the part most people skip.",
        detail:
          "OpenAI Assistants API for retrieval over the property doc. Twilio for SMS, Sendblue for iMessage, each with delivery-status webhooks. Bull queue on Redis for scheduled pre-arrival outreach. TCPA/A2P consent enforced at the messaging layer.",
        shot: shot(
          "es-1",
          "/work/easystay/home-2.webp",
          "EasyStayAI product page",
          "How it works, pitched to hosts who are tired of answering the same questions at eleven at night.",
          { browserUrl: "easystayai.com" },
        ),
      },
    ],
    role: [
      "Designed, built, and operated the entire product — frontend, backend, infrastructure, and billing.",
      "Built the per-property AI assistant with retrieval over each host's uploaded property document.",
      "Integrated dual messaging channels — Twilio SMS and Sendblue iMessage — with full delivery-status handling.",
      "Built the TCPA/A2P consent system enforced at the send path.",
      "Built scheduled pre-arrival outreach on a job queue.",
      "Built auth, subscription billing, and tier-based property limits.",
    ],
    stack: [
      "Next.js",
      "TypeScript",
      "Node / Express",
      "Prisma",
      "Postgres",
      "Redis",
      "Bull",
      "OpenAI",
      "Twilio",
      "Sendblue",
      "Stripe",
      "NextAuth",
      "Tailwind",
    ],
    facts: [
      { label: "Messaging channels", value: "2" },
      { label: "Role", value: "Solo build" },
      { label: "Compliance", value: "TCPA / A2P" },
    ],
  },

  // ───────────────────────────────────────────────────────────── Jake Bennett
  {
    slug: "jake-bennett-realty",
    name: "Jake Bennett Luxury Realty",
    logo: jakeBennettLogo,
    url: null,
    urlLabel: null,
    status: "concept",
    statusLabel: "Concept build",
    kicker: "Real Estate · Interaction Design",
    tagline:
      "A luxury-realty concept site built to show what the high end of a realtor's brand can look like. It won best pitch at a startup pitch night in Austin.",
    summary:
      "Not a client site. A spec build made to show what a high-end realtor site can feel like, and to prove the point in a room full of people. It took best pitch at an Austin startup pitch night.",
    coverHeading: "A brand before a business",
    cover: shot(
      "jb-main",
      "/work/jake-bennett/home.webp",
      "Jake Bennett Luxury Realty concept",
      "A concept build for a luxury real estate brand. The agent is invented, but the point is real: at the top of the market the site is the first impression, and it has to look like the kind of agent who sells those houses before anyone reads a word.",
    ),
    beats: [
      {
        heading: "Branding does the selling",
        body: "Luxury buyers judge an agent by how the whole thing looks before they judge a single listing. The typography, the photography, and the pacing are doing the work here. Everything is deliberately unhurried so the properties feel expensive, which is the opposite of how most realtor sites are built.",
        shot: shot(
          "jb-2",
          "/work/jake-bennett/home-2.webp",
          "Jake Bennett listings",
          "The listing grid. Big imagery, room to breathe, and no clutter competing with the houses.",
        ),
      },
      {
        heading: "Every path ends at contact",
        body: "A realtor site has one job, which is getting a conversation started. Listings, the agent's story, and the testimonials all funnel toward the same thing, and there's a way to reach out from anywhere on the page without hunting for it. Same principle behind the TruNorth build: the site should hand the visitor to the agent, not to a portal.",
        shot: shot(
          "jb-3",
          "/work/jake-bennett/home-3.webp",
          "Jake Bennett detail",
          "The agent story and testimonials, each ending in a way to get in touch.",
        ),
      },
    ],
    role: [
      "Designed and built the entire concept site, from brand direction through to build.",
      "Built the conversion paths — every section routes toward contacting the agent.",
      "Art-directed the imagery and listing presentation for a luxury price point.",
      "Pitched it at an Austin startup pitch night, where it won best pitch.",
    ],
    stack: ["Eleventy", "Nunjucks", "SASS", "JavaScript"],
    facts: [
      { label: "Type", value: "Spec build" },
      { label: "Austin pitch night", value: "Best pitch" },
      { label: "Focus", value: "Conversion" },
    ],
  },

  // ─────────────────────────────────────────────────────── High Tide (own brand)
  {
    slug: "high-tide-web-designs",
    name: "High Tide Web Designs",
    logo: highTideLogo,
    url: null,
    urlLabel: null,
    status: "archived",
    statusLabel: "Previous brand",
    kicker: "Agency Site · Our Own",
    tagline:
      "The agency brand that came before Silver Sphere — a full marketing site, CMS, and pricing funnel built for ourselves.",
    summary:
      "Before the focus shifted toward product and platform engineering, this was the brand. Included because building your own marketing site is the same job as building a client's.",
    coverHeading: "The brand before this one",
    cover: shot(
      "ht-main",
      "/work/high-tide/home.webp",
      "High Tide Web Designs homepage",
      "High Tide was built around custom-coded sites for small businesses: fast, hand-written, no page builders. A full marketing site with services, pricing, a five-step process, an FAQ, and a CMS-backed blog. It worked, too. Most of the clients on this page came in through it, including the one that turned into a two-and-a-half-year AI platform engagement. What changed was the work itself. Marketing sites became APIs, AI integrations, and platform engineering, and the old brand had been built to argue against the tools now doing the heavy lifting. Silver Sphere is the same practice pointed at where it actually went.",
      { browserUrl: "hightidewebdesigns.com" },
    ),
    beats: [],
    role: [
      "Designed and built the full agency site — services, pricing, process, FAQ, and portfolio.",
      "Built the CMS-backed blog and the lead capture flow.",
      "Wrote all the positioning and copy.",
    ],
    stack: ["Eleventy", "Nunjucks", "SASS", "Decap CMS", "Netlify"],
    facts: [
      { label: "Role", value: "Own brand" },
      { label: "Built", value: "2024" },
      { label: "Succeeded by", value: "Silver Sphere" },
    ],
  },

];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

/** Every expandable image for a project, in the order the lightbox steps through them. */
export function galleryFor(project: Project): Shot[] {
  return [
    project.cover,
    ...project.beats.flatMap((b) => (b.shot ? [b.shot] : [])),
    ...(project.deployments ?? []).flatMap((d) => d.shots),
  ];
}
