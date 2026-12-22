(() => {
  const root = document.documentElement;
  const announcer = document.getElementById("live-announcer");

  const announce = (message) => {
    if (!announcer) return;
    announcer.textContent = "";
    requestAnimationFrame(() => {
      announcer.textContent = message;
    });
  };

  // Current year in footer
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Theme toggle (defaults to dark as requested)
  const themeToggle = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  const updateThemeLabel = () => {
    if (!themeToggle) return;
    const isDark = root.getAttribute("data-theme") !== "light";
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
  };
  updateThemeLabel();

  themeToggle?.addEventListener("click", () => {
    const nextTheme = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", nextTheme);
    localStorage.setItem("portfolio-theme", nextTheme);
    updateThemeLabel();
    announce(`Switched to ${nextTheme} mode.`);
  });

  // Mobile navigation toggle
  const menuToggle = document.getElementById("menu-toggle");
  const siteNav = document.getElementById("site-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  const setMenuOpen = (open) => {
    if (!menuToggle || !siteNav) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    siteNav.classList.toggle("is-open", open);
  };

  menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && siteNav?.classList.contains("is-open")) {
      setMenuOpen(false);
      menuToggle?.focus();
    }
  });

  // Active nav link on scroll
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  if ("IntersectionObserver" in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  // Scroll reveal animations
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Project filtering
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const projectCards = Array.from(document.querySelectorAll(".project-card"));

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      let visibleCount = 0;
      projectCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
        if (match) visibleCount += 1;
      });

      announce(`Showing ${visibleCount} project${visibleCount === 1 ? "" : "s"}.`);
    });
  });

  // Case Study Dialog
  const CASE_STUDIES = {
    signsense: {
      type: "AI & Web · Thesis / Capstone",
      title: "SIGNSENSE — Filipino Sign Language AI Engine",
      sections: [
        {
          heading: "Overview",
          text: "Sign Language Interpretation and Gesture Neural System for Enhanced Natural Sign Communication Engine (SIGNSENSE) is a web-based artificial intelligence system built to bridge the communication gap between Filipino Sign Language (FSL) users and non-signers."
        },
        {
          heading: "Problem & Context",
          text: "Deaf and hard-of-hearing individuals often face communication barriers in educational institutions, healthcare facilities, public service offices, and everyday interactions where interpreters are unavailable."
        },
        {
          heading: "Solution",
          text: "Provides an accessible, browser-based assistive communication tool that recognizes selected FSL gestures and converts them into readable text and spoken audio—without requiring specialized hardware or software installation."
        },
        {
          heading: "Source Code",
          text: "Available on GitHub at https://github.com/mecha-Dgt/SignSenseV2"
        }
      ]
    },
    "sample-design": {
      type: "Sample Slot · UI / Design",
      title: "Additional Project Slot — UI Case Study",
      sections: [
        {
          heading: "How to Customize",
          text: "Replace this placeholder card in index.html and its entry in script.js with your own UI/UX or coursework project."
        }
      ]
    },
    "sample-experiment": {
      type: "Sample Slot · Experiment",
      title: "Additional Project Slot — Web Experiment",
      sections: [
        {
          heading: "How to Customize",
          text: "Replace this placeholder card in index.html and its entry in script.js with a smaller script, utility, or prototype."
        }
      ]
    }
  };

  const dialog = document.getElementById("case-dialog");
  const dialogType = document.getElementById("dialog-type");
  const dialogTitle = document.getElementById("dialog-title");
  const dialogBody = document.getElementById("dialog-body");
  const dialogClose = document.getElementById("dialog-close");

  document.querySelectorAll(".case-study-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.project;
      const study = key ? CASE_STUDIES[key] : null;
      if (!study || !dialog || !dialogType || !dialogTitle || !dialogBody) return;

      dialogType.textContent = study.type;
      dialogTitle.textContent = study.title;
      dialogBody.replaceChildren();

      study.sections.forEach((sec) => {
        const block = document.createElement("div");
        const h3 = document.createElement("h3");
        h3.textContent = sec.heading;
        const p = document.createElement("p");
        p.textContent = sec.text;
        block.append(h3, p);
        dialogBody.appendChild(block);
      });

      dialog.showModal();
    });
  });

  dialogClose?.addEventListener("click", () => dialog?.close());

  dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  // Copy email to clipboard
  const copyBtn = document.getElementById("copy-email-btn");
  copyBtn?.addEventListener("click", async () => {
    const email = copyBtn.dataset.email || "";
    if (!email) return;

    try {
      await navigator.clipboard.writeText(email);
      copyBtn.textContent = "Copied!";
      announce("Email address copied to clipboard.");
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 2000);
    } catch {
      copyBtn.textContent = "Copy failed";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 2000);
    }
  });

  // Contact form validation & Vercel /api/contact submission
  const form = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const submitBtn = form?.querySelector('button[type="submit"]');

  const setFieldError = (id, message) => {
    const errorEl = document.getElementById(`${id}-error`);
    if (errorEl) errorEl.textContent = message;
  };

  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!(form instanceof HTMLFormElement)) return;

    const nameInput = form.elements.namedItem("name");
    const emailInput = form.elements.namedItem("email");
    const subjectInput = form.elements.namedItem("subject");
    const messageInput = form.elements.namedItem("message");

    let valid = true;

    const name = nameInput instanceof HTMLInputElement ? nameInput.value.trim() : "";
    const email = emailInput instanceof HTMLInputElement ? emailInput.value.trim() : "";
    const subject = subjectInput instanceof HTMLInputElement ? subjectInput.value.trim() : "";
    const message = messageInput instanceof HTMLTextAreaElement ? messageInput.value.trim() : "";

    if (!name) {
      setFieldError("name", "Please enter your name.");
      valid = false;
    } else {
      setFieldError("name", "");
    }

    if (!email || (emailInput instanceof HTMLInputElement && !emailInput.validity.valid)) {
      setFieldError("email", "Please enter a valid email address.");
      valid = false;
    } else {
      setFieldError("email", "");
    }

    if (!subject) {
      setFieldError("subject", "Please add a short topic.");
      valid = false;
    } else {
      setFieldError("subject", "");
    }

    if (message.length < 10) {
      setFieldError("message", "Please write at least 10 characters.");
      valid = false;
    } else {
      setFieldError("message", "");
    }

    if (!valid) {
      if (formStatus) formStatus.textContent = "";
      return;
    }

    if (window.location.protocol === "file:") {
      if (formStatus) {
        formStatus.textContent =
          "Form validated! Deploy to Vercel to send live messages via /api/contact.";
      }
      return;
    }

    if (submitBtn instanceof HTMLButtonElement) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }
    if (formStatus) formStatus.textContent = "";

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Unable to send message right now.");
      }

      form.reset();
      if (formStatus) {
        formStatus.textContent = data.message || "Message sent! Thanks for reaching out.";
      }
    } catch (error) {
      if (formStatus) {
        formStatus.textContent =
          error instanceof Error ? error.message : "Failed to send message. Please try emailing directly.";
      }
    } finally {
      if (submitBtn instanceof HTMLButtonElement) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Message";
      }
    }
  });
})();
