(() => {
  "use strict";
  const root = document.documentElement;
  root.classList.add("js");
  const themeButton = document.querySelector("#theme");
  const menuButton = document.querySelector("#menu");
  const navigation = document.querySelector("#navigation");
  const themeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let explicitTheme = false;
  try {
    const saved = localStorage.getItem("portfolio-theme");
    explicitTheme = ["light", "dark"].includes(saved);
    if (explicitTheme) root.dataset.theme = saved;
  } catch { /* Storage may be unavailable. */ }
  function applyTheme(theme) {
    root.dataset.theme = theme;
    const dark = theme === "dark";
    if (themeButton) {
      themeButton.setAttribute("aria-label", "Switch to " + (dark ? "light" : "dark") + " theme");
      themeButton.querySelector("span").textContent = dark ? "☀" : "◐";
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0c1225" : "#f7f7fb");
  }
  applyTheme(root.dataset.theme || "dark");
  themeButton?.addEventListener("click", () => {
    explicitTheme = true;
    applyTheme(root.dataset.theme === "dark" ? "light" : "dark");
    try { localStorage.setItem("portfolio-theme", root.dataset.theme); } catch {}
  });
  themeQuery.addEventListener?.("change", event => {
    if (!explicitTheme) applyTheme(event.matches ? "dark" : "light");
  });

  function setMenu(open, restoreFocus = false) {
    if (!navigation || !menuButton) return;
    navigation.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    menuButton.querySelector("span").textContent = open ? "×" : "☰";
    if (restoreFocus) menuButton.focus();
  }
  menuButton?.addEventListener("click", () => setMenu(!navigation.classList.contains("open")));
  navigation?.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link || !navigation.classList.contains("open")) return;
    setMenu(false);
    const destination = document.getElementById(link.hash.slice(1));
    if (destination) {
      destination.setAttribute("tabindex", "-1");
      destination.focus({ preventScroll: true });
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && navigation?.classList.contains("open")) setMenu(false, true);
  });
  document.addEventListener("click", event => {
    if (navigation?.classList.contains("open") && !navigation.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
  });
  window.matchMedia("(max-width: 700px)").addEventListener?.("change", event => {
    if (!event.matches) setMenu(false);
  });

  const filters = [...document.querySelectorAll("[data-filter]")];
  const projects = [...document.querySelectorAll("[data-category]")];
  const filterStatus = document.querySelector("#filter-status");
  filters.forEach(button => button.addEventListener("click", () => {
    filters.forEach(item => {
      const active = item === button;
      item.classList.toggle("selected", active);
      item.setAttribute("aria-pressed", String(active));
    });
    let count = 0;
    projects.forEach(project => {
      const matches = button.dataset.filter === "all" || project.dataset.category.split(/\s+/).includes(button.dataset.filter);
      project.hidden = !matches;
      if (matches) {
        count++;
        project.classList.add("is-visible");
      }
    });
    if (filterStatus) filterStatus.textContent = count + (count === 1 ? " project shown." : " projects shown.");
  }));

  const year = document.querySelector("#year");
  if (year) year.textContent = new Date().getFullYear();
  const profile = document.querySelector(".portrait-frame img");
  function showPortraitFallback() {
    if (!profile) return;
    profile.hidden = true;
    const fallback = document.querySelector(".portrait-fallback");
    if (fallback) fallback.hidden = false;
  }
  profile?.addEventListener("error", showPortraitFallback);
  if (profile?.complete && !profile.naturalWidth) showPortraitFallback();

  const typingRole = document.querySelector("#typing-role");
  const roles = ["Software Engineer", ".NET Developer", "Full-Stack Developer", "Backend Developer"];
  let timer;
  let roleIndex = 0;
  let characters = roles[0].length;
  let deleting = true;
  function typeRole() {
    const current = roles[roleIndex];
    characters += deleting ? -1 : 1;
    typingRole.textContent = current.slice(0, characters);
    let delay = deleting ? 42 : 78;
    if (!deleting && characters === current.length) {
      deleting = true;
      delay = 1900;
    } else if (deleting && characters === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 260;
    }
    timer = window.setTimeout(typeRole, delay);
  }
  function configureTyping() {
    window.clearTimeout(timer);
    if (!typingRole) return;
    roleIndex = 0;
    characters = roles[0].length;
    deleting = true;
    typingRole.textContent = roles[0];
    if (!motionQuery.matches) timer = window.setTimeout(typeRole, 1900);
  }
  configureTyping();
  motionQuery.addEventListener?.("change", configureTyping);

  // CONFIG: Change YOUR_FORM_ID in index.html to your real Formspree form ID.
  const contactForm = document.querySelector(".contact-form");
  if (contactForm) {
    const note = document.querySelector("#form-note");
    const status = contactForm.querySelector(".form-status");
    const submit = contactForm.querySelector(".contact-submit");
    const email = "imalsharidmani07@gmail.com";
    const configured = !contactForm.action.includes("YOUR_FORM_ID");
    if (!configured && note) {
      note.hidden = false;
      note.textContent = "The contact form isn't connected yet. You can still open your email app below.";
      submit.textContent = "Open email app ↗";
    }
    contactForm.addEventListener("submit", async event => {
      event.preventDefault();
      status.classList.remove("is-error");
      if (!configured) {
        const data = new FormData(contactForm);
        const subject = "Portfolio inquiry from " + data.get("name");
        const body = "Name: " + data.get("name") + "\nEmail: " + data.get("email") + "\n\n" + data.get("message");
        status.textContent = "Opening your email app. Please send the drafted message there.";
        window.location.href = "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        return;
      }
      const original = submit.textContent;
      submit.disabled = true;
      contactForm.setAttribute("aria-busy", "true");
      submit.textContent = "Sending…";
      status.textContent = "Sending your message…";
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 15000);
      try {
        const response = await fetch(contactForm.action, { method: "POST", body: new FormData(contactForm), headers: { Accept: "application/json" }, signal: controller.signal });
        if (!response.ok) throw new Error("Request failed (" + response.status + ")");
        contactForm.reset();
        status.textContent = "Thank you for your message. I'll be in touch soon.";
      } catch {
        status.classList.add("is-error");
        status.replaceChildren(document.createTextNode("Couldn't confirm delivery. Please email me at "));
        const link = document.createElement("a");
        link.href = "mailto:" + email;
        link.textContent = email;
        status.append(link, ".");
      } finally {
        clearTimeout(timeout);
        submit.disabled = false;
        submit.textContent = original;
        contactForm.removeAttribute("aria-busy");
      }
    });
  }

  if ("IntersectionObserver" in window) {
    const sections = [...document.querySelectorAll("main section[id]")].filter(section => section.id !== "home");
    const links = [...document.querySelectorAll("nav a")];
    const activeObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          links.forEach(link => {
            if (link.hash === "#" + entry.target.id) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          });
        }
      });
    }, { rootMargin: "-20% 0px -50% 0px" });
    sections.forEach(section => activeObserver.observe(section));
    const home = document.querySelector("#home");
    if (home) new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) links.forEach(link => link.removeAttribute("aria-current"));
    }, { threshold: .6 }).observe(home);
  }

  const revealTargets = [...document.querySelectorAll(".hero-copy, .hero-art, .project, .role, .skill, .about-grid > div, .contact-grid > div, .contact-form")];
  let revealObserver;
  let progressBar;
  let frame = 0;
  function updateProgress() {
    if (!progressBar || frame) return;
    frame = requestAnimationFrame(() => {
      const distance = root.scrollHeight - window.innerHeight;
      const progress = distance > 0 ? Math.max(0, Math.min(scrollY / distance, 1)) : 0;
      if (progressBar) progressBar.style.transform = "scaleX(" + progress + ")";
      frame = 0;
    });
  }
  function configureMotion() {
    revealObserver?.disconnect();
    if (motionQuery.matches) {
      revealTargets.forEach(el => el.classList.remove("scroll-reveal", "is-visible"));
      progressBar?.remove();
      progressBar = null;
      return;
    }
    if ("IntersectionObserver" in window) {
      revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: .08 });
      revealTargets.forEach((target, i) => {
        target.style.setProperty("--reveal-delay", (i % 2) * 80 + "ms");
        target.classList.add("scroll-reveal");
        if (target.getBoundingClientRect().top < window.innerHeight) target.classList.add("is-visible");
        else revealObserver.observe(target);
      });
    }
    if (!progressBar) {
      progressBar = document.createElement("div");
      progressBar.className = "scroll-progress";
      progressBar.setAttribute("aria-hidden", "true");
      document.body.append(progressBar);
    }
    updateProgress();
  }
  configureMotion();
  motionQuery.addEventListener?.("change", configureMotion);
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);

  const heroArt = document.querySelector(".hero-art");
  const portrait = document.querySelector(".portrait-frame");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  function resetPortrait() {
    portrait?.style.setProperty("--portrait-x", "0px");
    portrait?.style.setProperty("--portrait-y", "0px");
  }
  if (heroArt && portrait) {
    heroArt.addEventListener("pointermove", event => {
      if (motionQuery.matches || !finePointer.matches) return;
      const bounds = heroArt.getBoundingClientRect();
      portrait.style.setProperty("--portrait-x", ((event.clientX - bounds.left) / bounds.width - .5) * 8 + "px");
      portrait.style.setProperty("--portrait-y", ((event.clientY - bounds.top) / bounds.height - .5) * 8 + "px");
    });
    heroArt.addEventListener("pointerleave", resetPortrait);
    motionQuery.addEventListener?.("change", resetPortrait);
  }
})();
