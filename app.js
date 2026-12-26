const WHATSAPP_NUMBER = "918248128329";
const root = document.documentElement;
const siteHeader = document.querySelector("#site-header");
const themeToggle = document.querySelector("#theme-toggle");
const themeLabel = document.querySelector("#theme-label");
const metaThemeColor = document.querySelector("#meta-theme-color");
const menuToggle = document.querySelector("#menu-toggle");
const siteNav = document.querySelector("#site-nav");
const yearEl = document.querySelector("#year");
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

/* Theme toggle */
function applyTheme(theme, persist = false) {
  const next = theme === "light" ? "light" : "dark";
  root.setAttribute("data-theme", next);

  if (metaThemeColor) {
    metaThemeColor.setAttribute("content", next === "light" ? "#f7f8fc" : "#060e1c");
  }
  if (themeToggle) {
    const isLight = next === "light";
    themeToggle.setAttribute("aria-pressed", String(isLight));
    themeToggle.setAttribute(
      "aria-label",
      isLight ? "Switch to dark theme" : "Switch to light theme"
    );
  }
  if (themeLabel) {
    themeLabel.textContent = next === "light" ? "Dark" : "Light";
  }
  if (persist) {
    try {
      localStorage.setItem("skm-theme", next);
    } catch {
      /* ignore storage errors */
    }
  }
}

applyTheme(root.getAttribute("data-theme") || "dark", false);

themeToggle?.addEventListener("click", () => {
  const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
  applyTheme(current === "light" ? "dark" : "light", true);
});

/* Mobile menu */
function setMenuOpen(open) {
  if (!menuToggle || !siteNav) return;
  siteNav.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
}

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    setMenuOpen(!siteNav.classList.contains("is-open"));
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement && siteNav.classList.contains("is-open")) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (
      siteNav.classList.contains("is-open") &&
      siteHeader &&
      !siteHeader.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });
}

/* Smooth exit transition for internal page links */
if (!reducedMotionQuery.matches) {
  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!link) return;
    const href = link.getAttribute("href") || "";
    if (
      !href ||
      href.startsWith("http") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      href.startsWith("#") ||
      link.target === "_blank" ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    if (!document.startViewTransition) {
      event.preventDefault();
      document.body.classList.add("is-leaving");
      window.setTimeout(() => {
        window.location.href = link.href;
      }, 130);
    }
  });
}

/* Scroll reveal */
const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
if (!reducedMotionQuery.matches && "IntersectionObserver" in window && revealEls.length > 0) {
  root.classList.add("reveal-ready");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
  );
  revealEls.forEach((el) => observer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

/* Contact page: preselect service from URL & WhatsApp form submission */
const contactForm = document.querySelector("#contact-form");
if (contactForm) {
  const nameInput = document.querySelector("#contact-name");
  const emailInput = document.querySelector("#contact-email");
  const serviceSelect = document.querySelector("#contact-service");
  const messageInput = document.querySelector("#contact-message");
  const formResult = document.querySelector("#form-result");
  const waFallbackLink = document.querySelector("#wa-fallback-link");
  const clearBtn = document.querySelector("#clear-form-btn");

  const errorEls = {
    name: document.querySelector("#error-name"),
    email: document.querySelector("#error-email"),
    service: document.querySelector("#error-service"),
    message: document.querySelector("#error-message"),
  };

  const params = new URLSearchParams(window.location.search);
  const preselected = params.get("service");
  if (preselected && serviceSelect) {
    const match = Array.from(serviceSelect.options).find(
      (opt) => opt.value.toLowerCase() === preselected.toLowerCase()
    );
    if (match) {
      serviceSelect.value = match.value;
      serviceSelect.classList.add("is-preselected");
      window.setTimeout(() => serviceSelect.classList.remove("is-preselected"), 1600);
    }
  }

  function setError(input, el, msg) {
    input?.setAttribute("aria-invalid", "true");
    if (el) {
      el.textContent = msg;
      el.hidden = false;
    }
  }

  function clearError(input, el) {
    input?.removeAttribute("aria-invalid");
    if (el) {
      el.textContent = "";
      el.hidden = true;
    }
  }

  [
    [nameInput, errorEls.name],
    [emailInput, errorEls.email],
    [serviceSelect, errorEls.service],
    [messageInput, errorEls.message],
  ].forEach(([input, el]) => {
    input?.addEventListener("input", () => clearError(input, el));
    input?.addEventListener("change", () => clearError(input, el));
  });

  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    let firstInvalid = null;

    const name = nameInput?.value.trim() || "";
    if (name.length < 2) {
      setError(nameInput, errorEls.name, "Please enter at least 2 characters for your name.");
      firstInvalid = firstInvalid || nameInput;
    } else {
      clearError(nameInput, errorEls.name);
    }

    const email = emailInput?.value.trim() || "";
    if (!emailRe.test(email)) {
      setError(emailInput, errorEls.email, "Please enter a valid email address.");
      firstInvalid = firstInvalid || emailInput;
    } else {
      clearError(emailInput, errorEls.email);
    }

    const service = serviceSelect?.value || "";
    if (!service) {
      setError(serviceSelect, errorEls.service, "Please choose a service.");
      firstInvalid = firstInvalid || serviceSelect;
    } else {
      clearError(serviceSelect, errorEls.service);
    }

    const message = messageInput?.value.trim() || "";
    if (message.length < 10) {
      setError(
        messageInput,
        errorEls.message,
        "Please share at least 10 characters about your project."
      );
      firstInvalid = firstInvalid || messageInput;
    } else {
      clearError(messageInput, errorEls.message);
    }

    if (firstInvalid) {
      if (formResult) formResult.hidden = true;
      firstInvalid.closest(".form-field")?.scrollIntoView({
        behavior: reducedMotionQuery.matches ? "auto" : "smooth",
        block: "center",
      });
      firstInvalid.focus({ preventScroll: true });
      return;
    }

    const text =
      `Hi Sri Kumar, I'm ${name}.\n` +
      `Service: ${service}\n` +
      `Email: ${email}\n\n` +
      `${message}`;
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

    if (waFallbackLink) {
      waFallbackLink.setAttribute("href", waUrl);
    }
    if (formResult) {
      formResult.hidden = false;
      formResult.scrollIntoView({
        behavior: reducedMotionQuery.matches ? "auto" : "smooth",
        block: "nearest",
      });
    }

    window.open(waUrl, "_blank", "noopener,noreferrer");
  });

  clearBtn?.addEventListener("click", () => {
    contactForm.reset();
    clearError(nameInput, errorEls.name);
    clearError(emailInput, errorEls.email);
    clearError(serviceSelect, errorEls.service);
    clearError(messageInput, errorEls.message);
    if (formResult) formResult.hidden = true;
  });
}
