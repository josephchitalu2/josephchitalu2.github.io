(() => {
  "use strict";

  const root = document.documentElement;
  const themeButton = document.querySelector(".theme-toggle");
  const paletteButton = document.querySelector(".palette-toggle");
  const navButton = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#primary-nav");
  const palettes = [
    { key: "cobalt", label: "COBALT", name: "Cobalt" },
    { key: "aurora", label: "AURORA", name: "Aurora" },
    { key: "violet", label: "VIOLET", name: "Violet" },
    { key: "ember", label: "EMBER", name: "Ember" }
  ];

  function updatePaletteControl(key) {
    if (!paletteButton) return;
    const palette = palettes.find((item) => item.key === key) || palettes[0];
    const label = `Shift accent palette. Current palette: ${palette.name}. Activate to move to the next palette.`;
    paletteButton.setAttribute("aria-label", label);
    paletteButton.setAttribute("title", `Accent palette: ${palette.name}. Click to shift.`);
    const name = paletteButton.querySelector(".palette-name");
    if (name) name.textContent = palette.label;
  }

  function setPalette(key, animate = true) {
    const next = palettes.some((item) => item.key === key) ? key : "cobalt";
    root.dataset.palette = next;
    updatePaletteControl(next);
    if (paletteButton && animate) {
      paletteButton.classList.remove("is-shifting");
      void paletteButton.offsetWidth;
      paletteButton.classList.add("is-shifting");
      window.setTimeout(() => paletteButton.classList.remove("is-shifting"), 720);
    }
    try { localStorage.setItem("cs-palette", next); }
    catch (error) { /* The palette still changes for this page view. */ }
  }

  if (paletteButton) {
    updatePaletteControl(root.dataset.palette || "cobalt");
    paletteButton.addEventListener("click", () => {
      const currentIndex = palettes.findIndex((item) => item.key === root.dataset.palette);
      const next = palettes[(currentIndex + 1 + palettes.length) % palettes.length];
      setPalette(next.key);
    });
  }

  function setTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    root.dataset.theme = next;
    if (themeButton) {
      const label = next === "dark" ? "Switch to light theme" : "Switch to dark theme";
      themeButton.setAttribute("aria-label", label);
      themeButton.setAttribute("title", label);
    }
    try { localStorage.setItem("cs-theme", next); }
    catch (error) { /* The selected theme still works for this page view. */ }
  }

  if (themeButton) {
    themeButton.addEventListener("click", () => {
      setTheme(root.dataset.theme === "dark" ? "light" : "dark");
    });
    const current = root.dataset.theme === "dark" ? "dark" : "light";
    themeButton.setAttribute("aria-label", current === "dark" ? "Switch to light theme" : "Switch to dark theme");
  }

  /* Reading progress and active navigation state. */
  const progressBar = document.querySelector("#scroll-progress-bar");
  let progressFrame = 0;
  function updateReadingProgress() {
    progressFrame = 0;
    if (!progressBar) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    progressBar.style.transform = `scaleX(${progress})`;
  }
  function requestProgressUpdate() {
    if (!progressFrame) progressFrame = window.requestAnimationFrame(updateReadingProgress);
  }
  window.addEventListener("scroll", requestProgressUpdate, { passive: true });
  window.addEventListener("resize", requestProgressUpdate, { passive: true });
  requestProgressUpdate();

  const sectionLinks = Array.from(document.querySelectorAll('.primary-nav a[href^="#"]'));
  const sectionTargets = sectionLinks
    .map((link) => ({ link, target: document.getElementById(link.getAttribute("href").slice(1)) }))
    .filter((item) => item.target);
  if ("IntersectionObserver" in window && sectionTargets.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      const current = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top))[0];
      if (!current) return;
      sectionTargets.forEach(({ link, target }) => {
        const active = target === current.target;
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
        link.classList.toggle("is-current", active);
      });
    }, { rootMargin: "-28% 0px -62% 0px", threshold: 0 });
    sectionTargets.forEach(({ target }) => sectionObserver.observe(target));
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

  /* Hero focus selector: the copy and the matching system node move together. */
  const lensContent = {
    security: {
      label: "01 / PROTECT",
      title: "Security belongs in the design.",
      copy: "We explore threat visibility, secure development, access boundaries and risk-informed decisions.",
      node: "node-security"
    },
    infrastructure: {
      label: "02 / CONNECT",
      title: "Dependability is engineered.",
      copy: "We study networks, Linux systems, identity, backup integrity and the operational paths that keep services available.",
      node: "node-infra"
    },
    software: {
      label: "03 / ENABLE",
      title: "Useful software starts with people.",
      copy: "We build and prototype tools around real workflows, clear interfaces, maintainable logic and testable outcomes.",
      node: "node-business"
    },
    research: {
      label: "04 / UNDERSTAND",
      title: "Better systems begin with better questions.",
      copy: "We investigate industrial operations, systems integration and the conditions under which automation makes sense.",
      node: "node-research"
    }
  };
  const lensButtons = Array.from(document.querySelectorAll("[data-lens]"));
  const focusLabel = document.querySelector("#focus-label");
  const focusTitle = document.querySelector("#focus-title");
  const focusCopy = document.querySelector("#focus-copy");
  const studioConsole = document.querySelector(".studio-console");

  function setActiveLens(key, animate) {
    const content = lensContent[key];
    if (!content || !focusLabel || !focusTitle || !focusCopy) return;
    lensButtons.forEach((button) => {
      const active = button.dataset.lens === key;
      button.setAttribute("aria-pressed", String(active));
    });
    if (studioConsole) {
      studioConsole.dataset.lens = key;
      studioConsole.querySelectorAll(".system-visual .node").forEach((node) => {
        node.classList.toggle("is-active", node.classList.contains(content.node));
      });
      if (animate) {
        studioConsole.classList.remove("is-activating");
        void studioConsole.offsetWidth;
        studioConsole.classList.add("is-activating");
        window.setTimeout(() => studioConsole.classList.remove("is-activating"), 800);
      }
    }
    focusLabel.textContent = content.label;
    focusTitle.textContent = content.title;
    focusCopy.textContent = content.copy;
  }

  lensButtons.forEach((button) => {
    button.addEventListener("click", () => setActiveLens(button.dataset.lens, true));
  });
  if (lensButtons.length) setActiveLens("security", false);

  /* A bounded Linux tour. It displays preset examples; it never executes shell input. */
  const terminalExamples = {
    "uname -s": "Linux",
    "cat /etc/os-release": "NAME=\"EndeavourOS\"\nID=endeavouros\nBASED_ON=Arch Linux",
    "ls ~/projects": "chitalu-cyber-lab/\nchitalu-enterprise-network-lab/\nchitalu-systems-resilience-lab/\nchitalu-industrial-research/\npapino-chilenje/",
    "man 7 linux": "Linux is a Unix-like, open-source kernel.\nIt supports a wide range of hardware and system architectures.\nRead the manual. Inspect the system. Understand the boundary."
  };
  const terminalButtons = Array.from(document.querySelectorAll("[data-terminal-command]"));
  const terminalCommand = document.querySelector("#terminal-command");
  const terminalOutput = document.querySelector("#terminal-output");

  function runTerminalExample(command) {
    if (!Object.prototype.hasOwnProperty.call(terminalExamples, command) || !terminalCommand || !terminalOutput) return;
    terminalCommand.textContent = command;
    terminalOutput.textContent = terminalExamples[command];
    terminalOutput.classList.remove("is-updating");
    void terminalOutput.offsetWidth;
    terminalOutput.classList.add("is-updating");
    terminalButtons.forEach((button) => {
      const active = button.dataset.terminalCommand === command;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  terminalButtons.forEach((button) => {
    button.addEventListener("click", () => runTerminalExample(button.dataset.terminalCommand));
  });
  if (terminalButtons.length) runTerminalExample("uname -s");

  /* Project catalogue: category counts and visible result text are derived from the cards. */
  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
  const projectCards = Array.from(document.querySelectorAll(".project-card[data-category]"));
  const filterStatus = document.querySelector("#filter-status");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Reveal page sections as they enter view; content stays visible without JS or with reduced motion. */
  const revealItems = Array.from(document.querySelectorAll("[data-reveal]"));
  if (!reducedMotion && "IntersectionObserver" in window && revealItems.length) {
    root.classList.add("motion-ready");
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -48px 0px" });

    revealItems.forEach((item) => {
      const delay = Math.min(4, Math.max(0, Number(item.dataset.revealDelay) || 0));
      item.style.setProperty("--reveal-delay", `${delay * 85}ms`);
      revealObserver.observe(item);
    });
  }

  let filterRevision = 0;

  /* Subtle pointer spotlight and restrained tilt on devices with a fine pointer. */
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer && !reducedMotion) {
    projectCards.forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const bounds = card.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        const x = Math.min(100, Math.max(0, ((event.clientX - bounds.left) / bounds.width) * 100));
        const y = Math.min(100, Math.max(0, ((event.clientY - bounds.top) / bounds.height) * 100));
        const tiltX = ((x - 50) / 50) * 1.15;
        const tiltY = ((50 - y) / 50) * 1.15;
        card.style.setProperty("--pointer-x", `${x}%`);
        card.style.setProperty("--pointer-y", `${y}%`);
        card.style.setProperty("--tilt-x", `${tiltX.toFixed(2)}deg`);
        card.style.setProperty("--tilt-y", `${tiltY.toFixed(2)}deg`);
        card.classList.add("is-pointer-active", "is-tilting");
      });
      card.addEventListener("pointerleave", () => {
        card.classList.remove("is-pointer-active", "is-tilting");
        card.style.removeProperty("--tilt-x");
        card.style.removeProperty("--tilt-y");
      });
    });
  }

  function countProjects(filter) {
    return projectCards.filter((card) => filter === "all" || card.dataset.category === filter).length;
  }

  filterButtons.forEach((button) => {
    const key = button.dataset.filter || "all";
    const count = button.querySelector("[data-count-for]");
    if (count) count.textContent = String(countProjects(key));
  });

  function applyProjectFilter(filter) {
    const revision = ++filterRevision;
    const visibleCount = countProjects(filter);
    const categoryLabel = filter === "all" ? "selected" : filter;
    if (filterStatus) {
      const noun = visibleCount === 1 ? "project" : "projects";
      filterStatus.textContent = filter === "all"
        ? `Showing all ${visibleCount} ${noun}`
        : `Showing ${visibleCount} ${categoryLabel} ${noun}`;
    }

    projectCards.forEach((card) => {
      const shouldShow = filter === "all" || card.dataset.category === filter;
      if (shouldShow) {
        card.hidden = false;
        card.classList.remove("is-filtering-out", "is-filtering-in");
        if (!reducedMotion) {
          requestAnimationFrame(() => {
            if (revision !== filterRevision || card.hidden) return;
            card.classList.add("is-filtering-in");
            window.setTimeout(() => card.classList.remove("is-filtering-in"), 280);
          });
        }
      } else if (card.hidden) {
        card.classList.remove("is-filtering-out", "is-filtering-in");
      } else if (reducedMotion) {
        card.hidden = true;
      } else {
        card.classList.remove("is-filtering-in");
        card.classList.add("is-filtering-out");
        window.setTimeout(() => {
          if (revision !== filterRevision) return;
          card.hidden = true;
          card.classList.remove("is-filtering-out");
        }, 210);
      }
    });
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

  /* One reusable, keyboard-accessible project brief for every portfolio card. */
  const projectBriefs = {
    papino: {
      code: "CS / 001", category: "Applied business systems", title: "Papino Chilenje",
      summary: "A digital storefront and operational platform shaped around a real family-business workflow: product information, customer requests and day-to-day administration.",
      state: "Active development. The site and supporting systems are evolving through small, reviewable changes.",
      focus: "Cloudflare Workers, D1 data storage, storefront UX, catalogue management and operational workflows.",
      evidence: "A hosted storefront and a public source repository. Current implementation and changes can be inspected directly.",
      boundaries: "Not presented as a finished enterprise commerce platform. Availability and feature coverage should be checked on the live site.",
      primaryUrl: "https://papino-chilenje.chitalu-zm.workers.dev/", primaryLabel: "Open current site",
      secondaryUrl: "https://github.com/josephchitalu2/papino-chilenje", secondaryLabel: "Source repository"
    },
    inventory: {
      code: "CS / 002", category: "Business application engineering", title: "Inventory Management System",
      summary: "A local Python and SQLite inventory application with repository and service layers, weighted stock, role checks, stock movement history and CSV reporting.",
      state: "Working local application. The project is maintained in a separate source repository.",
      focus: "Stock records, role-aware operations, weighted quantities, movement history and export workflows.",
      evidence: "Public source repository and a downloadable CLI snapshot in the portfolio repository.",
      boundaries: "A local application, not a hosted multi-branch inventory service. Verified backup/restore and broader test coverage remain planned improvements.",
      primaryUrl: "https://github.com/josephchitalu2/INVENTORY-MANAGEMENT-SYSTEM-", primaryLabel: "Explore repository",
      secondaryUrl: "https://github.com/josephchitalu2/josephchitalu2.github.io/blob/main/downloads/ims.py", secondaryLabel: "Downloadable source snapshot"
    },
    "cyber-lab": {
      code: "CS / 003", category: "Security engineering", title: "Chitalu Cyber Lab",
      summary: "A modular security engineering workbench for attack-surface visibility, threat intelligence, TLS posture, cloud configuration checks, risk scoring and security telemetry.",
      state: "Working toolset with an automated test suite. Individual modules have their own operational boundaries.",
      focus: "Python tooling, SQLite baselines, threat-feed context, Elastic Common Schema output, cryptographic posture and cloud configuration review.",
      evidence: "Public source repository, engineering standards, documentation and repository test workflow.",
      boundaries: "A development and learning workbench, not a continuously staffed SOC or a substitute for a dedicated production security platform.",
      primaryUrl: "https://github.com/josephchitalu2/chitalu-cyber-lab", primaryLabel: "Explore repository"
    },
    "security-ops": {
      code: "CS / 004", category: "Detection engineering", title: "Chitalu Security Operations",
      summary: "A Python replay exercise that turns fictional sign-in events into reviewable cases while retaining source event references.",
      state: "Working offline demonstration with synthetic input fixtures and a documented test command.",
      focus: "Event parsing, duplicate and malformed record handling, detection grouping, traceable source IDs and reviewable case output.",
      evidence: "Runnable CLI example, synthetic JSON Lines fixture, tests and architecture documentation.",
      boundaries: "Batch replay of fictional data. Live endpoint collection, SIEM integrations, an incident workspace and automated response are future work.",
      primaryUrl: "https://github.com/josephchitalu2/chitalu-security-operations", primaryLabel: "Explore repository"
    },
    chap: {
      code: "CS / 005", category: "Digital safety and education", title: "CHAP Platform",
      summary: "A cyber-awareness experience with short lessons, quizzes, scam challenges and incident guidance.",
      state: "Hosted demonstration with source and feature documentation.",
      focus: "Practical digital safety education, quiz progress and an encrypted browser-local vault using Web Crypto.",
      evidence: "Live demonstration, project source and walkthrough documentation.",
      boundaries: "The vault is browser-local; this is not a hosted cloud password manager. A hosted demo does not imply a formal security certification.",
      primaryUrl: "https://chap-platform.chitalu-zm.workers.dev/", primaryLabel: "Open demonstration",
      secondaryUrl: "https://github.com/josephchitalu2/josephchitalu2.github.io/tree/main/cyber-hygiene", secondaryLabel: "Source and guide"
    },
    "network-lab": {
      code: "CS / 006", category: "Enterprise infrastructure", title: "Enterprise Network Lab",
      summary: "A reproducible IPv4 lab for requirements-led subnet allocation and explainable, default-deny segmentation policy simulation.",
      state: "Implementation is in a draft pull request and is awaiting review; the default branch is not the release of that implementation.",
      focus: "Subnet planning, segmentation rules, synthetic traffic evaluation, deterministic output and testable network design decisions.",
      evidence: "Draft implementation review and planned automated checks.",
      boundaries: "Uses synthetic addressing and traffic. It does not configure devices, scan real networks or prove that a deployed network is secure.",
      primaryUrl: "https://github.com/josephchitalu2/chitalu-enterprise-network-lab/pull/1", primaryLabel: "Review implementation"
    },
    "resilience-lab": {
      code: "CS / 007", category: "Identity and recoverability", title: "Systems Resilience Lab",
      summary: "An offline lab for explainable access reviews and hash-verified backup and restore exercises.",
      state: "Working foundation is in a draft pull request awaiting review. Infrastructure automation and monitoring are documentation scaffolds.",
      focus: "Least privilege, access review evidence, bounded archive handling, hash verification and safe restore behaviour.",
      evidence: "Draft implementation review, test instructions and engineering principles.",
      boundaries: "Synthetic accounts and files only. The lab does not claim a deployed identity service, monitoring stack or production recovery operation.",
      primaryUrl: "https://github.com/josephchitalu2/chitalu-systems-resilience-lab/pull/1", primaryLabel: "Review implementation"
    },
    "industrial-research": {
      code: "CS / 008", category: "Industrial systems research", title: "Chitalu Industrial Research",
      summary: "A research programme examining industrial operations, systems integration, autonomous systems and industrial cybersecurity, with an initial Zambia–Germany perspective.",
      state: "Programme establishment. Public materials describe research scope and protocols, not completed field investigations.",
      focus: "Operational reality, industrial IT/OT, automation suitability, reliability, maintainability, safety and lifecycle cost.",
      evidence: "Public research portal, repository documentation and draft study designs.",
      boundaries: "No industrial partner, site access, completed field assessment or independent research review is claimed.",
      primaryUrl: "https://github.com/josephchitalu2/chitalu-industrial-research", primaryLabel: "Explore research programme"
    },
    "zesco-load-track": {
      code: "CS / 009", category: "Energy use modelling", title: "ZescoLoad-Track",
      summary: "A browser-based household load simulator with appliance controls, inverter headroom, battery runtime estimates and portable profiles.",
      state: "Working browser demonstration with local profile and export functionality.",
      focus: "Interactive load scenarios, estimated runtime, appliance state changes and JSON/CSV profile exchange.",
      evidence: "Hosted simulator, source code, README and local model checks.",
      boundaries: "An educational model, not electrical design advice, a protection study or a safety assessment. Real installations require qualified engineering.",
      primaryUrl: "https://josephchitalu2.github.io/zesco-load-track/", primaryLabel: "Open simulator",
      secondaryUrl: "https://github.com/josephchitalu2/josephchitalu2.github.io/tree/main/zesco-load-track", secondaryLabel: "Source code"
    },
    "business-automation": {
      code: "CS / 010", category: "Business process engineering", title: "Chitalu Business Automation",
      summary: "An architecture and API proposal for customer credit, repayment reconciliation, cash closing, expense approvals and follow-up workflows.",
      state: "Design baseline. The application has not yet been implemented.",
      focus: "Domain boundaries, transaction consistency, role-based workflows, audit history and recoverability.",
      evidence: "Public architecture, API proposal, delivery plan and first-slice walkthrough.",
      boundaries: "No running application endpoints, production records or deployed financial workflows are claimed.",
      primaryUrl: "https://github.com/josephchitalu2/chitalu-business-automation", primaryLabel: "Explore design repository"
    },
    "analysis-lab": {
      code: "CS / 011", category: "Malware analysis and reverse engineering", title: "Chitalu Analysis Lab",
      summary: "An offline static triage exercise that records hashes, entropy, coarse file signatures and bounded strings from benign fixtures.",
      state: "Working offline tool with synthetic tests and documented lab procedures.",
      focus: "Evidence intake, SHA-256, file metadata, entropy, bounded string extraction and reproducible reporting.",
      evidence: "Source code, benign training examples, sample report and automated tests.",
      boundaries: "Does not execute samples, validate a VM boundary or issue malware verdicts. Only benign exercises are included.",
      primaryUrl: "https://github.com/josephchitalu2/chitalu-analysis-lab", primaryLabel: "Explore lab"
    }
  };

  const dialog = document.querySelector("#project-dialog");
  const dialogClose = document.querySelector("#project-dialog-close");
  const dialogFields = {
    kicker: document.querySelector("#project-dialog-kicker"),
    category: document.querySelector("#project-dialog-category"),
    title: document.querySelector("#project-dialog-title"),
    summary: document.querySelector("#project-dialog-summary"),
    state: document.querySelector("#project-dialog-state"),
    focus: document.querySelector("#project-dialog-focus"),
    evidence: document.querySelector("#project-dialog-evidence"),
    boundaries: document.querySelector("#project-dialog-boundaries"),
    primary: document.querySelector("#project-dialog-primary"),
    secondary: document.querySelector("#project-dialog-secondary")
  };
  let lastDialogTrigger = null;

  function setLink(link, url, label) {
    if (!link) return;
    if (!url) {
      link.hidden = true;
      link.removeAttribute("href");
      return;
    }
    link.hidden = false;
    link.href = url;
    link.querySelector("span")?.remove();
    link.textContent = label;
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = " ↗";
    link.append(arrow);
  }

  function openProjectBrief(key, trigger) {
    const project = projectBriefs[key];
    if (!project || !dialog || typeof dialog.showModal !== "function") return;
    lastDialogTrigger = trigger;
    dialogFields.kicker.textContent = project.code + " / PROJECT BRIEF";
    dialogFields.category.textContent = project.category;
    dialogFields.title.textContent = project.title;
    dialogFields.summary.textContent = project.summary;
    dialogFields.state.textContent = project.state;
    dialogFields.focus.textContent = project.focus;
    dialogFields.evidence.textContent = project.evidence;
    dialogFields.boundaries.textContent = project.boundaries;
    setLink(dialogFields.primary, project.primaryUrl, project.primaryLabel);
    setLink(dialogFields.secondary, project.secondaryUrl, project.secondaryLabel);
    dialog.showModal();
    if (dialogClose) dialogClose.focus();
  }

  document.querySelectorAll("[data-project]").forEach((button) => {
    button.addEventListener("click", () => openProjectBrief(button.dataset.project, button));
  });
  if (dialog && dialogClose) {
    dialogClose.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (lastDialogTrigger && document.contains(lastDialogTrigger)) lastDialogTrigger.focus();
    });
  }

  const year = document.querySelector("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
