(() => {
  "use strict";

  /* ---- config (js/data.js) ---- */
  const config = window.SITE_CONFIG || {};
  const tax = window.TAX_RULES || {
    inheritance: { baseDeduction: 3000, perHeir: 600, formula: "3,000万円 ＋ 600万円 × {n}人" },
    lifeInsurance: { perHeir: 500, formula: "500万円 × {n}人" },
    annualGift: { exempt: 110, horizon: 10, formula: "110万円 × 10年" }
  };

  /* data-year / data-edition / data-updated 付き要素へ一括反映 */
  function applyConfig() {
    if (config.year) {
      document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = config.year; });
    }
    if (config.edition) {
      document.querySelectorAll("[data-edition]").forEach((el) => { el.textContent = config.edition; });
      document.title = `終活は、生の設計である ── ${config.edition}・日本の終活ハンドブック`;
    }
    if (config.updatedLabel) {
      document.querySelectorAll("[data-updated]").forEach((el) => { el.textContent = config.updatedLabel; });
    }
  }
  applyConfig();

  /* reveal on scroll */
  const revealTargets = document.querySelectorAll(
    ".section-head, .trend-card, .service-card, .digital-card, .calc-card, .check-group, .rail-item, .table-scroller"
  );
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealTargets.forEach((el, i) => {
      el.classList.add("reveal");
      el.style.transitionDelay = `${(i % 3) * 60}ms`;
      io.observe(el);
    });
  }

  /* nav current-section highlight */
  const navLinks = document.querySelectorAll(".site-nav a");
  const sectionIds = [...navLinks].map((a) => a.getAttribute("href").slice(1));
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${entry.target.id}`));
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    sectionIds.forEach((id) => {
      const sec = document.getElementById(id);
      if (sec) sectionObserver.observe(sec);
    });
  }

  /* inheritance calculator (TAX_RULES から生成) */
  const heirsCount = document.getElementById("heirs-count");
  const heirsDec = document.getElementById("heirs-dec");
  const heirsInc = document.getElementById("heirs-inc");
  const hasSpouse = document.getElementById("has-spouse");
  const deductionEl = document.getElementById("deduction");
  const insuranceEl = document.getElementById("insurance");
  const giftEl = document.getElementById("gift");

  const fmt = (n) => `${n.toLocaleString("ja-JP")}万円`;

  let heirs = 2;
  const MIN_HEIRS = 1;
  const MAX_HEIRS = 15;

  function renderCalc() {
    const total = heirs + (hasSpouse.checked ? 1 : 0);
    const inh = tax.inheritance;
    const ins = tax.lifeInsurance;
    const gift = tax.annualGift;
    heirsCount.textContent = `${heirs}人`;
    deductionEl.textContent = fmt(inh.baseDeduction + inh.perHeir * total);
    document.getElementById("deduction-formula").textContent = inh.formula.replace("{n}", total);
    insuranceEl.textContent = fmt(ins.perHeir * total);
    document.getElementById("insurance-formula").textContent = ins.formula.replace("{n}", total);
    giftEl.textContent = fmt(gift.exempt * gift.horizon);
    document.getElementById("gift-formula").textContent = gift.formula;
  }

  heirsDec.addEventListener("click", () => {
    heirs = Math.max(MIN_HEIRS, heirs - 1);
    renderCalc();
  });
  heirsInc.addEventListener("click", () => {
    heirs = Math.min(MAX_HEIRS, heirs + 1);
    renderCalc();
  });
  hasSpouse.addEventListener("change", renderCalc);
  renderCalc();

  /* checklist with localStorage */
  const STORAGE_KEY = config.storageKey || "shukatsu-handbook.checklist.v1";
  const checkboxes = document.querySelectorAll("#check-grid input[type='checkbox']");
  const progressEl = document.getElementById("check-progress");
  const progressBar = progressEl.querySelector(".progress-bar");

  function loadChecks() {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (e) {
      saved = {};
    }
    checkboxes.forEach((cb, i) => {
      cb.checked = Boolean(saved[i]);
    });
    updateProgress();
  }

  function saveChecks() {
    const data = {};
    checkboxes.forEach((cb, i) => {
      if (cb.checked) data[i] = true;
    });
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      /* storage unavailable: keep in-memory state only */
    }
  }

  function updateProgress() {
    const total = checkboxes.length;
    const done = [...checkboxes].filter((cb) => cb.checked).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    progressBar.style.width = `${pct}%`;
    progressEl.setAttribute("aria-valuenow", String(pct));
    progressEl.setAttribute("aria-label", `手配リストの進捗 ${done}/${total}件`);
  }

  checkboxes.forEach((cb) => {
    cb.addEventListener("change", () => {
      saveChecks();
      updateProgress();
    });
  });

  loadChecks();

  /* print / reset */
  document.getElementById("print-btn").addEventListener("click", () => window.print());

  document.getElementById("reset-btn").addEventListener("click", () => {
    if (!window.confirm("チェック記録をすべて消します。よろしいですか？")) return;
    checkboxes.forEach((cb) => { cb.checked = false; });
    saveChecks();
    updateProgress();
  });
})();
