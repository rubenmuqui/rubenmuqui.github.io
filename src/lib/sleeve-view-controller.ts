export type SleeveView = "a" | "b" | "label";

/** Initializes 3-view (Side A / Side B 3D flip / Macro Galleta) sleeve controls. */
export function initSleeveViewer(): void {
  const panel = document.querySelector<HTMLElement>("[data-sleeve-panel]");
  if (!panel) return;

  const flipper = panel.querySelector<HTMLElement>("[data-flipper]");
  const jacketWrap = panel.querySelector<HTMLElement>("[data-jacket-wrap]");
  const faceA = panel.querySelector<HTMLElement>('[data-face="a"]');
  const faceB = panel.querySelector<HTMLElement>('[data-face="b"]');
  const labelZoom = panel.querySelector<HTMLElement>("[data-label-zoom]");
  const faceBTitle = faceB?.querySelector<HTMLElement>(".sleeve-title--b") ?? null;
  const faceBSubheadings = Array.from(
    faceB?.querySelectorAll<HTMLElement>(".sleeve-b-notes .kicker") ?? []
  );
  const labelTitle = labelZoom?.querySelector<HTMLElement>(".zoom-galleta__title") ?? null;
  const disc = panel.querySelector<HTMLElement>(".sleeve-extracted-disc [data-disc]");
  const spinToggle = panel.querySelector<HTMLButtonElement>("[data-panel-spin-toggle]");
  const switcherButtons = Array.from(
    panel.querySelectorAll<HTMLButtonElement>(".view-switcher [data-view-tab]")
  );
  const viewTriggers = Array.from(
    panel.querySelectorAll<HTMLButtonElement>("[data-view-tab]")
  );
  const zoomDiscBtn = panel.querySelector<HTMLButtonElement>("[data-zoom-disc]");

  let lastSleeveSide: "a" | "b" = "a";

  const syncHeadingLevel = (el: HTMLElement | null, level: 1 | 2 | null) => {
    if (!el) return;
    if (level !== null) {
      el.setAttribute("role", "heading");
      el.setAttribute("aria-level", String(level));
    } else {
      el.removeAttribute("role");
      el.removeAttribute("aria-level");
    }
  };

  const setView = (
    view: SleeveView,
    manageFocus?: "to-label" | "to-a" | "to-b",
    syncHash = true
  ) => {
    panel.dataset.view = view;
    if (view === "a" || view === "b") {
      lastSleeveSide = view;
      if (flipper) flipper.dataset.side = view;
    }

    syncHeadingLevel(faceBTitle, view === "b" ? 1 : null);
    faceBSubheadings.forEach((el) => syncHeadingLevel(el, view === "b" ? 2 : null));
    syncHeadingLevel(labelTitle, view === "label" ? 1 : null);

    switcherButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.viewTab === view));
    });

    if (jacketWrap) jacketWrap.inert = view === "label";
    if (faceA) faceA.inert = view !== "a";
    if (faceB) faceB.inert = view !== "b";
    if (labelZoom) labelZoom.inert = view !== "label";

    if (spinToggle) {
      const inactive = view === "label";
      spinToggle.dataset.inactive = inactive ? "true" : "false";
      spinToggle.tabIndex = inactive ? -1 : 0;
      spinToggle.setAttribute("aria-hidden", String(inactive));
    }

    if (syncHash) {
      const nextHash = view === "b" ? "#side-b" : view === "label" ? "#specs" : "";
      if (window.location.hash !== nextHash) {
        const nextUrl = `${window.location.pathname}${window.location.search}${nextHash}`;
        window.history.pushState(null, "", nextUrl);
      }
    }

    if (view === "b") {
      faceB?.querySelectorAll<HTMLVideoElement>("video").forEach((video) => {
        if (video.dataset.primed !== "true") {
          video.dataset.primed = "true";
          video.preload = "metadata";
          video.load();
        }
      });
    } else {
      faceB?.querySelectorAll("video").forEach((video) => video.pause());
    }

    if (manageFocus === "to-label") {
      const backBtn = labelZoom?.querySelector<HTMLButtonElement>('[data-view-tab="a"]');
      backBtn?.focus({ preventScroll: true });
    } else if (manageFocus === "to-a" || manageFocus === "to-b") {
      const targetTab = switcherButtons.find(
        (b) => b.dataset.viewTab === (manageFocus === "to-b" ? "b" : "a")
      );
      targetTab?.focus({ preventScroll: true });
    }
  };

  panel.querySelectorAll<HTMLElement>(".record-video-frame").forEach((frame) => {
    const video = frame.querySelector<HTMLVideoElement>("video");
    const errorEl = frame.querySelector<HTMLElement>("[data-video-error]");
    if (!video || !errorEl) return;

    const showFallback = () => {
      errorEl.hidden = false;
    };
    const hideFallback = () => {
      errorEl.hidden = true;
    };

    video.addEventListener("error", showFallback);
    const sources = Array.from(video.querySelectorAll("source"));
    const lastSource = sources[sources.length - 1];
    lastSource?.addEventListener("error", showFallback);
    for (const evt of ["loadedmetadata", "loadeddata", "canplay", "playing"]) {
      video.addEventListener(evt, hideFallback);
    }
  });

  const viewFromHash = (hash: string): SleeveView =>
    hash === "#side-b" ? "b" : hash === "#specs" ? "label" : "a";

  setView(viewFromHash(window.location.hash), undefined, false);

  window.addEventListener("popstate", () => {
    setView(viewFromHash(window.location.hash), undefined, false);
  });

  viewTriggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.viewTab as SleeveView | undefined;
      if (!target) return;
      const insideSwitcher = Boolean(btn.closest(".view-switcher"));
      if (btn.closest("[data-label-zoom]") && target === "a") {
        setView(lastSleeveSide, lastSleeveSide === "b" ? "to-b" : "to-a");
        return;
      }
      const manageFocus = insideSwitcher
        ? undefined
        : target === "b"
          ? "to-b"
          : target === "label"
            ? "to-label"
            : "to-a";
      setView(target, manageFocus);
    });
  });

  zoomDiscBtn?.addEventListener("click", () => {
    setView("label", "to-label");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && panel.dataset.view === "label") {
      event.preventDefault();
      setView(lastSleeveSide, lastSleeveSide === "b" ? "to-b" : "to-a");
    }
  });

  switcherButtons.forEach((btn, idx) => {
    btn.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        switcherButtons[(idx + 1) % switcherButtons.length]?.focus();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        switcherButtons[(idx - 1 + switcherButtons.length) % switcherButtons.length]?.focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        switcherButtons[0]?.focus();
      } else if (event.key === "End") {
        event.preventDefault();
        switcherButtons[switcherButtons.length - 1]?.focus();
      }
    });
  });

  if (spinToggle && disc) {
    spinToggle.addEventListener("click", () => {
      const nextSpinning = disc.dataset.spinning !== "true";
      disc.dataset.spinning = nextSpinning ? "true" : "false";
      spinToggle.textContent = nextSpinning
        ? (spinToggle.dataset.labelPause ?? "")
        : (spinToggle.dataset.labelResume ?? "");
    });
  }
}
