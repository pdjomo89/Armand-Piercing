// Armand Piercing — interactions
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Year
  $("#year").textContent = new Date().getFullYear();

  // Language state (the switch itself is wired at the bottom)
  const I18N = window.I18N || { text: {}, attrs: {}, points: {}, ui: { en: {} } };
  let lang = "en";
  const ui = (k, vars = {}) =>
    (I18N.ui[lang]?.[k] ?? I18N.ui.en[k] ?? k).replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? "");
  const locale = () => (lang === "fr" ? "fr-CA" : "en-CA");
  // Prices are in Canadian dollars: "$65" in English, "65 $" in Canadian French
  const cad = (n) =>
    new Intl.NumberFormat(locale(), { style: "currency", currency: "CAD", currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }).format(n);
  const renderPrices = () => $$("[data-cad]:not(.pt)").forEach((el) => (el.textContent = cad(+el.dataset.cad)));

  // Nav: scrolled state + mobile toggle
  const nav = $("#nav");
  const onScroll = () => {
    nav.classList.toggle("is-scrolled", window.scrollY > 40);
    const max = document.documentElement.scrollHeight - innerHeight;
    nav.style.setProperty("--progress", max > 0 ? Math.min(scrollY / max, 1).toFixed(4) : 0);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const toggle = $("#navToggle");
  const links = $("#navLinks");
  const setMenu = (open) => {
    links.classList.toggle("is-open", open);
    nav.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", ui(open ? "menuClose" : "menuOpen"));
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setMenu(!links.classList.contains("is-open")));
  $$("a", links).forEach((a) => a.addEventListener("click", () => setMenu(false)));

  // Reveal on scroll (staggered within each section)
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-visible");
        io.unobserve(e.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  $$("section, .marquee").forEach((sec) =>
    $$(".reveal", sec).forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i, 6) * 0.09}s`;
    })
  );
  $$(".reveal").forEach((el) => io.observe(el));

  // Count-up stats
  const counter = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const end = +el.dataset.count;
        const suffix = el.dataset.suffix || (end >= 1000 ? "+" : "");
        const dur = 2000;
        const t0 = performance.now();
        const tick = (t) => {
          const p = Math.min((t - t0) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(end * eased).toLocaleString(locale()) + (p === 1 ? suffix : "");
          if (p < 1) requestAnimationFrame(tick);
          else el.dataset.done = suffix;
        };
        requestAnimationFrame(tick);
        counter.unobserve(el);
      });
    },
    { threshold: 0.6 }
  );
  $$("[data-count]").forEach((el) => counter.observe(el));

  // Piercing map
  const detail = $("#mapDetail");
  const pts = $$(".pt");
  let activePt = null;
  const ptText = (pt) => {
    const fr = lang === "fr" ? I18N.points[pt.dataset.name] : null;
    const unit = (str) => str.replace("months", ui("months")).replace("weeks", ui("weeks"));
    return {
      name: fr?.name || pt.dataset.name,
      desc: fr?.desc || pt.dataset.desc,
      heal: `${ui("healing")} · ${unit(pt.dataset.heal)}`,
      price: `${ui("from")} ${cad(+pt.dataset.cad)}`,
    };
  };
  const showPoint = (pt) => {
    activePt = pt;
    pts.forEach((p) => p.classList.toggle("is-active", p === pt));
    detail.classList.remove("is-changing");
    void detail.offsetWidth; // restart animation
    detail.classList.add("is-changing");
    const t = ptText(pt);
    $(".map__detail-tag", detail).textContent = ui("placement");
    $("#mapName").textContent = t.name;
    $("#mapDesc").textContent = t.desc;
    $("#mapHeal").textContent = t.heal;
    $("#mapPrice").textContent = t.price;
  };
  pts.forEach((pt) => {
    pt.setAttribute("tabindex", "0");
    pt.setAttribute("role", "button");
    pt.addEventListener("mouseenter", () => showPoint(pt));
    pt.addEventListener("click", () => showPoint(pt));
    pt.addEventListener("focus", () => showPoint(pt));
  });

  // Card spotlight + gentle tilt
  $$(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);
      const rx = (y / r.height - 0.5) * -6;
      const ry = (x / r.width - 0.5) * 6;
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => (card.style.transform = ""));
  });

  // Hero parallax on the orbit
  const orbit = $(".hero__art");
  if (orbit && matchMedia("(hover: hover)").matches) {
    window.addEventListener("pointermove", (e) => {
      const x = (e.clientX / innerWidth - 0.5) * 20;
      const y = (e.clientY / innerHeight - 0.5) * 20;
      orbit.style.transform = `translate(${x}px, ${y}px)`;
    });
  }

  // Custom cursor
  const cursor = $(".cursor");
  if (matchMedia("(hover: hover)").matches) {
    let cx = 0, cy = 0, tx = 0, ty = 0;
    window.addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      cursor.style.opacity = 1;
    });
    document.addEventListener("pointerleave", () => (cursor.style.opacity = 0));
    const loop = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      cursor.style.left = `${cx}px`;
      cursor.style.top = `${cy}px`;
      requestAnimationFrame(loop);
    };
    loop();
    $$("a, button, .pt, summary, .card").forEach((el) => {
      el.addEventListener("pointerenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("pointerleave", () => cursor.classList.remove("is-hover"));
    });
  }

  // Testimonials slider
  const quotes = $$(".quote");
  const dotsWrap = $("#quoteDots");
  let qi = 0, qTimer;
  const showQuote = (i) => {
    qi = i;
    quotes.forEach((q, n) => q.classList.toggle("is-active", n === i));
    $$("button", dotsWrap).forEach((d, n) => d.classList.toggle("is-active", n === i));
  };
  quotes.forEach((_, i) => {
    const b = document.createElement("button");
    b.addEventListener("click", () => { showQuote(i); restart(); });
    dotsWrap.appendChild(b);
  });
  const restart = () => {
    clearInterval(qTimer);
    qTimer = setInterval(() => showQuote((qi + 1) % quotes.length), 6000);
  };
  showQuote(0);
  restart();

  // Gallery lightbox
  const lb = $("#lightbox");
  const shots = $$(".shot__btn");
  let li = 0, lastFocus = null;
  const showShot = (i) => {
    li = (i + shots.length) % shots.length;
    const btn = shots[li];
    const img = $("img", btn);
    $("#lbSource").srcset = `${btn.dataset.full}.webp`;
    $("#lbImg").src = `${btn.dataset.full}.jpg`;
    $("#lbImg").alt = img.alt;
    $("#lbNum").textContent = String(li + 1).padStart(2, "0");
    $("#lbCap").textContent = btn.closest(".shot").querySelector("[data-i18n]").textContent;
    $(".lightbox__fig", lb).animate?.([{ opacity: 0, transform: "scale(.98)" }, { opacity: 1, transform: "none" }], { duration: 350, easing: "ease-out" });
  };
  const openShot = (i) => {
    lastFocus = document.activeElement;
    showShot(i);
    if (typeof lb.showModal === "function") lb.showModal(); else lb.setAttribute("open", "");
    document.body.style.overflow = "hidden";
  };
  const closeShot = () => {
    if (lb.open && lb.close) lb.close(); // fires "close" below
    else { lb.removeAttribute("open"); afterClose(); }
  };
  const afterClose = () => {
    document.body.style.overflow = "";
    goTo(li, false); // keep the carousel on the photo last viewed
    lastFocus?.focus({ preventScroll: true });
  };

  // ---------- Gallery carousel ----------
  const track = $("#shots");
  const figs = $$(".shot", track);
  const N = figs.length;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad2 = (n) => String(n).padStart(2, "0");
  const prog = $("#galProgress");
  let gi = 0;
  prog.style.setProperty("--n", N);
  $("#galTot").textContent = pad2(N);

  const setActive = (i) => {
    gi = i;
    figs.forEach((f, n) => f.classList.toggle("is-active", n === i));
    $("#galCur").textContent = pad2(i + 1);
    prog.style.setProperty("--i", i);
  };
  function goTo(i, smooth = true) {
    i = (i + N) % N;
    const f = figs[i];
    const left = f.offsetLeft - (track.clientWidth - f.offsetWidth) / 2;
    track.scrollTo({ left, behavior: smooth && !reduce ? "smooth" : "auto" });
    setActive(i);
  }
  // Which slide is closest to the centre?
  const nearest = () => {
    const mid = track.scrollLeft + track.clientWidth / 2;
    let best = 0, dist = Infinity;
    figs.forEach((f, n) => {
      const d = Math.abs(f.offsetLeft + f.offsetWidth / 2 - mid);
      if (d < dist) { dist = d; best = n; }
    });
    return best;
  };
  let raf = 0;
  track.addEventListener("scroll", () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const best = nearest();
      if (best !== gi) setActive(best);
    });
  }, { passive: true });

  $("#galPrev").addEventListener("click", () => goTo(gi - 1));
  $("#galNext").addEventListener("click", () => goTo(gi + 1));
  prog.addEventListener("click", (e) => {
    const r = prog.getBoundingClientRect();
    goTo(Math.min(N - 1, Math.floor(((e.clientX - r.left) / r.width) * N)));
  });
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); goTo(gi - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); goTo(gi + 1); }
    if (e.key === "Enter") openShot(gi);
  });

  // Mouse drag (touch screens use native swipe)
  let drag = null, dragged = false;
  track.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag = { x: e.clientX, left: track.scrollLeft };
    dragged = false;
  });
  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!dragged && Math.abs(dx) > 6) { dragged = true; track.classList.add("is-dragging"); }
    if (dragged) track.scrollLeft = drag.left - dx;
  });
  window.addEventListener("pointerup", () => {
    if (!drag) return;
    drag = null;
    if (dragged) {
      track.classList.remove("is-dragging");
      goTo(nearest()); // settle on the slide nearest the centre
      setTimeout(() => (dragged = false), 0);
    }
  });

  // Click: a side photo slides to the centre; the centred one opens full screen
  shots.forEach((b, i) =>
    b.addEventListener("click", () => {
      if (dragged) return;
      if (i !== gi) goTo(i);
      else openShot(i);
    })
  );
  addEventListener("resize", () => goTo(gi, false));
  // Open on the second photo so there are photos on both sides of the centre
  goTo(Math.min(1, N - 1), false);
  $("#lbClose").addEventListener("click", closeShot);
  $("#lbPrev").addEventListener("click", () => showShot(li - 1));
  $("#lbNext").addEventListener("click", () => showShot(li + 1));
  lb.addEventListener("close", afterClose); // close button, backdrop click and Esc all land here
  lb.addEventListener("click", (e) => { if (e.target === lb) closeShot(); });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") showShot(li - 1);
    if (e.key === "ArrowRight") showShot(li + 1);
  });
  // Swipe on touch screens
  let sx = null;
  lb.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) showShot(li + (dx < 0 ? 1 : -1));
    sx = null;
  });

  // FAQ: only one open at a time
  const faqs = $$(".faq details");
  faqs.forEach((d) =>
    d.addEventListener("toggle", () => {
      if (d.open) faqs.forEach((o) => o !== d && (o.open = false));
    })
  );

  // Booking form: the request is routed to the studio's phone as a pre-filled text message (SMS).
  // On phones the messaging app opens automatically; on computers the request is shown with Text / Call / Copy.
  const STUDIO_SMS = "+15793661728";
  const UA = navigator.userAgent;
  const isPhone = /Android|iPhone|iPad|iPod|Mobile/i.test(UA) && matchMedia("(pointer: coarse)").matches;
  const smsSep = /iPhone|iPad|iPod|Macintosh/.test(UA) ? "&" : "?"; // Apple devices use "&body=", others "?body="
  const form = $("#bookForm");
  const msg = $("#bookMsg");
  const dateInput = $("#f-date");
  const today = new Date();
  dateInput.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  let lastMsg = null;
  const renderMsg = () => (msg.textContent = lastMsg ? ui(lastMsg.key, lastMsg.vars) : "");

  const sent = $("#bookSent");
  let lastReq = null; // values of the last valid request; re-rendered if the language changes
  const fmtDate = (v) => {
    if (!v) return "";
    const [y, m, d] = v.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  };
  const buildRequest = (r) => {
    const service = $("#f-service").options[r.serviceIndex]?.textContent.trim() || "";
    const c = lang === "fr" ? "\u00a0: " : ": "; // French puts a space before the colon
    const lines = [ui("reqTitle"), "", `${ui("reqName")}${c}${r.name}`, `${ui("reqService")}${c}${service}`];
    if (r.date) lines.push(`${ui("reqDate")}${c}${fmtDate(r.date)}`);
    if (r.email) lines.push(`${ui("reqEmail")}${c}${r.email}`);
    if (r.notes) lines.push(`${ui("reqNotes")}${c}${r.notes}`);
    return lines.join("\n");
  };
  const smsHref = (text) => `sms:${STUDIO_SMS}${smsSep}body=${encodeURIComponent(text)}`;
  const renderSent = () => {
    if (!lastReq) return;
    const text = buildRequest(lastReq);
    $("#sentTitle").textContent = ui(isPhone ? "sentTitleMobile" : "sentTitleDesktop");
    $("#sentText").textContent = ui(isPhone ? "sentTextMobile" : "sentTextDesktop");
    $("#sentPreview").textContent = text;
    $("#sentSms").href = smsHref(text);
    $("#sentSms").textContent = ui("sentSms");
    $("#sentCall").textContent = `${ui("sentCall")} 579 366-1728`;
    $("#sentCopy").textContent = ui("sentCopy");
    return text;
  };
  $("#sentCopy").addEventListener("click", async () => {
    const text = $("#sentPreview").textContent;
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      // Fallback: select the text so it can be copied manually
      const range = document.createRange();
      range.selectNodeContents($("#sentPreview"));
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
      try { document.execCommand("copy"); } catch (_) {}
    }
    $("#sentCopy").textContent = ui("sentCopied");
    setTimeout(() => ($("#sentCopy").textContent = ui("sentCopy")), 2200);
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    $$("[required]", form).forEach((f) => {
      const valid = f.checkValidity();
      f.closest(".field").classList.toggle("is-invalid", !valid);
      if (!valid) ok = false;
    });
    if (!ok) {
      lastMsg = { key: "formError" };
      renderMsg();
      return;
    }
    lastMsg = null;
    renderMsg();
    lastReq = {
      name: $("#f-name").value.trim(),
      email: $("#f-email").value.trim(),
      serviceIndex: $("#f-service").selectedIndex,
      date: dateInput.value,
      notes: $("#f-notes").value.trim(),
    };
    const text = renderSent();
    sent.hidden = false;
    sent.animate?.([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 500, easing: "ease-out" });
    sent.scrollIntoView({ behavior: "smooth", block: "nearest" });
    if (isPhone) window.location.href = smsHref(text); // opens the messaging app, pre-filled
    form.reset();
  });

  // ---------- Language switch (EN / FR) ----------
  const EN = {}; // original English, captured from the page so index.html stays the source of truth
  $$("[data-i18n]").forEach((el) => (EN[el.dataset.i18n] = el.innerHTML));
  const attrEls = $$("[data-i18n-aria-label], [data-i18n-alt]");
  const langBtns = $$(".lang button");

  const applyLang = (next, animate = true) => {
    lang = next === "fr" ? "fr" : "en";
    const run = () => {
      document.documentElement.lang = lang;
      document.title = ui("title");
      $('meta[name="description"]')?.setAttribute("content", ui("metaDesc"));

      $$("[data-i18n]").forEach((el) => {
        const k = el.dataset.i18n;
        el.innerHTML = lang === "fr" ? I18N.text[k]?.fr ?? EN[k] : EN[k];
      });
      attrEls.forEach((el) => {
        ["aria-label", "alt"].forEach((attr) => {
          const k = el.getAttribute(`data-i18n-${attr}`);
          if (k) el.setAttribute(attr, I18N.attrs[k]?.[lang] ?? I18N.attrs[k]?.en ?? "");
        });
      });

      pts.forEach((pt) => pt.setAttribute("aria-label", ptText(pt).name));
      if (activePt) showPoint(activePt);
      $$("button", dotsWrap).forEach((b, i) => b.setAttribute("aria-label", ui("showQuote", { n: i + 1 })));
      toggle.setAttribute("aria-label", ui(links.classList.contains("is-open") ? "menuClose" : "menuOpen"));
      $$("[data-done]").forEach((el) => (el.textContent = (+el.dataset.count).toLocaleString(locale()) + el.dataset.done));
      renderMsg();
      renderPrices();
      renderSent();
      if (lb.open) showShot(li);

      langBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
      $(".lang")?.setAttribute("data-active", lang);
    };

    run();
    if (!animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Soft fade-in of the swapped text (skips elements still waiting for their scroll reveal)
    $$("[data-i18n]").forEach((el) => {
      const r = el.closest(".reveal");
      if (r && !r.classList.contains("is-visible")) return;
      el.animate?.([{ opacity: 0, filter: "blur(3px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 450, easing: "ease-out" });
    });
  };

  langBtns.forEach((b) =>
    b.addEventListener("click", () => {
      if (b.dataset.lang === lang) return;
      applyLang(b.dataset.lang);
      try { localStorage.setItem("armand-lang", lang); } catch (_) {}
    })
  );

  // Initial language: saved choice, else the browser's language
  let saved = null;
  try { saved = localStorage.getItem("armand-lang"); } catch (_) {}
  applyLang(saved || ((navigator.language || "").toLowerCase().startsWith("fr") ? "fr" : "en"), false);
})();
