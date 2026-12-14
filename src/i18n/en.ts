import type { Dictionary } from "./types";

export const en: Dictionary = {
  meta: {
    siteTitle: "Rubén Muñoz Quirós — Software Engineering",
    siteDescription:
      "Personal portfolio of Rubén Muñoz Quirós, Software Engineering student at UPV (Valencia). Five engineering projects presented as vinyl records at a listening station.",
    projectTitleSuffix: "Rubén Muñoz Quirós",
    ogLocale: "en_US",
  },
  a11y: {
    skipToContent: "Skip to main content",
    primaryNav: "Primary navigation",
    languageSwitch: "Switch language",
    recordWallLabel: "Project vinyl shelf",
    recordPagerLabel: "Record navigation",
    viewSwitcherLabel: "Record sleeve views",
    turntableLabel: "Turntable playing the active project",
    backToStation: "Back to listening station",
    inspectDiscLabel: "Technical Specs — zoom into the center vinyl label",
    pauseSpin: "Pause record spin",
    resumeSpin: "Resume record spin",
    prevPlatterRecord: "Previous record on platter",
    nextPlatterRecord: "Next record on platter",
    copiedAnnouncement: "Email address copied to clipboard.",
    copyFailedAnnouncement:
      "Could not copy automatically; please use the direct email link.",
  },
  nav: {
    shelf: "Records",
    notes: "Notes",
    discography: "Discography",
    contact: "Contact",
  },
  station: {
    headline: "Software engineering, static analysis, and full-stack systems.",
    lead: "Rubén Muñoz Quirós — final-year Informatics Engineering student at UPV, eager to keep learning, take on real engineering challenges, and grow alongside strong teams.",
    nowPlayingLabel: "now playing",
    onPlatterBadge: "On platter",
    openRecord: "Open record",
    wallHeading: "Vinyl shelf",
    wallInstruction:
      "Hover any vinyl or use ←/→ to preview it on the platter; click to open its project.",
    mobileHint:
      "Use ‹ › on the platter to preview or tap any catalog card to open its project.",
    specialEditionBadge: "Special Edition",
    statusLabels: {
      publicado: "published",
      "en curso": "in progress",
      propuesta: "proposal",
    },
  },
  record: {
    backToStation: "Back to station",
    tabSideA: "Side A",
    tabSideB: "Side B",
    tabLabel: "Technical Specs",
    flipToSideA: "Turn to Side A ↺",
    flipToSideB: "Turn to Side B ↻",
    backToSleeve: "Back to sleeve",
    clickDiscHint: "Click the vinyl to zoom into technical specs",
    specsHeading: "pressing specifications",
    demoNotesHeading: "architecture notes",
    demoVideoLabel: "Project demo video",
    demoVideoFallback:
      "Could not load the demo video. You can review the architecture notes or open the repository.",
    pressingNotesHeading: "special edition notes",
    repoLink: "Repository",
    demoLink: "Package / Demo",
    openFullDiagram: "Open full-size diagram",
    noPublicLinks: "Private repository.",
    prevRecord: "Previous record",
    nextRecord: "Next record",
  },
  notes: {
    heading: "Notes · About & home studio",
    paragraphs: [
      "I am in the final stretch of my Informatics Engineering degree at UPV, driven above all by curiosity: understanding how systems work under the hood, iterating fast, and turning ideas into clean, maintainable code.",
      "I enjoy learning through side projects, tinkering with my home server, and tackling unfamiliar problems outside my comfort zone. I am looking for a team where I can bring energy, learn from experienced engineers, and keep growing every day.",
    ],
    stackHeading: "core tools",
    stackGroups: [
      {
        label: "Languages",
        items: ["TypeScript", "JavaScript", "Python", "Java", "C#", "SQL"],
      },
      {
        label: "Backend & Data",
        items: ["FastAPI", "Spring Boot", "Node.js", "Prisma ORM", "PostgreSQL", "Supabase", "H2"],
      },
      {
        label: "Frontend & Testing",
        items: ["React", "Astro", "Vitest", "pytest", "JUnit", "Playwright"],
      },
      {
        label: "Systems & CI/CD",
        items: ["Ubuntu Linux", "Docker", "GitHub Actions", "Maven", "TCP/IP", "DNS"],
      },
    ],
    studio: {
      heading: "Home Studio · Ubuntu",
      summary:
        "Self-administered local server where I practice real deployments, DNS networking, and long-lived service maintenance.",
      specs: [
        { k: "OS", v: "Ubuntu Linux" },
        { k: "Photos", v: "Self-hosted Immich" },
        { k: "Network", v: "Pi-hole (LAN DNS filtering)" },
        { k: "Practice", v: "Docker, backups & uptime" },
      ],
    },
  },
  discography: {
    heading: "Discography · Experience & education",
    columns: {
      year: "Year",
      milestone: "Milestone",
      place: "Place",
    },
    items: [
      {
        year: "2025–2026",
        milestone: "Open Source & Hackathons",
        detail:
          "2nd place at the NTT DATA × UPV Agentic Engineering Hackathon (multi-agent SDD system), published OptiQuery Linter on npm, shipped MercadITo in a 2026 hackathon, and contributed localization fixes to Super Productivity.",
        place: "GitHub / Valencia",
      },
      {
        year: "2025",
        milestone: "IT Department Intern — Ajuntament de Mislata",
        detail:
          "Diagnosed and resolved hardware, software, and network incidents for 100+ internal users under SLA constraints; preventive maintenance on Active Directory workstations.",
        place: "Valencia",
      },
      {
        year: "2023–2027",
        milestone: "B.Eng. in Informatics Engineering (Software Engineering)",
        detail:
          "Universitat Politècnica de València (UPV). Weighted GPA: 7.28 / 10.",
        place: "Valencia",
      },
    ],
    languages: {
      label: "Languages",
      value: "Spanish native · English C1 certified",
      detail: "Fluent written and spoken technical communication in both.",
    },
    courseworkToggle: "View relevant UPV coursework",
    courseworkHide: "Hide relevant UPV coursework",
    courseworkPrintHeading: "Relevant UPV coursework",
    courseworkList: [
      "Concurrency & Distributed Systems",
      "Operating Systems",
      "Computer Networks & Network Information System Technology",
      "Databases",
      "Data Structures & Algorithms",
      "Software Quality & Model-Driven Software Development",
    ],
  },
  backCover: {
    heading: "Contact",
    introBody:
      "Always happy to chat about software engineering, architecture, or interesting projects. Reach out directly by email or connect on GitHub and LinkedIn.",
    emailLabel: "Direct email",
    copyEmail: "Copy email",
    copiedEmail: "Copied",
    sendEmail: "Open email client",
    pressingCredits: "PRESSED IN VALENCIA · STEREO 33⅓ RPM · CAT.\u00A0RMQ-001–005",
    colophon: "Rubén Muñoz Quirós · Pressed in Valencia · Astro 5",
    backToTop: "Back to top",
  },
  notFound: {
    heading: "404 — This record is not on the shelf",
    body: "The address you requested does not match any pressing in this catalog.",
    backHome: "Return to listening station",
  },
};
