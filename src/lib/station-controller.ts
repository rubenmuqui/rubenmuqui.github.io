interface StationEdition {
  type: "standard" | "special";
  vinyl?: "solid" | "translucent" | "marbled" | "splatter";
  colors?: string[];
}

interface StationCatalogItem {
  slug: string;
  href: string;
  cat: string;
  year: number;
  format: string;
  shortLabel: string;
  rpm: string;
  name: string;
  spine: string;
  edition?: StationEdition;
  role: string;
  highlights: string[];
  tags: string[];
  openAriaLabel: string;
}

/** Binds turntable spin toggle, platter switcher, live preview, spine-index sync, and arrow keys. */
export function initListeningStation(): void {
  const root = document.querySelector<HTMLElement>("[data-station-root]");
  const disc = document.getElementById("station-turntable-disc");
  const toggleBtn = document.querySelector<HTMLButtonElement>(
    '[data-spin-toggle="station-turntable-disc"]'
  );

  if (!root || !disc || !toggleBtn) return;

  const catalogEl = root.querySelector<HTMLScriptElement>("[data-station-catalog]");
  let catalogList: StationCatalogItem[] = [];
  if (catalogEl?.textContent) {
    try {
      catalogList = JSON.parse(catalogEl.textContent) as StationCatalogItem[];
    } catch {
      catalogList = [];
    }
  }
  const catalogBySlug = new Map(catalogList.map((item) => [item.slug, item]));

  const discLink = root.querySelector<HTMLAnchorElement>("[data-station-disc-link]");
  const discGalleta = disc.querySelector<HTMLElement>(".vinyl-galleta");
  const discCat = disc.querySelector<HTMLElement>("[data-disc-cat]");
  const discYear = disc.querySelector<HTMLElement>("[data-disc-year]");
  const speedEl = root.querySelector<HTMLElement>("[data-turntable-speed]");
  const prevPlatterBtn = root.querySelector<HTMLButtonElement>("[data-platter-prev]");
  const nextPlatterBtn = root.querySelector<HTMLButtonElement>("[data-platter-next]");

  const linerPanel = root.querySelector<HTMLElement>("[data-liner-panel]");
  const stationCat = root.querySelector<HTMLElement>("[data-station-cat]");
  const stationTitle = root.querySelector<HTMLElement>("[data-station-title]");
  const stationRole = root.querySelector<HTMLElement>("[data-station-role]");
  const stationHighlights = root.querySelector<HTMLUListElement>("[data-station-highlights]");
  const stationTags = root.querySelector<HTMLUListElement>("[data-station-tags]");
  const stationOpen = root.querySelector<HTMLAnchorElement>("[data-station-open]");

  const wallRecords = Array.from(
    root.querySelectorAll<HTMLAnchorElement>("[data-crate-record]")
  );
  const indexItems = Array.from(
    root.querySelectorAll<HTMLLIElement>("[data-index-item]")
  );
  const indexLinks = Array.from(
    root.querySelectorAll<HTMLAnchorElement>("[data-open-record-direct]")
  );
  const liveRegion = document.getElementById("polite-announcer");
  let announceTimer: number | undefined;
  let hoverFrameId: number | undefined;

  const setSpinState = (spinning: boolean) => {
    disc.dataset.spinning = spinning ? "true" : "false";
    root.dataset.stationState = spinning ? "playing" : "paused";
    toggleBtn.textContent = spinning
      ? (toggleBtn.dataset.labelPause ?? "")
      : (toggleBtn.dataset.labelResume ?? "");
  };

  const applyRovingTabindex = (activeSlug: string) => {
    wallRecords.forEach((record) => {
      record.tabIndex = record.dataset.slug === activeSlug ? 0 : -1;
    });
  };

  const setSyncedSlug = (slug: string | null) => {
    wallRecords.forEach((record) => {
      if (slug && record.dataset.slug === slug) {
        record.dataset.synced = "true";
      } else {
        delete record.dataset.synced;
      }
    });
    indexItems.forEach((item) => {
      if (slug && item.dataset.indexItem === slug) {
        item.dataset.synced = "true";
      } else {
        delete item.dataset.synced;
      }
    });
  };

  const loadRecordOnPlatter = (slug: string) => {
    if (root.dataset.stationSlug === slug) return;
    const item = catalogBySlug.get(slug);
    if (!item) return;

    root.dataset.stationSlug = item.slug;
    const nextRpm = item.format === "single" ? "45" : "33";
    if (disc.dataset.rpm !== nextRpm) {
      disc.dataset.rpm = nextRpm;
    }
    discGalleta?.style.setProperty("--galleta-bg", item.spine);

    if (item.edition?.type === "special" && item.edition.colors?.length) {
      const c1 = item.edition.colors[0];
      const c2 = item.edition.colors[1] ?? c1;
      const c3 = item.edition.colors[2] ?? c2;
      const nextFinish = item.edition.vinyl ?? "solid";
      if (disc.dataset.edition !== "special") {
        disc.dataset.edition = "special";
      }
      if (disc.dataset.vinylFinish !== nextFinish) {
        disc.dataset.vinylFinish = nextFinish;
      }
      if (disc.style.getPropertyValue("--vinyl-c1") !== c1) {
        disc.style.setProperty("--vinyl-c1", c1);
      }
      if (disc.style.getPropertyValue("--vinyl-c2") !== c2) {
        disc.style.setProperty("--vinyl-c2", c2);
      }
      if (disc.style.getPropertyValue("--vinyl-c3") !== c3) {
        disc.style.setProperty("--vinyl-c3", c3);
      }
    } else {
      if (disc.dataset.edition !== "standard") {
        disc.dataset.edition = "standard";
      }
      if (disc.dataset.vinylFinish !== "classic") {
        disc.dataset.vinylFinish = "classic";
      }
      if (disc.style.getPropertyValue("--vinyl-c1")) {
        disc.style.removeProperty("--vinyl-c1");
      }
      if (disc.style.getPropertyValue("--vinyl-c2")) {
        disc.style.removeProperty("--vinyl-c2");
      }
      if (disc.style.getPropertyValue("--vinyl-c3")) {
        disc.style.removeProperty("--vinyl-c3");
      }
    }

    if (discCat) discCat.textContent = item.cat;
    if (discYear) discYear.textContent = `${item.year} · ${item.rpm}`;
    if (speedEl) speedEl.textContent = `${item.rpm} RPM · QUARTZ`;
    if (discLink) {
      discLink.href = item.href;
      discLink.setAttribute("aria-label", item.openAriaLabel);
    }

    linerPanel?.style.setProperty("--active-color", item.spine);
    if (stationCat) stationCat.textContent = `${item.cat} · ${item.year} · ${item.shortLabel}`;
    if (stationTitle) stationTitle.textContent = item.name;
    if (stationRole) stationRole.textContent = item.role;
    if (stationOpen) {
      stationOpen.href = item.href;
      stationOpen.setAttribute("aria-label", item.openAriaLabel);
    }

    if (stationHighlights) {
      stationHighlights.replaceChildren(
        ...item.highlights.map((text) => {
          const li = document.createElement("li");
          li.textContent = text;
          return li;
        })
      );
    }

    if (stationTags) {
      stationTags.replaceChildren(
        ...item.tags.map((tag) => {
          const li = document.createElement("li");
          li.className = "tech-chip";
          li.textContent = tag;
          return li;
        })
      );
    }

    wallRecords.forEach((record) => {
      const isCurrent = record.dataset.slug === item.slug;
      record.dataset.onPlatter = isCurrent ? "true" : "false";
      if (isCurrent) {
        record.setAttribute("aria-current", "true");
      } else {
        record.removeAttribute("aria-current");
      }
    });

    indexItems.forEach((entry) => {
      entry.dataset.onPlatter = entry.dataset.indexItem === item.slug ? "true" : "false";
    });

    applyRovingTabindex(item.slug);
  };

  if (root.dataset.stationSlug) {
    applyRovingTabindex(root.dataset.stationSlug);
  }

  toggleBtn.addEventListener("click", () => {
    setSpinState(disc.dataset.spinning !== "true");
  });

  const stepPlatter = (delta: number) => {
    if (catalogList.length === 0) return;
    const currentIdx = catalogList.findIndex((item) => item.slug === root.dataset.stationSlug);
    const startIdx = currentIdx >= 0 ? currentIdx : 0;
    const nextItem = catalogList[(startIdx + delta + catalogList.length) % catalogList.length];
    if (nextItem) {
      loadRecordOnPlatter(nextItem.slug);
      if (liveRegion) {
        window.clearTimeout(announceTimer);
        liveRegion.textContent = "";
        announceTimer = window.setTimeout(() => {
          liveRegion.textContent = `${nextItem.name} — ${nextItem.cat}, ${nextItem.rpm} RPM`;
        }, 50);
      }
    }
  };

  prevPlatterBtn?.addEventListener("click", () => stepPlatter(-1));
  nextPlatterBtn?.addEventListener("click", () => stepPlatter(1));

  const scheduleHoverPlatterLoad = (slug: string) => {
    if (hoverFrameId !== undefined) {
      window.cancelAnimationFrame(hoverFrameId);
    }
    hoverFrameId = window.requestAnimationFrame(() => {
      hoverFrameId = undefined;
      loadRecordOnPlatter(slug);
    });
  };

  wallRecords.forEach((record, idx) => {
    const slug = record.dataset.slug;
    if (slug) {
      record.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "mouse") return;
        setSyncedSlug(slug);
        scheduleHoverPlatterLoad(slug);
      });
      record.addEventListener("pointerleave", () => {
        setSyncedSlug(null);
      });
      record.addEventListener("focus", () => {
        setSyncedSlug(slug);
        loadRecordOnPlatter(slug);
      });
      record.addEventListener("blur", () => {
        setSyncedSlug(null);
      });
    }

    record.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        wallRecords[(idx + 1) % wallRecords.length]?.focus();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        wallRecords[(idx - 1 + wallRecords.length) % wallRecords.length]?.focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        wallRecords[0]?.focus();
      } else if (event.key === "End") {
        event.preventDefault();
        wallRecords[wallRecords.length - 1]?.focus();
      }
    });
  });

  indexItems.forEach((entry, idx) => {
    const slug = entry.dataset.indexItem;
    if (!slug) return;
    entry.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      setSyncedSlug(slug);
      scheduleHoverPlatterLoad(slug);
    });
    entry.addEventListener("pointerleave", () => {
      setSyncedSlug(null);
    });
    entry.addEventListener("focusin", () => {
      setSyncedSlug(slug);
      loadRecordOnPlatter(slug);
    });
    entry.addEventListener("focusout", () => {
      setSyncedSlug(null);
    });

    const directLink = entry.querySelector<HTMLAnchorElement>("[data-open-record-direct]");
    directLink?.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        indexLinks[(idx + 1) % indexLinks.length]?.focus();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        indexLinks[(idx - 1 + indexLinks.length) % indexLinks.length]?.focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        indexLinks[0]?.focus();
      } else if (event.key === "End") {
        event.preventDefault();
        indexLinks[indexLinks.length - 1]?.focus();
      }
    });
  });
}
