(() => {
  "use strict";

  const root = document.documentElement;
  const body = document.body;
  const reduceQuery = matchMedia("(prefers-reduced-motion: reduce)");

  const store = {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch (e) {}
    },
  };

  /* ---------- reveal ---------- */

  function startReveals() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || reduceQuery.matches) {
      items.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px -20px 0px" }
    );
    items.forEach((el) => io.observe(el));
  }

  /* ---------- boot overlay ---------- */

  const boot = document.getElementById("boot");

  function endBoot() {
    if (!boot) {
      body.classList.remove("booting");
      startReveals();
      return;
    }
    boot.classList.add("hidden");
    setTimeout(() => {
      boot.remove();
      body.classList.remove("booting");
      startReveals();
    }, 320);
  }

  if (boot) {
    const idle = document.getElementById("boot-idle");
    const progress = document.getElementById("boot-progress");
    const bar = document.getElementById("boot-bar");
    const pct = document.getElementById("boot-pct");
    const startBtn = document.getElementById("boot-start");
    let done = false;

    const finish = () => {
      if (done) return;
      done = true;
      endBoot();
    };

    const run = () => {
      if (done || !idle || idle.hidden) return;
      idle.hidden = true;
      if (progress) progress.classList.add("active");
      let value = 0;
      const timer = setInterval(() => {
        value = Math.min(100, value + 7 + Math.random() * 9);
        if (bar) bar.style.width = value + "%";
        if (pct) pct.textContent = Math.round(value) + "%";
        if (value >= 100) {
          clearInterval(timer);
          setTimeout(finish, 260);
        }
      }, 60);
    };

    startBtn?.addEventListener("click", run);
    boot.addEventListener("click", (e) => {
      if (e.target === boot) finish();
    });
    addEventListener("keydown", (e) => {
      if (done) return;
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
        e.preventDefault();
        finish();
      }
    });

    let seen = false;
    try {
      seen = sessionStorage.getItem("bjork-booted") === "1";
    } catch (e) {}
    if (seen) {
      boot.remove();
      body.classList.remove("booting");
      startReveals();
    } else {
      try {
        sessionStorage.setItem("bjork-booted", "1");
      } catch (e) {}
      setTimeout(finish, 9000);
    }
  } else {
    endBoot();
  }

  /* ---------- config panel ---------- */

  const cfg = document.getElementById("cfg");
  const cfgOpen = document.getElementById("cfg-open");
  const cfgClose = document.getElementById("cfg-close");

  function setCfg(open) {
    if (!cfg) return;
    cfg.classList.toggle("open", open);
    if (open) cfgClose?.focus();
    else cfgOpen?.focus();
  }

  cfgOpen?.addEventListener("click", () => setCfg(true));
  cfgClose?.addEventListener("click", () => setCfg(false));
  cfg?.addEventListener("click", (e) => {
    if (e.target === cfg) setCfg(false);
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && cfg?.classList.contains("open")) setCfg(false);
  });

  /* ---------- theme ---------- */

  const themeButtons = document.querySelectorAll("[data-theme-choice]");

  function applyTheme(name) {
    root.dataset.theme = name;
    themeButtons.forEach((b) =>
      b.classList.toggle("is-active", b.dataset.themeChoice === name)
    );
    dispatchEvent(new Event("themechange"));
  }

  themeButtons.forEach((btn) =>
    btn.addEventListener("click", () => {
      const name = btn.dataset.themeChoice;
      applyTheme(name);
      store.set("bjork-theme", name);
    })
  );

  applyTheme(root.dataset.theme || "green");

  /* ---------- motion ---------- */

  const motionButtons = document.querySelectorAll("[data-motion]");

  function applyMotion(mode) {
    body.classList.toggle("reduced-motion", mode === "reduced");
    motionButtons.forEach((b) =>
      b.classList.toggle("is-active", b.dataset.motion === mode)
    );
  }

  motionButtons.forEach((btn) =>
    btn.addEventListener("click", () => {
      applyMotion(btn.dataset.motion);
      store.set("bjork-motion", btn.dataset.motion);
    })
  );

  applyMotion(store.get("bjork-motion") || "full");

  /* ---------- stack carousel ---------- */

  const stackList = document.getElementById("stack-list");
  const stackPos = document.getElementById("stack-pos");

  if (stackList) {
    const items = [...stackList.querySelectorAll(".stack-item")];
    let index = 0;

    const paint = () => {
      items.forEach((el, i) => el.classList.toggle("active", i === index));
      if (stackPos) {
        stackPos.textContent =
          String(index + 1).padStart(2, "0") +
          "/" +
          String(items.length).padStart(2, "0");
      }
    };

    document.querySelectorAll("[data-stack]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const step = btn.dataset.stack === "down" ? 1 : -1;
        index = (index + step + items.length) % items.length;
        paint();
      })
    );

    paint();
  }

  /* ---------- text scramble on hover ---------- */

  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!<>-_\\/[]{}=+*^?#$%&@";
  const scrambles = new WeakMap();

  const motionOff = () =>
    body.classList.contains("reduced-motion") || reduceQuery.matches;

  function scramble(el) {
    if (motionOff()) return;
    const source = el.dataset.scrambleText || el.textContent;
    el.dataset.scrambleText = source;
    const chars = [...source];
    const previous = scrambles.get(el);
    if (previous) cancelAnimationFrame(previous);

    const total = 620;
    const start = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - start) / total);
      // the reveal front accelerates, so the flicker reads before the word settles
      const revealed = Math.floor(Math.pow(t, 1.7) * chars.length);
      let out = "";
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        out +=
          i < revealed || ch === " "
            ? ch
            : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (t < 1) scrambles.set(el, requestAnimationFrame(tick));
      else {
        el.textContent = source;
        scrambles.delete(el);
      }
    };

    scrambles.set(el, requestAnimationFrame(tick));
  }

  document.querySelectorAll("[data-scramble]").forEach((el) => {
    el.dataset.scrambleText = el.textContent.trim();
    el.addEventListener("mouseenter", () => scramble(el));
    el.addEventListener("focus", () => scramble(el));
  });

  /* ---------- clock ---------- */

  const clock = document.getElementById("clock");
  if (clock) {
    let fmt;
    try {
      fmt = new Intl.DateTimeFormat("ru-RU", {
        timeZone: "Europe/Kaliningrad",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
    } catch (e) {
      fmt = new Intl.DateTimeFormat("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
    }

    const tick = () => {
      clock.textContent = fmt.format(new Date());
    };

    tick();
    setInterval(tick, 1000);
  }
})();
