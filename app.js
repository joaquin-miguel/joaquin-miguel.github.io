"use strict";

(function () {
  /* ========================================================================
     1. Configuration & Constants
     ======================================================================== */

  const STORAGE_KEYS = Object.freeze({
    lang: "portfolio_lang",
    theme: "portfolio_theme",
  });

  const VALID_LANGS = new Set(["es", "en"]);
  const VALID_THEMES = new Set(["light", "dark"]);

  const CV_FILES = Object.freeze({
    es: {
      href: "./cv/CV_Joaquin_Miguel_ES.pdf",
      filename: "CV_Joaquin_Miguel_ES.pdf",
    },
    en: {
      href: "./cv/CV_Joaquin_Miguel_EN.pdf",
      filename: "CV_Joaquin_Miguel_EN.pdf",
    },
  });

  /**
   * Prefix and exact-match sets for Latin American IANA time zones.
   * Covers canonical tzdata identifiers plus legacy ICU aliases (e.g. America/Buenos_Aires,
   * Mexico/*, Chile/*, Brazil/*, Cuba) while strictly excluding US/Canada zones under America/*.
   */
  const LATAM_TIMEZONE_PREFIXES = Object.freeze([
    "America/Argentina/",
    "Mexico/",
    "Chile/",
    "Brazil/",
  ]);

  const LATAM_TIMEZONES = new Set([
    // Argentina (legacy ICU aliases outside America/Argentina/*)
    "America/Buenos_Aires",
    "America/Catamarca",
    "America/Cordoba",
    "America/Jujuy",
    "America/Mendoza",
    "America/Rosario",
    // South America
    "America/Asuncion",
    "America/Bogota",
    "America/Caracas",
    "America/Coyhaique",
    "America/Guayaquil",
    "America/La_Paz",
    "America/Lima",
    "America/Montevideo",
    "America/Punta_Arenas",
    "America/Santiago",
    "Pacific/Easter",
    "Pacific/Galapagos",
    // Brazil
    "America/Araguaina",
    "America/Bahia",
    "America/Belem",
    "America/Boa_Vista",
    "America/Campo_Grande",
    "America/Cuiaba",
    "America/Eirunepe",
    "America/Fortaleza",
    "America/Maceio",
    "America/Manaus",
    "America/Noronha",
    "America/Porto_Acre",
    "America/Porto_Velho",
    "America/Recife",
    "America/Rio_Branco",
    "America/Santarem",
    "America/Sao_Paulo",
    // Mexico
    "America/Bahia_Banderas",
    "America/Cancun",
    "America/Chihuahua",
    "America/Ciudad_Juarez",
    "America/Ensenada",
    "America/Hermosillo",
    "America/Matamoros",
    "America/Mazatlan",
    "America/Merida",
    "America/Mexico_City",
    "America/Monterrey",
    "America/Ojinaga",
    "America/Santa_Isabel",
    "America/Tijuana",
    // Central America & Caribbean (LatAm)
    "America/Belize",
    "America/Costa_Rica",
    "America/El_Salvador",
    "America/Guatemala",
    "America/Havana",
    "America/Managua",
    "America/Panama",
    "America/Port-au-Prince",
    "America/Puerto_Rico",
    "America/Santo_Domingo",
    "America/Tegucigalpa",
    "Cuba",
  ]);

  // Generic zones emitted by privacy-hardened browsers (e.g. resistFingerprinting)
  const GENERIC_TIMEZONES = new Set(["UTC", "Etc/UTC", "Etc/GMT", "GMT"]);

  // BCP 47 region subtags for Latin America (used only when timezone is generic or unavailable)
  const LATAM_LOCALE_REGIONS = new Set([
    "419",
    "AR",
    "BO",
    "BR",
    "CL",
    "CO",
    "CR",
    "CU",
    "DO",
    "EC",
    "GT",
    "HN",
    "HT",
    "MX",
    "NI",
    "PA",
    "PE",
    "PR",
    "PY",
    "SV",
    "UY",
    "VE",
  ]);

  /* ========================================================================
     2. Translations Dictionary (ES / EN)
     ======================================================================== */

  const TRANSLATIONS = Object.freeze({
    es: {
      meta: {
        title: "Joaquín Miguel — Analista de Sistemas, Infraestructura y Datos",
        description:
          "Joaquín Miguel — Analista de Sistemas, Infraestructura y Datos. Python, SQL, PostgreSQL, Linux y Docker.",
      },
      a11y: {
        skipToContent: "Saltar al contenido principal",
        langGroup: "Selector de idioma",
        primaryLinks: "Enlaces principales",
        stackList: "Tecnologías utilizadas",
        switchToDark: "Activar modo oscuro",
        switchToLight: "Activar modo claro",
      },
      header: {
        subtitle: "Analista de Sistemas, Infraestructura y Datos · Python · SQL · Docker",
        cvLabel: "Descargar CV (PDF)",
      },
      about: {
        heading: "Sobre mí",
        body: "Estudiante avanzado de la Licenciatura en Ciencia de Datos (UNSAM, 70% completado) con más de 3 años de experiencia implementando, integrando y administrando sistemas en producción sobre Linux, Docker y PostgreSQL para más de 7.000 usuarios activos. Enfocado en conectar aplicaciones, automatizar circuitos operativos y desarrollar herramientas backend y web con Python y SQL.",
      },
      projects: {
        heading: "Proyectos",
        chanchito: {
          demoLabel: "Ver demo",
          demoAria: "Abrir demo en vivo de el-chanchito",
          repoAria: "Ver repositorio de el-chanchito en GitHub",
          summary:
            "Gestor de finanzas personales open-source, self-hosted y single-owner. Reemplaza planillas manuales por una PWA accesible desde la nube para registrar gastos diarios y proyectar presupuestos de futuros viajes.",
          bullets: [
            "Base de datos PostgreSQL 18.7 con aislamiento por esquema (negocio) y roles de mínimo privilegio (owner exclusivo para migraciones Alembic; rol chanchito_app sin DDL para la API) y hashing Argon2id.",
            "Backend en Python 3.15+ (uv), FastAPI, Pydantic v2 y SQLAlchemy 2.0 (psycopg 3), con calidad de código verificada mediante ruff, mypy --strict y pytest.",
            "Frontend PWA en React, TypeScript, Tailwind CSS y shadcn/ui con visualización en Recharts y cliente tipado autogenerado desde OpenAPI.",
          ],
        },
      },
      experience: {
        heading: "Experiencia",
        undef: {
          role: "Analista de Infraestructura, Aplicaciones y Datos",
          period: "Mar 2023 – Presente",
          bullets: [
            "Aprovisionamiento desde cero de servidores Linux (Debian sobre Proxmox) y administración de ~14 contenedores en producción y desarrollo/testing con Docker Compose, Bash y enrutamiento de subdominios en Traefik.",
            "Implementación, personalización e integración entre sistemas críticos de gestión (ERP de RR.HH. y liquidación de sueldos, gestión académica y reporting) mediante APIs, brindando soporte técnico L2/L3 para +7.000 usuarios activos.",
            "Desarrollo en PHP 8 y SQL de una interfaz conectada a una API documental para automatizar circuitos de autorización con firma digital, ahorrando meses de gestión manual.",
            "Modelado de tablas y vistas en PostgreSQL, consultas complejas (CTEs, funciones, triggers), saneamiento de integridad referencial, migraciones de esquemas/datos y respaldos con pg_dump.",
          ],
        },
        army: {
          org: "Ejército Argentino",
          role: "Soporte IT",
          period: "Abr 2022 – Mar 2023",
          bullets: [
            "Resolución remota de incidentes mediante sistema de tickets, diagnóstico de hardware/red y administración de altas y permisos de usuarios.",
          ],
        },
      },
      skills: {
        heading: "Habilidades Técnicas",
        databases: {
          label: "Bases de Datos & SQL",
          detail:
            "PostgreSQL (administración, modelado relacional, migraciones, backups con pg_dump, gestión de roles y permisos), SQL (CTEs, funciones, triggers, integridad referencial).",
        },
        development: {
          label: "Desarrollo & Datos",
          detail:
            "Python 3 (FastAPI, SQLAlchemy, Pydantic, Pandas, NumPy, PyMC, pytest), PHP 8, TypeScript, React, integración de APIs REST / OpenAPI.",
        },
        infrastructure: {
          label: "Infraestructura & Contenedores",
          detail:
            "Linux (Debian), Docker, Docker Compose, Proxmox, Traefik, Bash scripting, Git.",
        },
        visualization: {
          label: "Visualización & Cloud",
          detail:
            "Power BI, Looker Studio, Excel avanzado, AWS (nociones de S3, IAM, Lambda).",
        },
      },
      education: {
        heading: "Educación e Idiomas",
        unsam: {
          degree: "Licenciatura en Ciencia de Datos",
          period: "Mar 2023 – Presente",
          detail:
            "(70% completado, 8 materias restantes). Estadística, inferencia bayesiana (PyMC), estructuras de datos y bases de datos relacionales.",
        },
        languages: {
          label: "Idiomas",
          detail: "Español (Nativo) · Inglés B2 (Certificado EF SET)",
        },
      },
    },

    en: {
      meta: {
        title: "Joaquín Miguel — Systems, Infrastructure & Data Analyst",
        description:
          "Joaquín Miguel — Systems, Infrastructure & Data Analyst. Python, SQL, PostgreSQL, Linux, and Docker.",
      },
      a11y: {
        skipToContent: "Skip to main content",
        langGroup: "Language selector",
        primaryLinks: "Primary links",
        stackList: "Technologies used",
        switchToDark: "Switch to dark mode",
        switchToLight: "Switch to light mode",
      },
      header: {
        subtitle: "Systems, Infrastructure & Data Analyst · Python · SQL · Docker",
        cvLabel: "Download Resume (PDF)",
      },
      about: {
        heading: "About",
        body: "Senior Data Science undergraduate (UNSAM, 70% completed) with 3+ years of hands-on experience deploying, integrating, and maintaining production systems on Linux, Docker, and PostgreSQL for 7,000+ active users. Focused on connecting applications, automating operational workflows, and building reliable backend and web tools with Python and SQL.",
      },
      projects: {
        heading: "Projects",
        chanchito: {
          demoLabel: "Live demo",
          demoAria: "Open el-chanchito live demo",
          repoAria: "View el-chanchito repository on GitHub",
          summary:
            "Open-source, self-hosted, single-owner personal finance manager. Replaces manual spreadsheets with a cloud-accessible PWA for daily expense tracking and forecasting upcoming trip budgets.",
          bullets: [
            "PostgreSQL 18.7 database isolated under a dedicated schema (negocio) with least-privilege roles (owner strictly for Alembic migrations; chanchito_app without DDL permissions for the API) and Argon2id hashing.",
            "Backend built with Python 3.15+ (uv), FastAPI, Pydantic v2, and SQLAlchemy 2.0 (psycopg 3), enforced with ruff, mypy --strict, and pytest.",
            "Installable PWA frontend in React, TypeScript, Tailwind CSS, and shadcn/ui featuring Recharts visualizations and an auto-generated OpenAPI type-safe client.",
          ],
        },
      },
      experience: {
        heading: "Experience",
        undef: {
          role: "Infrastructure, Applications & Data Analyst",
          period: "Mar 2023 – Present",
          bullets: [
            "Provisioned clean Debian Linux virtual servers (Proxmox) from scratch and managed ~14 containers across production and dev/testing using Docker Compose, Bash scripting, and Traefik subdomain routing.",
            "Implemented, customized, and integrated mission-critical enterprise systems (HR & Payroll ERP, Academic Management, and Reporting platforms) via APIs, providing L2/L3 technical support for 7,000+ active users.",
            "Built a PHP 8 and SQL interface integrated with a document API to automate digital signature approval workflows, saving months of manual administrative work.",
            "Designed PostgreSQL tables and views from scratch, wrote complex SQL queries (CTEs, functions, triggers), maintained referential integrity, executed schema/data migrations, and handled backups via pg_dump.",
          ],
        },
        army: {
          org: "Argentine Army",
          role: "IT Support Specialist",
          period: "Apr 2022 – Mar 2023",
          bullets: [
            "Remote incident resolution via ticketing system, hardware/network troubleshooting, and user provisioning and access control.",
          ],
        },
      },
      skills: {
        heading: "Technical Skills",
        databases: {
          label: "Databases & SQL",
          detail:
            "PostgreSQL (administration, relational modeling, schema migrations, pg_dump backups, role-based access control), SQL (CTEs, functions, triggers, referential integrity).",
        },
        development: {
          label: "Development & Data",
          detail:
            "Python 3 (FastAPI, SQLAlchemy, Pydantic, Pandas, NumPy, PyMC, pytest), PHP 8, TypeScript, React, REST / OpenAPI integration.",
        },
        infrastructure: {
          label: "Infrastructure & Containers",
          detail:
            "Linux (Debian), Docker, Docker Compose, Proxmox, Traefik, Bash scripting, Git.",
        },
        visualization: {
          label: "Visualization & Cloud",
          detail:
            "Power BI, Looker Studio, Advanced Excel, AWS (foundational knowledge of S3, IAM, Lambda).",
        },
      },
      education: {
        heading: "Education & Languages",
        unsam: {
          degree: "B.S. in Data Science",
          period: "Mar 2023 – Present",
          detail:
            "(70% completed, 8 courses remaining). Statistics, Bayesian inference (PyMC), data structures, and relational databases.",
        },
        languages: {
          label: "Languages",
          detail: "Spanish (Native) · English B2 (EF SET Certified)",
        },
      },
    },
  });

  /* ========================================================================
     3. Resilient Storage Helpers
     ======================================================================== */

  /**
   * Guards localStorage reads against SecurityError / disabled storage
   * (e.g., strict private browsing or third-party iframe restrictions).
   */
  function readStorage(key, allowlist) {
    try {
      const value = window.localStorage.getItem(key);
      return value !== null && allowlist.has(value) ? value : null;
    } catch {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Silently degrade to in-memory state when storage is unavailable
    }
  }

  /* ========================================================================
     4. Regional & System Preference Detection
     ======================================================================== */

  function isLatamTimeZone(timeZone) {
    if (typeof timeZone !== "string" || timeZone.length === 0) {
      return false;
    }
    if (LATAM_TIMEZONES.has(timeZone)) {
      return true;
    }
    return LATAM_TIMEZONE_PREFIXES.some((prefix) => timeZone.startsWith(prefix));
  }

  function isLatamLocale(locale) {
    if (typeof locale !== "string" || locale.length === 0) {
      return false;
    }
    const parts = locale.replace("_", "-").split("-");
    if (parts.length < 2) {
      return false;
    }
    const region = parts[parts.length - 1].toUpperCase();
    return LATAM_LOCALE_REGIONS.has(region);
  }

  function getBrowserTimeZone() {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    } catch {
      return "";
    }
  }

  /**
   * Determines initial language on first visit without external IP geolocation:
   * 1. Concrete IANA time zone takes precedence so region detection works reliably
   *    even when a LatAm developer uses an en-US browser or overrides location in DevTools.
   * 2. If the browser masks or omits time zone (UTC/empty), falls back to LatAm
   *    region subtags in navigator.languages / navigator.language (e.g., es-AR, es-419).
   */
  function detectInitialLanguage() {
    const saved = readStorage(STORAGE_KEYS.lang, VALID_LANGS);
    if (saved) {
      return saved;
    }

    const timeZone = getBrowserTimeZone();
    if (timeZone && !GENERIC_TIMEZONES.has(timeZone)) {
      return isLatamTimeZone(timeZone) ? "es" : "en";
    }

    const locales =
      Array.isArray(navigator.languages) && navigator.languages.length > 0
        ? navigator.languages
        : [navigator.language || ""];

    return locales.some(isLatamLocale) ? "es" : "en";
  }

  function getSystemTheme() {
    if (typeof window.matchMedia === "function") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return "light";
  }

  function detectInitialTheme() {
    return readStorage(STORAGE_KEYS.theme, VALID_THEMES) || getSystemTheme();
  }

  /* ========================================================================
     5. State & Safe Translation Lookup
     ======================================================================== */

  const state = {
    lang: detectInitialLanguage(),
    theme: detectInitialTheme(),
  };

  // Traverses own properties only to prevent prototype chain lookups
  function resolveTranslation(lang, keyPath) {
    const dictionary = TRANSLATIONS[lang] || TRANSLATIONS.en;
    const keys = keyPath.split(".");
    let current = dictionary;

    for (const key of keys) {
      if (current === null || typeof current !== "object" || !Object.prototype.hasOwnProperty.call(current, key)) {
        return null;
      }
      current = current[key];
    }

    return current;
  }

  /* ========================================================================
     6. DOM Rendering (XSS-Safe: textContent & createElement only)
     ======================================================================== */

  function applyRootPreferences() {
    document.documentElement.setAttribute("data-theme", state.theme);
    document.documentElement.setAttribute("lang", state.lang);
  }

  /**
   * Synchronizes the theme button's accessible label with the active theme and language
   * so screen readers announce the exact action the button will perform next.
   */
  function syncThemeButton() {
    const themeBtn = document.getElementById("theme-toggle");
    if (!themeBtn) {
      return;
    }
    const labelKey = state.theme === "dark" ? "a11y.switchToLight" : "a11y.switchToDark";
    const label = resolveTranslation(state.lang, labelKey);
    if (typeof label === "string") {
      themeBtn.setAttribute("aria-label", label);
      themeBtn.setAttribute("title", label);
    }
  }

  function syncLanguageControls() {
    const buttons = document.querySelectorAll("[data-lang-option]");
    buttons.forEach((btn) => {
      const option = btn.getAttribute("data-lang-option");
      btn.setAttribute("aria-pressed", String(option === state.lang));
    });
  }

  /**
   * Updates the CV download link target and filename dynamically according to active language.
   */
  function syncCvDownload() {
    const cvLink = document.getElementById("cv-download");
    const cvConfig = CV_FILES[state.lang] || CV_FILES.en;
    if (!cvLink) {
      return;
    }
    cvLink.setAttribute("href", cvConfig.href);
    cvLink.setAttribute("download", cvConfig.filename);
  }

  function renderLanguage() {
    document.documentElement.setAttribute("lang", state.lang);

    const pageTitle = resolveTranslation(state.lang, "meta.title");
    if (typeof pageTitle === "string") {
      document.title = pageTitle;
    }

    const metaDesc = document.querySelector('meta[name="description"]');
    const pageDesc = resolveTranslation(state.lang, "meta.description");
    if (metaDesc && typeof pageDesc === "string") {
      metaDesc.setAttribute("content", pageDesc);
    }

    // Update plain text nodes safely via textContent
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const value = key ? resolveTranslation(state.lang, key) : null;
      if (typeof value === "string") {
        el.textContent = value;
      }
    });

    // Update ARIA labels safely
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      const value = key ? resolveTranslation(state.lang, key) : null;
      if (typeof value === "string") {
        el.setAttribute("aria-label", value);
      }
    });

    // Rebuild bullet lists exclusively with createElement + textContent (no innerHTML)
    document.querySelectorAll("[data-i18n-list]").forEach((listEl) => {
      const key = listEl.getAttribute("data-i18n-list");
      const items = key ? resolveTranslation(state.lang, key) : null;
      if (!Array.isArray(items)) {
        return;
      }

      const fragment = document.createDocumentFragment();
      for (const text of items) {
        if (typeof text !== "string") {
          continue;
        }
        const li = document.createElement("li");
        li.textContent = text;
        fragment.appendChild(li);
      }
      listEl.replaceChildren(fragment);
    });

    syncLanguageControls();
    syncCvDownload();
    syncThemeButton();
  }

  function setLanguage(nextLang) {
    if (!VALID_LANGS.has(nextLang) || nextLang === state.lang) {
      return;
    }
    state.lang = nextLang;
    writeStorage(STORAGE_KEYS.lang, nextLang);
    renderLanguage();
  }

  function setTheme(nextTheme, persist) {
    if (!VALID_THEMES.has(nextTheme)) {
      return;
    }
    state.theme = nextTheme;
    document.documentElement.setAttribute("data-theme", nextTheme);
    if (persist) {
      writeStorage(STORAGE_KEYS.theme, nextTheme);
    }
    syncThemeButton();
  }

  /* ========================================================================
     7. Event Binding & Initialization
     ======================================================================== */

  function bindEvents() {
    document.querySelectorAll("[data-lang-option]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = btn.getAttribute("data-lang-option");
        if (chosen) {
          setLanguage(chosen);
        }
      });
    });

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const nextTheme = state.theme === "dark" ? "light" : "dark";
        setTheme(nextTheme, true);
      });
    }

    // Track OS theme changes dynamically unless the visitor explicitly chose a theme
    if (typeof window.matchMedia === "function") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handleSystemChange = (event) => {
        if (!readStorage(STORAGE_KEYS.theme, VALID_THEMES)) {
          setTheme(event.matches ? "dark" : "light", false);
        }
      };

      if (typeof mediaQuery.addEventListener === "function") {
        mediaQuery.addEventListener("change", handleSystemChange);
      }
    }
  }

  function initApp() {
    renderLanguage();
    bindEvents();
  }

  // Apply root attributes immediately before body paints to prevent theme/lang flash
  applyRootPreferences();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp, { once: true });
  } else {
    initApp();
  }
})();
