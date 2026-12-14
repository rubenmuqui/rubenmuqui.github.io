import type { Dictionary } from "./types";

export const es: Dictionary = {
  meta: {
    siteTitle: "Rubén Muñoz Quirós — Ingeniería del Software",
    siteDescription:
      "Portfolio personal de Rubén Muñoz Quirós, estudiante de Ingeniería Informática en la UPV. Cinco proyectos presentados como discos de vinilo en una estación de escucha.",
    projectTitleSuffix: "Rubén Muñoz Quirós",
    ogLocale: "es_ES",
  },
  a11y: {
    skipToContent: "Saltar al contenido principal",
    primaryNav: "Navegación principal",
    languageSwitch: "Cambiar idioma",
    recordWallLabel: "Estantería de vinilos de proyectos",
    recordPagerLabel: "Navegación entre discos",
    viewSwitcherLabel: "Vistas del disco",
    turntableLabel: "Tocadiscos con el proyecto activo",
    backToStation: "Volver a la estación de escucha",
    inspectDiscLabel: "Ficha técnica — hacer zoom al centro del vinilo",
    pauseSpin: "Pausar giro del disco",
    resumeSpin: "Reanudar giro del disco",
    prevPlatterRecord: "Disco anterior en el plato",
    nextPlatterRecord: "Siguiente disco en el plato",
    copiedAnnouncement: "Correo electrónico copiado al portapapeles.",
    copyFailedAnnouncement:
      "No se pudo copiar automáticamente; usa el enlace de correo.",
  },
  nav: {
    shelf: "Vinilos",
    notes: "Notas",
    discography: "Discografía",
    contact: "Contacto",
  },
  station: {
    headline: "Ingeniería del software, análisis estático y sistemas full-stack.",
    lead: "Rubén Muñoz Quirós — estudiante de último curso de Ingeniería Informática en la UPV, con muchas ganas de aprender, asumir retos reales y seguir creciendo como ingeniero de software.",
    nowPlayingLabel: "sonando ahora",
    onPlatterBadge: "En el plato",
    openRecord: "Abrir disco",
    wallHeading: "Estantería de prensajes",
    wallInstruction:
      "Pasa por cualquier vinilo o usa ←/→ para previsualizarlo en el plato; pulsa para abrir el proyecto.",
    mobileHint:
      "Usa ‹ › en el plato para previsualizar o pulsa cualquier ficha para abrir el proyecto.",
    specialEditionBadge: "Edición especial",
    statusLabels: {
      publicado: "publicado",
      "en curso": "en curso",
      propuesta: "propuesta",
    },
  },
  record: {
    backToStation: "Volver a la estación",
    tabSideA: "Cara A",
    tabSideB: "Cara B",
    tabLabel: "Ficha técnica",
    flipToSideA: "Girar a Cara A ↺",
    flipToSideB: "Girar a Cara B ↻",
    backToSleeve: "Volver a la funda",
    clickDiscHint: "Pulsa el vinilo para hacer zoom a la ficha técnica",
    specsHeading: "ficha técnica de prensaje",
    demoNotesHeading: "notas de arquitectura",
    demoVideoLabel: "Vídeo demo del proyecto",
    demoVideoFallback:
      "No se pudo cargar el vídeo demo. Puedes revisar las notas de arquitectura o abrir el repositorio.",
    pressingNotesHeading: "notas de edición especial",
    repoLink: "Repositorio",
    demoLink: "Paquete / Demo",
    openFullDiagram: "Abrir diagrama completo",
    noPublicLinks: "Proyecto privado.",
    prevRecord: "Disco anterior",
    nextRecord: "Siguiente disco",
  },
  notes: {
    heading: "Notas · Sobre mí y mi entorno",
    paragraphs: [
      "Estoy en la recta final de Ingeniería Informática en la UPV y lo que más me motiva es aprender de verdad: entender cómo funcionan las cosas por debajo, equivocarme rápido y convertir ideas en código limpio que se pueda mantener con gusto.",
      "Disfruto experimentando con proyectos propios, toquiteando mi servidor en casa y enfrentándome a problemas nuevos fuera de mi zona de confort. Busco un entorno donde aportar energía, aprender de gente con más experiencia y seguir desarrollándome cada día.",
    ],
    stackHeading: "herramientas habituales",
    stackGroups: [
      {
        label: "Lenguajes",
        items: ["TypeScript", "JavaScript", "Python", "Java", "C#", "SQL"],
      },
      {
        label: "Backend y datos",
        items: ["FastAPI", "Spring Boot", "Node.js", "Prisma ORM", "PostgreSQL", "Supabase", "H2"],
      },
      {
        label: "Frontend y tests",
        items: ["React", "Astro", "Vitest", "pytest", "JUnit", "Playwright"],
      },
      {
        label: "Sistemas y CI/CD",
        items: ["Ubuntu Linux", "Docker", "GitHub Actions", "Maven", "TCP/IP", "DNS"],
      },
    ],
    studio: {
      heading: "Estudio doméstico · Ubuntu",
      summary:
        "Servidor propio en la red local donde pruebo despliegues reales, automatización y gestión de servicios sin depender de terceros.",
      specs: [
        { k: "Sistema", v: "Ubuntu Linux" },
        { k: "Fotos", v: "Immich autogestionado" },
        { k: "Red", v: "Pi-hole (filtrado DNS LAN)" },
        { k: "Práctica", v: "Docker, copias y mantenimiento continuo" },
      ],
    },
  },
  discography: {
    heading: "Discografía · Recorrido y formación",
    columns: {
      year: "Año",
      milestone: "Hito",
      place: "Lugar",
    },
    items: [
      {
        year: "2025–2026",
        milestone: "Código abierto y hackathons",
        detail:
          "2.º puesto en el Hackathon de Ingeniería Agéntica NTT DATA × UPV (sistema SDD multiagente), publicación de OptiQuery Linter en npm, MercadITo en hackathon 2026 y localización en Super Productivity.",
        place: "GitHub / Valencia",
      },
      {
        year: "2025",
        milestone: "Prácticas en Departamento IT — Ajuntament de Mislata",
        detail:
          "Resolución de incidencias de hardware, software y red para más de 100 usuarios internos bajo SLA; mantenimiento preventivo en estaciones Active Directory.",
        place: "Valencia",
      },
      {
        year: "2023–2027",
        milestone: "Grado en Ingeniería Informática (Ingeniería del Software)",
        detail:
          "Universitat Politècnica de València (UPV). Nota media ponderada: 7,28 / 10.",
        place: "Valencia",
      },
    ],
    languages: {
      label: "Idiomas",
      value: "Español nativo · Inglés C1 certificado",
      detail: "Comunicación técnica fluida oral y escrita en ambos idiomas.",
    },
    courseworkToggle: "Ver asignaturas relevantes de la UPV",
    courseworkHide: "Ocultar asignaturas relevantes de la UPV",
    courseworkPrintHeading: "Asignaturas relevantes de la UPV",
    courseworkList: [
      "Concurrencia y Sistemas Distribuidos",
      "Sistemas Operativos",
      "Redes de Computadores y Tecnología de Sistemas de Información en Red",
      "Bases de Datos",
      "Estructuras de Datos y Algoritmos",
      "Calidad del Software y Desarrollo Dirigido por Modelos",
    ],
  },
  backCover: {
    heading: "Contacto",
    introBody:
      "Si quieres comentar un proyecto, arquitectura de software o cualquier oportunidad de ingeniería, escríbeme directamente por correo o encuéntrame en GitHub y LinkedIn.",
    emailLabel: "Correo directo",
    copyEmail: "Copiar correo",
    copiedEmail: "Copiado",
    sendEmail: "Abrir cliente de correo",
    pressingCredits: "EDITADO EN VALENCIA · ESTÉREO 33⅓ RPM · CAT.\u00A0RMQ-001–005",
    colophon: "Rubén Muñoz Quirós · Prensado en Valencia · Astro 5",
    backToTop: "Volver arriba",
  },
  notFound: {
    heading: "404 — Este disco no está en el estante",
    body: "La dirección que buscas no corresponde a ningún prensaje de este catálogo.",
    backHome: "Volver a la estación",
  },
};
