(() => {
  "use strict";

  const root = document.documentElement;
  const themeButton = document.querySelector(".theme-toggle");
  const navButton = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#primary-nav");

  function setTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    root.dataset.theme = next;
    if (themeButton) {
      const label = next === "dark" ? "Switch to light theme" : "Switch to dark theme";
      themeButton.setAttribute("aria-label", label);
      themeButton.setAttribute("title", label);
    }
    try {
      localStorage.setItem("cs-theme", next);
    } catch (error) {
      // The selected theme still works for this page view without storage.
    }
  }

  if (themeButton) {
    themeButton.addEventListener("click", () => {
      setTheme(root.dataset.theme === "dark" ? "light" : "dark");
    });
    const current = root.dataset.theme === "dark" ? "dark" : "light";
    themeButton.setAttribute("aria-label", current === "dark" ? "Switch to light theme" : "Switch to dark theme");
  }

  function closeNavigation() {
    if (!navButton || !nav) return;
    nav.classList.remove("is-open");
    navButton.setAttribute("aria-expanded", "false");
    navButton.setAttribute("aria-label", "Open navigation");
  }

  if (navButton && nav) {
    navButton.addEventListener("click", () => {
      const isOpen = navButton.getAttribute("aria-expanded") === "true";
      navButton.setAttribute("aria-expanded", String(!isOpen));
      navButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
      nav.classList.toggle("is-open", !isOpen);
    });
    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeNavigation));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNavigation();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 960) closeNavigation();
    });
  }

  const lensContent = {
    security: {
      label: "01 / PROTECT",
      title: "Security belongs in the design.",
      copy: "We explore threat visibility, secure development, access boundaries and risk-informed decisions."
    },
    infrastructure: {
      label: "02 / CONNECT",
      title: "Dependability is engineered.",
      copy: "We study networks, Linux systems, identity, backup integrity and the operational paths that keep services available."
    },
    software: {
      label: "03 / ENABLE",
      title: "Useful software starts with people.",
      copy: "We build and prototype tools around real workflows, clear interfaces, maintainable logic and testable outcomes."
    },
    research: {
      label: "04 / UNDERSTAND",
      title: "Better systems begin with better questions.",
      copy: "We investigate industrial operations, systems integration and the conditions under which automation makes sense."
    }
  };

  const lensButtons = document.querySelectorAll("[data-lens]");
  const focusLabel = document.querySelector("#focus-label");
  const focusTitle = document.querySelector("#focus-title");
  const focusCopy = document.querySelector("#focus-copy");

  lensButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const content = lensContent[button.dataset.lens];
      if (!content || !focusLabel || !focusTitle || !focusCopy) return;
      lensButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      focusLabel.textContent = content.label;
      focusTitle.textContent = content.title;
      focusCopy.textContent = content.copy;
    });
  });

  const filterButtons = document.querySelectorAll("[data-filter]");
  const projectCards = Array.from(document.querySelectorAll(".project-card[data-category]"));
  const filterStatus = document.querySelector("#filter-status");

  function applyProjectFilter(filter) {
    let shown = 0;
    projectCards.forEach((card) => {
      const visible = filter === "all" || card.dataset.category === filter;
      card.hidden = !visible;
      if (visible) shown += 1;
    });
    if (filterStatus) {
      const noun = shown === 1 ? "project" : "projects";
      filterStatus.textContent = `Showing ${shown} ${filter === "all" ? "selected " : ""}${noun}`;
    }
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.dataset.filter || "all";
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      applyProjectFilter(selected);
    });
  });

  const year = document.querySelector("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Keep all cards visible when JavaScript is unavailable; filtering is progressive enhancement.
})();
