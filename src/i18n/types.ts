export type Locale = "es" | "en";

export interface TimelineItem {
  year: string;
  milestone: string;
  detail: string;
  place: string;
}

export interface StackGroup {
  label: string;
  items: string[];
}

export interface Dictionary {
  meta: {
    siteTitle: string;
    siteDescription: string;
    projectTitleSuffix: string;
    ogLocale: string;
  };
  a11y: {
    skipToContent: string;
    primaryNav: string;
    languageSwitch: string;
    recordWallLabel: string;
    recordPagerLabel: string;
    viewSwitcherLabel: string;
    turntableLabel: string;
    backToStation: string;
    inspectDiscLabel: string;
    pauseSpin: string;
    resumeSpin: string;
    prevPlatterRecord: string;
    nextPlatterRecord: string;
    copiedAnnouncement: string;
    copyFailedAnnouncement: string;
  };
  nav: {
    shelf: string;
    notes: string;
    discography: string;
    contact: string;
  };
  station: {
    headline: string;
    lead: string;
    nowPlayingLabel: string;
    onPlatterBadge: string;
    openRecord: string;
    wallHeading: string;
    wallInstruction: string;
    mobileHint: string;
    specialEditionBadge: string;
    statusLabels: {
      publicado: string;
      "en curso": string;
      propuesta: string;
    };
  };
  record: {
    backToStation: string;
    tabSideA: string;
    tabSideB: string;
    tabLabel: string;
    flipToSideA: string;
    flipToSideB: string;
    backToSleeve: string;
    clickDiscHint: string;
    specsHeading: string;
    demoNotesHeading: string;
    demoVideoLabel: string;
    demoVideoFallback: string;
    pressingNotesHeading: string;
    repoLink: string;
    demoLink: string;
    openFullDiagram: string;
    noPublicLinks: string;
    prevRecord: string;
    nextRecord: string;
  };
  notes: {
    heading: string;
    paragraphs: [string, string];
    stackHeading: string;
    stackGroups: StackGroup[];
    studio: {
      heading: string;
      summary: string;
      specs: { k: string; v: string }[];
    };
  };
  discography: {
    heading: string;
    columns: {
      year: string;
      milestone: string;
      place: string;
    };
    items: TimelineItem[];
    languages: {
      label: string;
      value: string;
      detail: string;
    };
    courseworkToggle: string;
    courseworkHide: string;
    courseworkPrintHeading: string;
    courseworkList: string[];
  };
  backCover: {
    heading: string;
    introBody: string;
    emailLabel: string;
    copyEmail: string;
    copiedEmail: string;
    sendEmail: string;
    pressingCredits: string;
    colophon: string;
    backToTop: string;
  };
  notFound: {
    heading: string;
    body: string;
    backHome: string;
  };
}
