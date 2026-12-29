"use strict";
(() => {
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
  const root = document.documentElement;
  const header = $(".site-nav");
  const menu = $("#menu-toggle");
  const sections = ["home", "about", "skills", "work", "contact"].map((id) =>
    document.getElementById(id),
  );
  const links = $$("#navigation a, .contact-button");
  const mobile = matchMedia("(max-width:730px)");
  function showMenu(open) {
    header.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menu.addEventListener("click", () => showMenu(!header.classList.contains("open")));
  document.addEventListener("click", (e) => {
    if (e.target.closest("a") || !header.contains(e.target)) showMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && header.classList.contains("open")) {
      showMenu(false);
      menu.focus();
    }
  });
  header.addEventListener("focusout", (event) => {
    if (!header.contains(event.relatedTarget) && event.relatedTarget) showMenu(false);
  });
  mobile.addEventListener("change", () => showMenu(false));
  let previous,
    pending = false;
  function updateCurrent() {
    header.classList.toggle("scrolled", window.scrollY > 20);
    const innerPage = window.scrollY > sections[0].offsetHeight * 0.78;
    document.body.classList.toggle("past-hero", innerPage);
    $(".read-progress").style.setProperty(
      "transform",
      "scaleX(" + scrollY / Math.max(1, root.scrollHeight - innerHeight) + ")",
    );
    const last = window.innerHeight + window.scrollY >= root.scrollHeight - 5;
    const here = last
      ? sections.at(-1)
      : sections.filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.34).at(-1) || sections[0];
    if (here !== previous) {
      links.forEach((link) => {
        if (link.hash === "#" + here.id) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
      previous = here;
    }
    pending = false;
  }
  function checkSection() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(updateCurrent);
    }
  }
  window.addEventListener("scroll", checkSection, { passive: true });
  window.addEventListener("resize", checkSection);
  updateCurrent();
  const time = $("#clock");
  const localTime = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Karachi",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  function updateClock() {
    const now = new Date();
    time.textContent = localTime.format(now);
    time.dateTime = now.toISOString();
  }
  updateClock();
  setInterval(updateClock, 10000);

  const cards = $$(".card");
  const filters = $$(".filters button");
  filters.forEach((b) =>
    b.addEventListener("click", () => {
      const choice = b.dataset.filter;
      if (b.getAttribute("aria-pressed") === "true") return;
      filters.forEach((f) => f.setAttribute("aria-pressed", String(f === b)));
      let count = 0;
      for (const card of cards) {
        card.hidden = choice !== "all" && !card.dataset.tags.split(" ").includes(choice);
        if (!card.hidden) {
          if (root.dataset.motion === "on") {
            card.animate(
              [
                { opacity: 0.2, transform: "translateY(6px)" },
                { opacity: 1, transform: "translateY(0)" },
              ],
              { duration: 310, delay: count * 35, fill: "backwards", easing: "ease-out" },
            );
          }
          count++;
        }
      }
      $("#filter-result").textContent = count + (count === 1 ? " project" : " projects") + " shown";
      checkSection();
    }),
  );

  const dialog = $("#viewer");
  const content = $(".dialog-content");
  let opener;
  for (const button of $$("[data-dialog]")) {
    button.addEventListener("click", () => {
      const template = document.getElementById(button.dataset.dialog);
      opener = button;
      content.replaceChildren(template.content.cloneNode(true));
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  }
  $(".dismiss").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    $("video", dialog)?.pause();
    content.replaceChildren();
    opener?.focus({ preventScroll: true });
  });

  const copy = $(".copy");
  const address = $(".email-row a");
  const copyState = $(".copy-state");
  let copyTimer;
  copy.addEventListener("click", async () => {
    clearTimeout(copyTimer);
    try {
      await navigator.clipboard.writeText(address.textContent);
      copy.classList.add("success");
      copyState.textContent = "Email copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch {}
      if (ok) selection.removeAllRanges();
      copy.classList.toggle("success", ok);
      copyState.textContent = ok ? "Email copied" : "Email selected. Copy it from the page.";
    }
    copyTimer = setTimeout(() => {
      copyState.textContent = "";
      copy.classList.remove("success");
    }, 2800);
  });

  $("#contact-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const sender = fields.get("sender").trim();
    const contact = fields.get("email").trim();
    const subject = fields.get("subject").trim();
    const message = fields.get("message").trim();
    const status = $(".draft-status", form);
    if (!sender || !subject || !message) {
      status.textContent = "Please fill in your name, subject and message.";
      return;
    }
    const body = message + "\r\n\r\n" + sender + "\r\n" + contact;
    const draftURL =
      address.href + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    status.textContent = "If no draft opens, email me directly at " + address.textContent + ".";
    location.href = draftURL;
  });

  // Only draw when the cover is on screen. The illustration remains visible without animation.
  const stage = $("#home");
  const canvas = $("#particles");
  const figure = $(".figure");
  const context = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let enabled = !reduce.matches;
  let visible = true,
    frame = 0,
    lastFrame = 0,
    clock = 0,
    w = 0,
    h = 0;
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0;
  const dots = [];
  function sizeStage() {
    if (!context) return;
    w = stage.clientWidth;
    h = stage.clientHeight;
    const scale = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = w * scale;
    canvas.height = h * scale;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    let seed = 7125;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    dots.length = 0;
    for (let i = 0; i < Math.min(620, w * 0.17); i++) {
      const depth = random();
      const side = random() < 0.5 ? -1 : 1;
      const u = random(),
        phase = random() * Math.PI * 2;
      const dx = side * (0.12 + u * 0.31),
        dy = (random() + random() - 1) * (0.14 + u * 0.18);
      dots.push({
        dx,
        dy,
        phase,
        u,
        depth,
        radius: 0.25 + depth * depth * 0.81,
        drift: 0.1 + random() * 0.48,
        color: random() < 0.68 ? "#fd883b" : "#fae3cf",
      });
    }
    paint();
  }
  function paint() {
    if (!context) return;
    context.clearRect(0, 0, w, h);
    const span = Math.min(w * 1.15, h * 1.55);
    const cy = h * (w < 731 ? 0.365 : 0.358);
    for (const point of dots) {
      const { dx, dy, phase, u, depth, radius, drift, color } = point;
      const angle = clock * drift + phase;
      const parallax = 5 + 23 * depth;
      const px = w * 0.5 + dx * span + x * parallax + 9 * Math.cos(angle);
      const py = cy + dy * h + y * parallax + (5 + depth * 9) * Math.sin(angle * 0.85);
      const d2 = (px - w * (0.5 + targetX * 0.5)) ** 2 + (py - h * (0.5 + targetY * 0.5)) ** 2;
      const shimmer =
        enabled && (targetX !== 0 || targetY !== 0) ? Math.max(0, 1 - d2 / 17000) * 0.48 : 0;
      context.globalAlpha = Math.min(
        1,
        (0.045 + depth * 0.27) * (1 - 0.82 * u) * (0.72 + 0.28 * Math.sin(angle * 2.2)) + shimmer,
      );
      context.fillStyle = color;
      context.beginPath();
      context.arc(px, py, radius + shimmer * 0.55, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }
  function draw(now) {
    if (now - lastFrame > 28) {
      const dt = Math.min(50, now - lastFrame);
      clock += dt * 0.001;
      lastFrame = now;
      x += (targetX - x) * 0.065;
      y += (targetY - y) * 0.065;
      figure.style.setProperty("--px", (x * 4).toFixed(2) + "px");
      figure.style.setProperty("--py", (y * 3).toFixed(2) + "px");
      paint();
    }
    frame = requestAnimationFrame(draw);
  }
  function run() {
    cancelAnimationFrame(frame);
    if (enabled && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function setMotion(value) {
    enabled = value;
    root.dataset.motion = enabled ? "on" : "off";
    if (!enabled) {
      x = y = targetX = targetY = 0;
      figure.style.removeProperty("--px");
      figure.style.removeProperty("--py");
      paint();
    }
    run();
  }
  reduce.addEventListener("change", (e) => {
    setMotion(!e.matches);
  });
  stage.addEventListener(
    "pointermove",
    (e) => {
      if (!enabled || e.pointerType === "touch") return;
      const bounds = stage.getBoundingClientRect();
      targetX = ((e.clientX - bounds.x) / bounds.width) * 2 - 1;
      targetY = ((e.clientY - bounds.y) / bounds.height) * 2 - 1;
    },
    { passive: true },
  );
  stage.addEventListener("pointerleave", () => {
    targetX = targetY = 0;
  });
  new ResizeObserver(sizeStage).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  }).observe(stage);
  document.addEventListener("visibilitychange", run);
  sizeStage();
  setMotion(enabled);
})();
