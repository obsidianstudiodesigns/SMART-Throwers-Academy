/* SMART Throwers Academy */
(() => {
  const WHATSAPP = "27844378541";
  const doc = document.documentElement;
  doc.classList.add("js");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- nav: solid once the hero has scrolled past ---------- */
  const nav = document.querySelector("[data-nav]");
  const hero = document.querySelector(".hero");
  if (nav && hero) {
    const io = new IntersectionObserver(([e]) => nav.classList.toggle("is-solid", !e.isIntersecting), { rootMargin: "-80px 0px 0px 0px" });
    io.observe(hero);
  }

  /* ---------- mobile menu ---------- */
  const toggle = document.querySelector("[data-menu-toggle]");
  const menu = document.querySelector("[data-menu]");
  if (toggle && menu) {
    const setOpen = (open) => {
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("menu-open", open);
    };
    toggle.addEventListener("click", () => setOpen(menu.hidden));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  }

  /* ---------- reveal on scroll ---------- */
  const revealers = document.querySelectorAll("[data-reveal]");
  if (reduce || !("IntersectionObserver" in window)) {
    revealers.forEach((el) => el.classList.add("is-in"));
  } else {
    const ro = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const sibs = [...e.target.parentElement.children].filter((c) => c.hasAttribute("data-reveal"));
        e.target.style.transitionDelay = `${Math.max(0, sibs.indexOf(e.target)) * 90}ms`;
        e.target.classList.add("is-in");
        ro.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    revealers.forEach((el) => ro.observe(el));
  }

  /* ---------- season counters ---------- */
  const counters = document.querySelectorAll("[data-count]");
  if (!reduce && counters.length) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const end = Number(el.dataset.count);
        const t0 = performance.now();
        const dur = 1400 + end * 8;
        const step = (t) => {
          const p = Math.min(1, (t - t0) / dur);
          const eased = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(end * eased);
          if (p < 1) requestAnimationFrame(step);
        };
        el.textContent = "0";
        requestAnimationFrame(step);
        co.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach((c) => co.observe(c));
  }

  /* ---------- results: throwing sector ---------- */
  const DATA = {
    shot: {
      max: 16, step: 4, color: "#ff3d93",
      marks: [
        { name: "Marnitz Rabie", meta: "Boys u/11, 5th", d: 14.49, pb: true },
        { name: "Regardt Rademan", meta: "Boys u/11, 6th", d: 14.38 },
        { name: "Liam McGeer", meta: "Boys u/13, 6th", d: 13.61, pb: true },
        { name: "Ben Hattingh", meta: "Boys u/13, 9th", d: 13.49, pb: true },
        { name: "Lindie Botha", meta: "Girls u/11, 6th", d: 11.80, pb: true },
        { name: "Milaaika Nel", meta: "Girls u/13, 6th", d: 11.55 },
        { name: "Joané Botha", meta: "Girls u/13, 8th", d: 11.49, pb: true },
      ],
    },
    discus: {
      max: 50, step: 10, color: "#2ec4c9",
      marks: [
        { name: "Liam McGeer", meta: "Boys u/13, 6th", d: 42.38, pb: true },
        { name: "Ben Hattingh", meta: "Boys u/13", d: 38.22, pb: true },
        { name: "Juvhan Fourie", meta: "Boys u/13", d: 35.33, pb: true },
        { name: "Joané Botha", meta: "Girls u/13, 9th", d: 35.30 },
      ],
    },
  };
  const svg = document.querySelector("[data-sector]");
  const list = document.querySelector("[data-marks]");
  if (svg && list) {
    const NS = "http://www.w3.org/2000/svg";
    const CX = 300, CY = 600, R = 560;
    const HALF = (34.92 / 2) * Math.PI / 180;
    const el = (tag, attrs = {}, parent) => {
      const n = document.createElementNS(NS, tag);
      for (const k in attrs) n.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(n);
      return n;
    };
    const pt = (r, a) => [CX + r * Math.sin(a), CY - r * Math.cos(a)];

    // static layer
    const defs = el("defs", {}, svg);
    const grad = el("linearGradient", { id: "wedgeFill", x1: "0", y1: "1", x2: "0", y2: "0" }, defs);
    el("stop", { offset: "0", "stop-color": "#2ec4c9", "stop-opacity": ".22" }, grad);
    el("stop", { offset: "1", "stop-color": "#2ec4c9", "stop-opacity": ".03" }, grad);
    const [lx, ly] = pt(R, -HALF), [rx, ry] = pt(R, HALF);
    el("path", { class: "wedge", d: `M${CX} ${CY} L${lx} ${ly} A${R} ${R} 0 0 1 ${rx} ${ry} Z` }, svg);
    const arcs = el("g", {}, svg);
    const dots = el("g", {}, svg);
    el("circle", { class: "circle-ring", cx: CX, cy: CY, r: 14 }, svg);
    const tip = el("g", { class: "tip", opacity: "0", "pointer-events": "none" }, svg);
    const tipRect = el("rect", { rx: 3, height: 30 }, tip);
    const tipText = el("text", { y: 20 }, tip);

    let rows = [], nodes = [];
    const showTip = (i, on) => {
      rows.forEach((r, j) => r.classList.toggle("is-hot", on && j === i));
      nodes.forEach((n, j) => n.classList.toggle("is-hot", on && j === i));
      if (!on) { tip.setAttribute("opacity", "0"); return; }
      const n = nodes[i];
      tipText.textContent = `${n.dataset.name}  ${n.dataset.d} m`;
      const w = tipText.getComputedTextLength() + 20;
      tipRect.setAttribute("width", w);
      tipText.setAttribute("x", 10);
      let x = Number(n.dataset.x) - w / 2;
      x = Math.max(4, Math.min(600 - w - 4, x));
      tip.setAttribute("transform", `translate(${x} ${Number(n.dataset.y) - 46})`);
      tip.setAttribute("opacity", "1");
    };

    const render = (key) => {
      const set = DATA[key];
      arcs.replaceChildren(); dots.replaceChildren(); list.replaceChildren();
      const scale = (R - 30) / set.max;
      for (let m = set.step; m <= set.max; m += set.step) {
        const r = m * scale;
        const [ax, ay] = pt(r, -HALF), [bx, by] = pt(r, HALF);
        el("path", { class: "arc", d: `M${ax} ${ay} A${r} ${r} 0 0 1 ${bx} ${by}` }, arcs);
        const t = el("text", { class: "arc-label", x: bx + 8, y: by + 4 }, arcs);
        t.textContent = `${m} m`;
      }
      // spread the dots across the sector so close marks don't overlap
      const order = [0.15, 0.85, 0.5, 0.3, 0.7, 0.05, 0.95];
      nodes = set.marks.map((mk, i) => {
        const ang = -HALF * 0.8 + (order[i % order.length]) * HALF * 1.6;
        const [x, y] = pt(mk.d * scale, ang);
        const g = el("g", { class: "dot" + (reduce ? "" : " dot-in"), tabindex: "0", role: "button", "aria-label": `${mk.name}, ${mk.d} metres` }, dots);
        g.style.animationDelay = `${120 + i * 90}ms`;
        el("circle", { cx: x, cy: y, r: 11, fill: set.color }, g);
        g.dataset.name = mk.name; g.dataset.d = mk.d.toFixed(2); g.dataset.x = x; g.dataset.y = y;
        g.addEventListener("mouseenter", () => showTip(i, true));
        g.addEventListener("mouseleave", () => showTip(i, false));
        g.addEventListener("focus", () => showTip(i, true));
        g.addEventListener("blur", () => showTip(i, false));
        g.addEventListener("click", () => showTip(i, true));
        return g;
      });
      rows = set.marks.map((mk, i) => {
        const li = document.createElement("li");
        li.className = "mark";
        li.style.animationDelay = `${i * 60}ms`;
        li.innerHTML = `<span class="mark__who">${mk.name}${mk.pb ? '<span class="mark__pb">PB</span>' : ""}<small>${mk.meta}</small></span><span class="mark__dist">${mk.d.toFixed(2)} m</span>`;
        li.addEventListener("mouseenter", () => showTip(i, true));
        li.addEventListener("mouseleave", () => showTip(i, false));
        list.appendChild(li);
        return li;
      });
      showTip(0, false);
    };

    document.querySelectorAll("[data-event]").forEach((b) => {
      b.addEventListener("click", () => {
        document.querySelectorAll("[data-event]").forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-selected", String(x === b)); });
        render(b.dataset.event);
      });
    });
    // draw when the section comes into view, so the dots animate in
    const so = new IntersectionObserver(([e]) => { if (e.isIntersecting) { render("shot"); so.disconnect(); } }, { threshold: 0.25 });
    so.observe(svg);
  }

  /* ---------- reel: duplicate for a seamless loop ---------- */
  const reel = document.querySelector("[data-reel]");
  if (reel && !reduce) {
    [...reel.children].forEach((img) => {
      const c = img.cloneNode(true);
      c.alt = "";
      c.setAttribute("aria-hidden", "true");
      reel.appendChild(c);
    });
  }

  /* ---------- clinic button presets the form ---------- */
  document.querySelector("[data-clinic]")?.addEventListener("click", () => {
    const type = document.getElementById("f-type");
    if (type) type.value = "School or club clinic";
  });

  /* ---------- booking form → WhatsApp ---------- */
  const form = document.querySelector("[data-form]");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(form);
      let ok = true;
      [["athlete", "f-athlete"], ["name", "f-name"]].forEach(([key, id]) => {
        const input = document.getElementById(id);
        const err = document.getElementById(`${id}-err`);
        const bad = !String(f.get(key) || "").trim();
        input.closest(".field").classList.toggle("has-err", bad);
        input.setAttribute("aria-invalid", String(bad));
        if (err) { err.hidden = !bad; input.setAttribute("aria-describedby", `${id}-err`); }
        if (bad && ok) { input.focus(); ok = false; }
      });
      if (!ok) return;
      const v = (k) => String(f.get(k) || "").trim();
      const lines = [
        "Hi SMART Throwers Academy, I'd like to book.",
        "",
        `Athlete: ${v("athlete")}${v("age") ? ` (${v("age")})` : ""}`,
        `Event: ${v("event")}`,
        `Venue: ${v("venue")}`,
        `Booking: ${v("type")}`,
        `My name: ${v("name")}`,
      ];
      if (v("phone")) lines.push(`Cell: ${v("phone")}`);
      if (v("msg")) lines.push("", v("msg"));
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
    });
  }

  document.querySelectorAll("[data-year]").forEach((y) => { y.textContent = new Date().getFullYear(); });
})();
