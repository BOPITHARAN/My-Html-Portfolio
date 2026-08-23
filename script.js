/* ==========================================================================
   Bopitharan — Portfolio interactions
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initThemeToggle();
  initMobileNav();
  initActiveNavHighlight();
  initScrollReveal();
  initTerminalTyping();
  initProjectFilter();
  initContactForm();
  initBackToTop();
  initGridSwatch();
  document.getElementById("year").textContent = new Date().getFullYear();
});

/* ---------- Decorative contribution-grid swatch beside the hero terminal ---------- */
function initGridSwatch() {
  const swatch = document.querySelector(".grid-swatch");
  if (!swatch) return;

  // Fixed pattern (not random) so the layout is stable between renders.
  const levels = [0.15, 0.3, 0.55, 0.8, 0.3, 0.15, 0.55, 0.8, 0.15, 0.3, 0.8, 0.55,
                  0.3, 0.15, 0.8, 0.55, 0.3, 0.15, 0.8, 0.55, 0.15, 0.3, 0.55, 0.15,
                  0.15, 0.55, 0.3, 0.8, 0.15, 0.3, 0.55, 0.15, 0.8, 0.3, 0.55, 0.15];

  levels.forEach((level) => {
    const span = document.createElement("span");
    span.style.opacity = String(level);
    swatch.appendChild(span);
  });
}

/* ---------- Theme toggle (persists via localStorage) ---------- */
function initThemeToggle() {
  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");
  const stored = safeGet("theme");
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  const initial = stored || (prefersLight ? "light" : "dark");

  applyTheme(initial);

  toggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    applyTheme(next);
    safeSet("theme", next);
  });

  function applyTheme(theme) {
    if (theme === "light") {
      root.setAttribute("data-theme", "light");
      toggle.setAttribute("aria-pressed", "true");
      toggle.setAttribute("aria-label", "Switch to dark theme");
    } else {
      root.removeAttribute("data-theme");
      toggle.setAttribute("aria-pressed", "false");
      toggle.setAttribute("aria-label", "Switch to light theme");
    }
  }
}

// Guards so a restrictive environment (privacy mode, disabled storage) never breaks the page.
function safeGet(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
function safeSet(key, value) {
  try { localStorage.setItem(key, value); } catch (e) { /* no-op */ }
}

/* ---------- Mobile hamburger nav ---------- */
function initMobileNav() {
  const btn = document.getElementById("hamburger");
  const links = document.getElementById("nav-links");

  btn.addEventListener("click", () => {
    const isOpen = links.classList.toggle("is-open");
    btn.classList.toggle("is-open", isOpen);
    btn.setAttribute("aria-expanded", String(isOpen));
  });

  links.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      links.classList.remove("is-open");
      btn.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
    });
  });
}

/* ---------- Highlight the nav link for the section in view ---------- */
function initActiveNavHighlight() {
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-link");

  if (!("IntersectionObserver" in window) || sections.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ---------- Scroll-triggered reveal animations ---------- */
function initScrollReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || items.length === 0) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  items.forEach((item) => observer.observe(item));
}

/* ---------- Hero terminal type-on effect ---------- */
function initTerminalTyping() {
  const line1 = document.getElementById("type-line-1");
  const line2 = document.getElementById("type-line-2");
  if (!line1 || !line2) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const text1 = "Bopitharan — Full-Stack Developer";
  const text2 = "React · Node.js · Express · PostgreSQL · Supabase";

  if (reduceMotion) {
    line1.textContent = text1;
    line2.textContent = text2;
    return;
  }

  typeText(line1, text1, 0, () => {
    typeText(line2, text2, 0, () => {});
  });

  function typeText(el, text, i, done) {
    if (i > text.length) { done(); return; }
    el.textContent = text.slice(0, i);
    setTimeout(() => typeText(el, text, i + 1, done), 28);
  }
}

/* ---------- Project filter ---------- */
function initProjectFilter() {
  const buttons = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".project-card");
  const emptyState = document.getElementById("projects-empty");
  if (buttons.length === 0) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");

      const filter = btn.dataset.filter;
      let visibleCount = 0;

      cards.forEach((card) => {
        const tags = card.dataset.tags || "";
        const match = filter === "all" || tags.split(" ").includes(filter);
        card.style.display = match ? "" : "none";
        if (match) visibleCount += 1;
      });

      if (emptyState) emptyState.hidden = visibleCount !== 0;
    });
  });
}

/* ---------- Contact form validation (client-side only) ---------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  if (!form) return;

  const validators = {
    name: (value) => value.trim().length >= 2 || "Please enter your name.",
    email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) || "Please enter a valid email.",
    message: (value) => value.trim().length >= 10 || "Message should be at least 10 characters.",
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let isValid = true;

    Object.keys(validators).forEach((field) => {
      const input = form.elements[field];
      const row = input.closest(".form-row");
      const errorEl = form.querySelector(`[data-error-for="${field}"]`);
      const result = validators[field](input.value);

      if (result === true) {
        row.classList.remove("has-error");
        errorEl.textContent = "";
      } else {
        row.classList.add("has-error");
        errorEl.textContent = result;
        isValid = false;
      }
    });

    if (!isValid) {
      status.textContent = "Please fix the highlighted fields.";
      status.className = "form-status is-error";
      return;
    }

    // No backend is wired up yet — connect this to a service like Formspree,
    // EmailJS, or your own API endpoint to actually deliver the message.
    status.textContent = "Thanks! Your message looks good — connect a backend to deliver it.";
    status.className = "form-status is-success";
    form.reset();
  });
}

/* ---------- Back-to-top button ---------- */
function initBackToTop() {
  const btn = document.getElementById("back-to-top");
  if (!btn) return;

  window.addEventListener(
    "scroll",
    () => {
      btn.hidden = window.scrollY < 480;
    },
    { passive: true }
  );

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
