(function () {
  const root = document.documentElement;
  const themeBtn = document.getElementById("themeToggle");
  const langBtn = document.getElementById("langToggle");
  const bootstrapCss = document.getElementById("bootstrapCss");
  const loader = document.getElementById("langLoader");

  const FADE_TIME = 400;
  const WAIT_TIME = 900;
  let isSwitching = false;

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function save(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  }

  const translations = [];

  document.querySelectorAll("[data-en]").forEach((el) => {
    translations.push({ el, attr: null, ar: el.textContent.trim(), en: el.dataset.en });
  });

  [["data-en-alt", "alt"], ["data-en-aria-label", "aria-label"]].forEach(([source, attr]) => {
    document.querySelectorAll(`[${source}]`).forEach((el) => {
      translations.push({ el, attr, ar: el.getAttribute(attr), en: el.getAttribute(source) });
    });
  });

  function applyLanguage(lang) {
    const isEnglish = lang === "en";

    root.lang = lang;
    root.dir = isEnglish ? "ltr" : "rtl";

    const file = isEnglish ? "bootstrap.min.css" : "bootstrap.rtl.min.css";
    const href = bootstrapCss.href.replace(/bootstrap(\.rtl)?\.min\.css/, file);
    if (bootstrapCss.href !== href) bootstrapCss.href = href;

    translations.forEach(({ el, attr, ar, en }) => {
      const value = isEnglish ? en : ar;
      if (attr) el.setAttribute(attr, value);
      else el.textContent = value;
    });

    document.querySelectorAll("a[data-msg]").forEach((link) => {
      const message = isEnglish ? link.dataset.msgEn : link.dataset.msg;
      const url = new URL(link.href);
      link.href = `${url.origin}${url.pathname}?text=${encodeURIComponent(message)}`;
    });

    langBtn.textContent = isEnglish ? "ع" : "EN";
    langBtn.setAttribute("aria-label", isEnglish ? "التبديل للعربية" : "Switch to English");

    updateThemeLabel();
  }

  function updateThemeLabel() {
    const isLight = root.dataset.theme === "light";
    const isEnglish = root.lang === "en";
    const label = isLight
      ? (isEnglish ? "Switch to dark mode" : "تفعيل الوضع الداكن")
      : (isEnglish ? "Switch to light mode" : "تفعيل الوضع الفاتح");
    themeBtn.setAttribute("aria-label", label);
    themeBtn.title = label;
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    root.setAttribute("data-bs-theme", theme);
    updateThemeLabel();
  }

  themeBtn.addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    applyTheme(next);
    save("Hora-theme", next);
  });

  langBtn.addEventListener("click", async () => {
    if (isSwitching) return;
    isSwitching = true;

    const next = root.lang === "en" ? "ar" : "en";
    loader.classList.add("show");
    await wait(FADE_TIME);

    const cssReady = new Promise((resolve) => {
      bootstrapCss.onload = bootstrapCss.onerror = resolve;
      setTimeout(resolve, 3000);
    });
    applyLanguage(next);
    save("Hora-lang", next);
    await Promise.all([cssReady, wait(WAIT_TIME)]);

    loader.classList.remove("show");
    await wait(FADE_TIME);
    isSwitching = false;
  });

  applyLanguage(root.lang === "en" ? "en" : "ar");

  const nav = document.getElementById("mainNav");
  document.querySelectorAll("#mainNav .nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth < 992 && nav.classList.contains("show")) {
        bootstrap.Collapse.getOrCreateInstance(nav).hide();
      }
    });
  });
})();