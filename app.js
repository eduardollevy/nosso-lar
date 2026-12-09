(function () {
  const q = new URLSearchParams(location.search);
  if (!q.has("confirmado")) return;
  const h = new URLSearchParams(location.hash.slice(1));
  const erro = h.get("error_description") || q.get("error_description");
  history.replaceState(null, "", location.pathname);

  const [titulo, texto] = erro
    ? ["Esse link venceu", "Peça um novo e-mail e tente de novo."]
    : ["E-mail confirmado", "Tudo certo! Agora é só entrar com seu e-mail e senha."];

  const marca = erro ? '<path d="M7 7l10 10M17 7L7 17"/>' : '<path d="M5 12.5l4.5 4.5L19 7.5"/>';
  const tela = document.createElement("div");
  tela.className = erro ? "cf cf-bad" : "cf";
  tela.style.setProperty("--cf-acc", "#a47551");
  tela.innerHTML = `<div class="cf-ic"><img src="icons/icon-rounded-192.png" alt="Nosso Lar"><span class="cf-ok"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${marca}</svg></span></div><h1>${titulo}</h1><p>${texto}</p><button type="button">Entrar</button>`;
  tela.querySelector("button").addEventListener("click", () => tela.remove());
  document.body.appendChild(tela);
})();

(function () {
  "use strict";

  const SPLASH_MIN = (() => {
    try {
      if (sessionStorage.getItem("app.upd")) {
        sessionStorage.removeItem("app.upd");
        return 0;
      }
    } catch {}
    return 2000;
  })();

  let SPLASH_WAIT = false;
  let SPLASH_T = setTimeout(() => hideSplash(), 12000);
  const pageY = () => window.scrollY || document.body.scrollTop || 0;

  const pageTo = (top, smooth) => {
    if (smooth) return glideTo(top);
    GL++;
    pageSet(top);
  };

  const pageSet = top => {
    window.scrollTo(0, top);
    document.body.scrollTop = top;
  };

  let GL = 0;

  addEventListener(
    "touchstart",
    () => {
      GL++;
    },
    { passive: true, capture: true }
  );

  addEventListener(
    "wheel",
    () => {
      GL++;
    },
    { passive: true, capture: true }
  );

  function glideTo(to, dur) {
    const from = pageY(),
      id = ++GL;
    to = Math.max(
      0,
      Math.min(to, Math.max(document.body.scrollHeight, document.documentElement.scrollHeight) - innerHeight)
    );
    if (Math.abs(to - from) < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pageSet(to);
      return;
    }
    const d = dur || Math.min(700, 380 + Math.abs(to - from) * 0.25),
      t0 = performance.now(),
      ease = k => 1 - Math.pow(1 - k, 4);
    const step = now => {
      if (id !== GL) return;
      const k = Math.min(1, (now - t0) / d);
      pageSet(from + (to - from) * ease(k));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const SUPABASE_URL = "https://ccxiuaqirickchmrowrz.supabase.co";

  const SUPABASE_ANON_KEY =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNjeGl1YXFpcmlja2NobXJvd3J6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYxMDg2NTQsImV4cCI6MjEwMTY4NDY1NH0.TiInMdno4_yvWK-c8mg6DY7IymPaJKrtN1CwS-8dm8U";

  const BUCKET = "enxoval";

  const DEFAULT_ROOMS = [
    ["Sala", "sofa", 1],
    ["Cozinha", "kitchen", 1],
    ["Quarto", "bed", 1],
    ["Banheiro", "bath", 1],
    ["Escritório", "office", 0],
    ["Lavanderia", "laundry", 0],
    ["Closet", "closet", 0],
    ["Sala de jantar", "dining", 0],
    ["Varanda", "balcony", 0],
    ["Jardim", "plant", 0],
    ["Garagem", "car", 0],
    ["Depósito", "box", 0]
  ];

  const ROOM_EX = Object.fromEntries(DEFAULT_ROOMS.map(([n, i]) => [i, n]));
  const RECOVERY_AT_LOAD = /type=recovery/.test(location.hash);

  const P = {
    bed: "M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 18h18M3 18v2M21 18v2M6 10V7.5A1.5 1.5 0 0 1 7.5 6h3A1.5 1.5 0 0 1 12 7.5V10M12 10V7.5A1.5 1.5 0 0 1 13.5 6h3A1.5 1.5 0 0 1 18 7.5V10",
    kitchen: "M4 10h16v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM2 10h2M20 10h2M9 7c0-1.2 1-1.2 1-2.5M14 7c0-1.2 1-1.2 1-2.5",
    office: "M3 5h18v11H3zM8 20h8M12 16v4",
    sofa: "M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM5 18v2M19 18v2",
    bath: "M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM6 12V6.5a2.5 2.5 0 0 1 4.5-1.5M8 19l-1 2M16 19l1 2",
    laundry: "M5 3h14v18H5zM5 7h14M12 18a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM8 5h.01M11 5h.01",
    closet: "M5 3h14v18H5zM12 3v18M10 11v2M14 11v2",
    dining: "M4 10h16M6 10v9M18 10v9M9 6h6M12 6V4",
    plant: "M12 21v-8M12 13c0-4 3-7 7-7 0 4-3 7-7 7zM12 15c0-3-2-5-5-5 0 3 2 5 5 5zM8 21h8",
    balcony: "M3 12h18M5 12v8M9 12v8M15 12v8M19 12v8M3 20h18M7 4h10v8H7z",
    car: "M3 13l2-5h14l2 5v5H3zM6 18v2M18 18v2M7 15h.01M17 15h.01",
    box: "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10",
    home: "M3 11l9-7 9 7M5 10v10h14V10",
    logo: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-3.5a2 2 0 0 1 4 0V20",
    list: "M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01",
    chart: "M5 20V11M11 20V5M17 20v-6M3 20h18",
    store: "M3 9l1.5-5h15L21 9M3 9h18v1.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 13v7h14v-7M10 20v-4h4v4",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    back: "M15 18l-6-6 6-6",
    down: "M6 9l6 6 6-6",
    right: "M9 6l6 6-6 6",
    x: "M18 6L6 18M6 6l12 12",
    check: "M5 12.5l4.5 4.5L19 7",
    camera: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
    image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01",
    trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
    edit: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
    share:
      "M16 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4",
    logout: "M15 4h4v16h-4M10 17l5-5-5-5M15 12H3",
    folder: "M3 6h6l2 2h10v11H3z",
    gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4",
    search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
    eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    copy: "M9 9h11v11H9zM5 15H4V4h11v1",
    moon: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
    sun: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
    phone: "M7 2h10v20H7zM11 18h2",
    globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18",
    pin: "M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
    more: "M5 12h.01M12 12h.01M19 12h.01",
    calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
    users: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M18 14a6 6 0 0 1 4 7",
    mail: "M3 6h18v12H3zM3 7l9 6 9-6",
    sort: "M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4",
    expand: "M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7",
    bag: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2",
    bookmark: "M6 3h12v18l-6-4-6 4z",
    tag: "M3 12V3h9l9 9-9 9zM7.5 7.5h.01",
    star: "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z",
    crop: "M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14",
    link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
    external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
    alert: "M12 8v5M12 16.5h.01M10.3 3.9L2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"
  };

  const ROOM_ICONS = [
    "bed",
    "kitchen",
    "office",
    "sofa",
    "bath",
    "laundry",
    "closet",
    "dining",
    "plant",
    "balcony",
    "car",
    "box"
  ];

  const ic = (n, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24"><path d="${P[n] || P.box}"/></svg>`;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  const esc = s =>
    String(s ?? "").replace(
      /[&<>"']/g,
      c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
    );

  const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const money = v => BRL.format(+v || 0);

  const moneyShort = v => {
    v = +v || 0;
    const n = (x, d) => x.toLocaleString("pt-BR", { maximumFractionDigits: d });
    if (v >= 1e6) return "R$ " + n(v / 1e6, 1) + " mi";
    if (v >= 1e4) return "R$ " + n(Math.round(v / 1e3), 0) + " mil";
    if (v >= 100) return "R$ " + n(Math.round(v), 0);
    return BRL.format(v);
  };

  const pad = n => String(n).padStart(2, "0");

  const todayStr = () => {
    const d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  };

  const fmtWhen = v => {
    if (!v) return "";
    const d = new Date(v);
    return isNaN(d) ? "" : d.toLocaleDateString("pt-BR");
  };

  const fmtDate = d => {
    if (!d) return "";
    const [y, m, dd] = d.split("-");
    return `${dd}/${m}/${y}`;
  };

  const dayTitle = d => {
    if (d === todayStr()) return "Hoje";
    const y = new Date();
    y.setDate(y.getDate() - 1);
    if (d === y.getFullYear() + "-" + pad(y.getMonth() + 1) + "-" + pad(y.getDate())) return "Ontem";
    const t = new Date(d + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    return t.charAt(0).toUpperCase() + t.slice(1);
  };

  const plural = (n, one, many) => `${(+n || 0).toLocaleString("pt-BR")} ${+n === 1 ? one : many}`;
  const buysTxt = n => plural(n, "compra", "compras");
  const wishTxt = n => `${(+n || 0).toLocaleString("pt-BR")} para comprar`;

  const qtyTxt = q => {
    q = +q || 0;
    return (Number.isInteger(q) ? q : q.toLocaleString("pt-BR")) + (q === 1 ? " item" : " itens");
  };

  const itemTotal = i => (+i.quantity || 0) * (+i.unit_price || 0);

  const uid = () =>
    crypto.randomUUID
      ? crypto.randomUUID()
      : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c =>
          (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)
        );

  const lsGet = (k, d = null) => {
    try {
      const v = localStorage.getItem(k);
      return v === null ? d : JSON.parse(v);
    } catch {
      return d;
    }
  };

  const lsSet = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  };

  const baseUrl = () => location.origin + location.pathname;

  const initials = s => {
    s = String(s || "").trim();
    if (!s) return "?";
    const p = s.split(/[\s@._-]+/).filter(Boolean);
    return ((p[0] || "")[0] + ((p[1] || "")[0] || "")).toUpperCase();
  };

  const ROLE = { owner: "Dono", editor: "Pode editar", viewer: "Só visualizar" };

  const firstName = s => {
    s =
      String(s || "")
        .trim()
        .split(/\s+/)[0] || "";
    return s.charAt(0).toUpperCase() + s.slice(1);
  };

  const whoName = e => (String(e || "").toLowerCase() === myEmail() ? "Você" : nameFromEmail(e));

  const NAME_LOWER = new Set([
    "e",
    "de",
    "da",
    "do",
    "das",
    "dos",
    "em",
    "no",
    "na",
    "nos",
    "nas",
    "para",
    "com",
    "por",
    "a",
    "o",
    "as",
    "os"
  ]);

  const capFirst = w => w.replace(/\p{L}/u, c => c.toLocaleUpperCase("pt-BR"));

  function fmtName(v) {
    const words = String(v == null ? "" : v)
      .replace(/\s+/g, " ")
      .trim()
      .split(" ")
      .filter(Boolean);
    return words
      .map((w, i) => {
        const low = w.toLocaleLowerCase("pt-BR");
        if (NAME_LOWER.has(low)) return i === 0 ? capFirst(low) : low;
        const letters = w.replace(/[^\p{L}]/gu, "");
        if (letters.length >= 2 && /\p{Lu}/u.test(letters.slice(1))) {
          const allUpper = letters === letters.toLocaleUpperCase("pt-BR");
          if (!allUpper || letters.length <= 3) return w;
        }
        return capFirst(low);
      })
      .join(" ");
  }

  const nameFromEmail = e =>
    firstName(
      String(e || "")
        .split("@")[0]
        .split(/[._\-+0-9]+/)
        .filter(Boolean)[0] || String(e || "").split("@")[0]
    );

  let toastT = null;

  function toast(msg, err = false) {
    const t = $("#toast");
    t.innerHTML = `<span class="t-ic">${ic(err ? "alert" : "check")}</span><span>${esc(msg)}</span>`;
    t.className = err ? "err" : "";
    try {
      if (navigator.vibrate) navigator.vibrate(err ? [20, 40, 20] : 12);
    } catch {}
    requestAnimationFrame(() => t.classList.add("show"));
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("show"), 2600);
  }

  function friendlyError(e) {
    const m = String((e && (e.message || e.error_description)) || e || "");
    if (/invalid login/i.test(m)) return "E-mail ou senha incorretos";
    if (/not confirmed/i.test(m)) return "Confirme seu e-mail pelo link enviado antes de entrar";
    if (/already registered|already been registered/i.test(m)) return "Este e-mail já tem conta. Use a opção Entrar";
    if (/rate|seconds|too many/i.test(m)) return "Muitas tentativas. Aguarde um pouco e tente novamente";
    if (/should be different|same password/i.test(m)) return "A nova senha precisa ser diferente da atual";
    if (/weak|at least/i.test(m)) return "Senha muito fraca. Use pelo menos 6 caracteres";
    if (/duplicate|23505/i.test(m)) return "Este e-mail já tem acesso ao projeto";
    if (isNetErr(e)) {
      setOffline(true);
      return OFF_MSG;
    }
    if (/row-level security|permission|42501/i.test(m)) return "Você não tem permissão para fazer isso";
    if (/mime|size|payload|too large/i.test(m)) return "Não foi possível enviar a foto. Confira o formato e o tamanho";
    return "Algo deu errado. Tente novamente";
  }

  function applyTheme() {
    const t = lsGet("nl.theme", "system");
    const prevT = document.documentElement.getAttribute("data-theme") || "system";
    if (applyTheme.ran && prevT !== t) {
      const h = document.documentElement;
      h.classList.add("theme-anim");
      clearTimeout(applyTheme.tm);
      applyTheme.tm = setTimeout(() => h.classList.remove("theme-anim"), 450);
    }
    applyTheme.ran = true;
    if (t === "system") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", t);
    const bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim().toLowerCase();
    const dark = bg
      ? !/^#f|^#e|^#ff/.test(bg)
      : t === "dark" || (t === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
    setScheme(dark);
    setBarColor(dark ? BAR_DARK : BAR_LIGHT);
  }

  const BAR_LIGHT = "#FBF6F1",
    BAR_DARK = "#2A1B12";

  function setScheme(dark) {
    let m = document.querySelector('meta[name="color-scheme"]');
    if (!m) {
      m = document.createElement("meta");
      m.name = "color-scheme";
      document.head.appendChild(m);
    }
    m.content = dark ? "dark" : "light";
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  }

  function setBarColor(color) {
    const old = document.querySelectorAll('meta[name="theme-color"]');
    const m = document.createElement("meta");
    m.name = "theme-color";
    m.id = "meta-theme";
    m.content = color;
    old.forEach(el => el.remove());
    document.head.appendChild(m);
    document.documentElement.style.backgroundColor = color;
  }

  applyTheme();

  try {
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
  } catch {}

  window.addEventListener("pageshow", applyTheme);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") applyTheme();
  });

  const S = {
    user: null,
    projects: [],
    project: null,
    role: null,
    rooms: [],
    stores: [],
    items: [],
    wish: [],
    members: [],
    people: null,
    photos: {},
    hasPlanned: false,
    hasFav: false,
    hasMulti: false,
    list: lsGet("nl.list", "bought"),
    tab: "casa",
    roomId: null,
    pages: [],
    filter: { room: "all", store: null, q: "", fav: false },
    dash: "rooms",
    sort: lsGet("nl.sort", "recent"),
    wsort: lsGet("nl.wsort", "recent"),
    pg: 0,
    wroom: null,
    channel: null,
    nav: "",
    recovery: RECOVERY_AT_LOAD,
    booting: true
  };

  const canEdit = () => S.role === "owner" || S.role === "editor";
  const isOwner = () => S.role === "owner";
  const myEmail = () => String(S.user?.email || "").toLowerCase();
  const myName = () => (S.user?.user_metadata?.nome || "").trim() || myEmail().split("@")[0];
  const myPhotoPath = () => S.user?.user_metadata?.foto || "";

  const myAvatar = () => {
    const u = S.photos[myPhotoPath()];
    return u ? `<img src="${esc(u)}" alt="">` : esc(initials(myName()));
  };

  const roomById = id => S.rooms.find(r => r.id === id);
  const storeById = id => S.stores.find(s => s.id === id);
  const allItems = () => [...S.items, ...S.wish];

  const normLink = v => {
    v = String(v || "").trim();
    if (!v) return "";
    if (!/^https?:\/\//i.test(v)) v = "https://" + v;
    try {
      const u = new URL(v);
      return /\./.test(u.hostname) ? u.href : "";
    } catch {
      return "";
    }
  };

  const linkHost = v => {
    try {
      return new URL(v).hostname.replace(/^www\./, "");
    } catch {
      return String(v || "");
    }
  };

  const linkPath = v => {
    try {
      const u = new URL(v);
      return (u.pathname + u.search).replace(/^\/$/, "");
    } catch {
      return "";
    }
  };

  const itemLinks = i => (Array.isArray(i.links) && i.links.length ? i.links : i.link ? [i.link] : []);

  const itemPhotos = i =>
    Array.isArray(i.photo_paths) && i.photo_paths.length ? i.photo_paths : i.photo_path ? [i.photo_path] : [];

  const MAX_PHOTOS = 10;

  function carHtml(srcs) {
    return (
      `<div class="car">${srcs.map(s => `<div><img src="${esc(s)}" alt="" draggable="false" loading="lazy"></div>`).join("")}</div>` +
      (srcs.length > 1
        ? `<span class="car-n">1/${srcs.length}</span><div class="car-dots">${srcs.map((_, k) => `<i class="${k ? "" : "on"}"></i>`).join("")}</div>`
        : "")
    );
  }

  function wireCar(box, start = 0, onChange) {
    const car = $(".car", box);
    if (!car) return { cur: () => 0 };
    const n = car.children.length,
      num = $(".car-n", box),
      dots = $$(".car-dots i", box);
    const cur = () => Math.max(0, Math.min(n - 1, Math.round(car.scrollLeft / Math.max(1, car.clientWidth))));
    let last = -1;
    const mark = () => {
      const k = cur();
      if (k === last) return;
      last = k;
      if (num) num.textContent = `${k + 1}/${n}`;
      dots.forEach((d, j) => d.classList.toggle("on", j === k));
      if (onChange) onChange(k);
    };
    car.addEventListener("scroll", mark, { passive: true });
    const go = k => car.scrollTo({ left: Math.max(0, Math.min(n - 1, k)) * car.clientWidth, behavior: "smooth" });
    let x0 = null,
      s0 = 0,
      moved = 0;
    car.addEventListener("pointerdown", e => {
      if (e.pointerType !== "mouse" || n < 2 || e.button !== 0) return;
      x0 = e.clientX;
      s0 = car.scrollLeft;
      moved = 0;
    });
    car.addEventListener("pointermove", e => {
      if (x0 === null) return;
      moved = e.clientX - x0;
      if (Math.abs(moved) > 5 && !car.classList.contains("drag")) {
        car.classList.add("drag");
        try {
          car.setPointerCapture(e.pointerId);
        } catch {}
      }
      if (car.classList.contains("drag")) car.scrollLeft = s0 - moved;
    });
    const end = () => {
      if (x0 === null) return;
      x0 = null;
      if (!car.classList.contains("drag")) return;
      car.classList.remove("drag");
      const b = Math.round(s0 / car.clientWidth);
      go(Math.abs(moved) > 40 ? b + (moved < 0 ? 1 : -1) : b);
    };
    car.addEventListener("pointerup", end);
    car.addEventListener("pointercancel", end);
    if (car.classList.contains("man") && n > 1) {
      let t0 = null;
      car.addEventListener(
        "touchstart",
        e => {
          if (e.touches.length !== 1) {
            t0 = null;
            return;
          }
          const t = e.touches[0];
          t0 = { x: t.clientX, y: t.clientY, s: car.scrollLeft, on: false };
          moved = 0;
        },
        { passive: true }
      );
      car.addEventListener(
        "touchmove",
        e => {
          if (!t0) return;
          const t = e.touches[0],
            dx = t.clientX - t0.x,
            dy = t.clientY - t0.y;
          if (!t0.on) {
            if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
            t0.on = true;
            car.classList.add("drag");
          }
          e.preventDefault();
          moved = dx;
          car.scrollLeft = t0.s - dx;
        },
        { passive: false }
      );
      const tend = () => {
        if (!t0) return;
        const c = t0;
        t0 = null;
        if (!c.on) return;
        car.classList.remove("drag");
        const b = Math.round(c.s / car.clientWidth);
        go(Math.abs(moved) > 40 ? b + (moved < 0 ? 1 : -1) : b);
      };
      car.addEventListener("touchend", tend);
      car.addEventListener("touchcancel", tend);
    }
    car.addEventListener(
      "click",
      e => {
        if (Math.abs(moved) > 5) {
          e.stopPropagation();
          e.preventDefault();
          moved = 0;
        }
      },
      true
    );
    if (start)
      requestAnimationFrame(() => {
        car.scrollLeft = start * car.clientWidth;
        mark();
      });
    else mark();
    return { cur, go };
  }

  let sb = null;

  try {
    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "nossolar-auth" }
    });
  } catch (e) {
    console.error(e);
  }

  function hideSplash() {
    const falta = SPLASH_MIN - performance.now();
    if (falta > 0) {
      if (!SPLASH_WAIT) {
        SPLASH_WAIT = true;
        setTimeout(() => {
          SPLASH_WAIT = false;
          hideSplash();
        }, falta);
      }
      return;
    }
    clearTimeout(SPLASH_T);
    const el = document.getElementById("bootsplash");
    if (!el || el.classList.contains("hide")) return;
    el.classList.add("hide");
    setTimeout(() => el.remove(), 500);
  }

  function showAuth(mode, keepMsg = "") {
    hideSplash();
    S.user = mode === "newpass" ? S.user : null;
    $("#sheets").innerHTML = "";
    syncLock();
    const sub = {
      login: "Entre na sua conta",
      signup: "Crie sua conta",
      forgot: "Informe seu e-mail para receber o link de nova senha",
      newpass: "Crie uma nova senha"
    };
    const f = [];
    if (mode === "signup")
      f.push(`<input class="input" id="au-n" name="name" autocomplete="name" placeholder="Nome" aria-label="Nome">`);
    if (mode !== "newpass")
      f.push(
        `<input class="input" id="au-e" name="email" type="email" inputmode="email" autocomplete="${mode === "signup" ? "email" : "username"}" autocapitalize="off" spellcheck="false" placeholder="E-mail" aria-label="E-mail">`
      );
    if (mode !== "forgot")
      f.push(
        `<input class="input" id="au-p" name="password" type="password" autocomplete="${mode === "login" ? "current-password" : "new-password"}" placeholder="${mode === "newpass" ? "Nova senha" : "Senha"}" aria-label="Senha">`
      );
    if (mode === "signup" || mode === "newpass")
      f.push(
        `<input class="input" id="au-p2" name="password2" type="password" autocomplete="new-password" placeholder="Confirmar senha" aria-label="Confirmar senha">`
      );
    const btn = { login: "Entrar", signup: "Criar conta", forgot: "Enviar link", newpass: "Salvar senha" }[mode];
    const links = {
      login: `<button type="button" data-go="forgot">Esqueci minha senha</button><span class="dot"></span><button type="button" data-go="signup">Criar conta</button>`,
      signup: `<button type="button" data-go="login">Já tenho conta</button>`,
      forgot: `<button type="button" data-go="login">Voltar para o login</button>`,
      newpass: ``
    }[mode];
    document.body.classList.add("auth-on");
    document.body.classList.remove("home-fit");
    $("#app").innerHTML = `
  <div class="auth"><form class="auth-box" id="au-form" method="post" action="#" novalidate>
    <div class="logo sm">${ic("logo")}</div>
    <h1>Nosso Lar</h1>
    <p class="auth-sub">${sub[mode]}</p>
    <div class="auth-fields">${f.join("")}</div>
    <button class="btn primary block" type="submit" id="au-btn">${btn}</button>
    <div class="auth-msg ${keepMsg ? "ok" : ""}" id="au-msg">${esc(keepMsg)}</div>
    <div class="auth-links">${links}</div>
  </form></div>`;
    const form = $("#au-form");
    form.addEventListener("click", e => {
      const g = e.target.closest("[data-go]");
      if (g) {
        e.preventDefault();
        showAuth(g.dataset.go);
      }
    });
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const msg = (t, ok = false) => {
        const m = $("#au-msg");
        m.textContent = t;
        m.classList.toggle("ok", ok);
      };
      const email = ($("#au-e")?.value || "").trim().toLowerCase();
      const pass = $("#au-p")?.value || "",
        pass2 = $("#au-p2")?.value || "";
      if (mode !== "newpass" && !/^\S+@\S+\.\S+$/.test(email)) return msg("Confira o e-mail");
      if (mode !== "forgot" && pass.length < 6) return msg("A senha precisa ter pelo menos 6 caracteres");
      if ((mode === "signup" || mode === "newpass") && pass !== pass2) return msg("As senhas não são iguais");
      if (mode === "signup" && !fmtName($("#au-n").value)) return msg("Informe seu nome");
      if (navigator.onLine === false || NET.offline)
        return msg(mode === "login" || mode === "signup" ? "Sem internet. Conecte para entrar" : OFF_MSG);
      const b = $("#au-btn");
      b.disabled = true;
      const old = b.innerHTML;
      b.innerHTML = `<span class="spin"></span>`;
      msg("");
      try {
        if (!sb) throw new Error("fetch");
        if (mode === "login") {
          const { error } = await sb.auth.signInWithPassword({ email, password: pass });
          if (error) throw error;
        } else if (mode === "signup") {
          const { data, error } = await sb.auth.signUp({
            email,
            password: pass,
            options: {
              data: { nome: fmtName($("#au-n").value) },
              emailRedirectTo: location.href.split("#")[0].split("?")[0] + "?confirmado"
            }
          });
          if (error) throw error;
          if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0)
            throw new Error("already registered");
          if (!data.session) {
            showAuth("login", "Conta criada. Confirme pelo link enviado para o seu e-mail e depois entre aqui.");
            return;
          }
        } else if (mode === "forgot") {
          const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: baseUrl() });
          if (error) throw error;
          msg("Se este e-mail tiver conta, o link foi enviado", true);
        } else if (mode === "newpass") {
          const { error } = await sb.auth.updateUser({ password: pass });
          if (error) throw error;
          S.recovery = false;
          history.replaceState(null, "", baseUrl());
          toast("Senha atualizada");
          const { data } = await sb.auth.getSession();
          await handleSession(data.session, true);
          return;
        }
      } catch (err) {
        console.warn(err);
        msg(friendlyError(err));
      } finally {
        const bb = $("#au-btn");
        if (bb) {
          bb.disabled = false;
          bb.innerHTML = old;
        }
      }
    });
  }

  const OFF_MSG = "Sem internet agora";
  const OFF_LAST = "nl.off.last";
  const offUserKey = uid => "nl.off." + uid;
  const offProjKey = (uid, pid) => "nl.off." + uid + "." + pid;
  const NET = { offline: navigator.onLine === false };

  const isNetErr = e => {
    const m = String((e && (e.message || e.error_description || e.details)) || e || "");
    return (
      navigator.onLine === false ||
      /failed to fetch|networkerror|network request failed|load failed|fetch failed|err_internet|err_network|timed? ?out/i.test(
        m
      )
    );
  };

  function renderNet() {
    document.body.classList.toggle("net-off", NET.offline);
  }

  function setOffline(v) {
    v = !!v;
    if (NET.offline === v) return;
    NET.offline = v;
    renderNet();
    if (S.project && opsFor(S.project.id).length) {
      S.nav = "";
      render();
    }
  }

  function offlineBlock() {
    if (!NET.offline) return false;
    toast(OFF_MSG, true);
    return true;
  }

  function plainUser(u) {
    return u ? { id: u.id, email: u.email, user_metadata: u.user_metadata || {} } : null;
  }

  function saveUserCache() {
    if (!S.user) return;
    lsSet(offUserKey(S.user.id), { user: plainUser(S.user), projects: S.projects, saved_at: Date.now() });
    lsSet(OFF_LAST, S.user.id);
  }

  function saveSnapshot() {
    if (!S.user || !S.project) return;
    const photos = {};
    Object.entries(S.photos).forEach(([k, v]) => {
      if (/^https?:/.test(v)) photos[k] = v;
    });
    lsSet(offProjKey(S.user.id, S.project.id), {
      project: S.project,
      rooms: S.rooms,
      stores: S.stores,
      items: allItems(),
      members: S.members,
      people: S.people,
      role: S.role,
      hasPlanned: S.hasPlanned,
      hasFav: S.hasFav,
      hasMulti: S.hasMulti,
      photos,
      photosAt: S.photosAt || 0,
      saved_at: Date.now()
    });
  }

  function applySnapshot(pid) {
    if (!S.user) return false;
    const c = lsGet(offProjKey(S.user.id, pid));
    if (!c || !c.project) return false;
    S.project = c.project;
    S.rooms = c.rooms || [];
    S.stores = c.stores || [];
    S.members = c.members || [];
    S.people = c.people || null;
    const all = c.items || [];
    S.items = all.filter(x => !x.planned);
    S.wish = all.filter(x => x.planned);
    S.role = c.role || "viewer";
    S.hasPlanned = !!c.hasPlanned;
    S.hasFav = !!c.hasFav;
    S.hasMulti = !!c.hasMulti;
    S.photos = Object.assign({}, c.photos || {}, S.photos);
    S.photosAt = c.photosAt || 0;
    return true;
  }

  function clearOffline(uid) {
    if (!uid) return;
    try {
      Object.keys(localStorage)
        .filter(k => k === offUserKey(uid) || k.startsWith(offUserKey(uid) + "."))
        .forEach(k => localStorage.removeItem(k));
    } catch {}
    try {
      if (lsGet(OFF_LAST) === uid) localStorage.removeItem(OFF_LAST);
    } catch {}
  }

  function bootFromCache() {
    if (S.recovery || S.cacheShown) return S.cacheShown;
    const uid = lsGet(OFF_LAST);
    if (!uid) return false;
    const u = lsGet(offUserKey(uid));
    if (!u || !u.user) return false;
    S.user = u.user;
    S.projects = u.projects || [];
    const want = lsGet("nl.project");
    const p = S.projects.find(x => x.id === want) || S.projects[0] || null;
    S.project = p;
    if (p && !applySnapshot(p.id)) {
      S.rooms = [];
      S.stores = [];
      S.items = [];
      S.wish = [];
      S.members = [];
      S.role = "viewer";
    }
    S.cacheShown = true;
    S.booting = false;
    document.body.classList.remove("auth-on");
    $("#sheets").innerHTML = "";
    syncLock();
    S.nav = "fade";
    render();
    restorePendingPhotos();
    return true;
  }

  async function reachable() {
    if (navigator.onLine === false) return false;
    try {
      const ctl = new AbortController(),
        t = setTimeout(() => ctl.abort(), 5000);
      await fetch(SUPABASE_URL + "/auth/v1/health", {
        headers: { apikey: SUPABASE_ANON_KEY },
        cache: "no-store",
        signal: ctl.signal
      });
      clearTimeout(t);
      return true;
    } catch {
      return false;
    }
  }

  let resyncing = false;

  async function resync() {
    if (!sb || resyncing || navigator.onLine === false || S.recovery) return;
    resyncing = true;
    try {
      const { data } = await sb.auth.getSession();
      const session = data && data.session;
      if (session && session.user) {
        if (!S.authed || !S.user || S.user.id !== session.user.id) {
          await handleSession(session, true);
          return;
        }
        await loadProjects(S.project && S.project.id, true);
      } else if (S.user && (await reachable())) {
        clearOffline(S.user.id);
        setOffline(false);
        handleSession(null);
      }
    } catch (e) {
      console.warn(e);
    } finally {
      resyncing = false;
    }
  }

  let OFF_T = null;

  window.addEventListener("offline", () => {
    clearTimeout(OFF_T);
    OFF_T = setTimeout(() => {
      if (navigator.onLine === false) setOffline(true);
    }, 4000);
  });

  window.addEventListener("online", () => {
    clearTimeout(OFF_T);
    setOffline(false);
    resync();
  });

  setInterval(() => {
    if (NET.offline && navigator.onLine !== false && document.visibilityState === "visible") resync();
  }, 30000);

  const opsKey = () => (S.user ? "nl.ops." + S.user.id : null);

  const getOps = () => {
    const k = opsKey();
    return k ? lsGet(k, []) : [];
  };

  const setOps = a => {
    const k = opsKey();
    if (k) lsSet(k, a);
  };

  const opsFor = pid => getOps().filter(o => o.pid === pid);

  const isPending = id =>
    NET.offline && getOps().some(o => (o.k === "ins" || o.k === "upd") && o.t === "items" && o.id === id);

  const CLOUD_OFF =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m2 2 20 20"/><path d="M5.8 5.8A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.3-.2"/><path d="M21.5 16.5A4.5 4.5 0 0 0 17.5 10h-1.8A7 7 0 0 0 10 5.1"/></svg>';

  const pendIco = id => (isPending(id) ? `<span class="pend" aria-label="salvo no aparelho">${CLOUD_OFF}</span>` : "");
  const PH_DB = "nossolar-pend";

  function phDb() {
    return new Promise((res, rej) => {
      const r = indexedDB.open(PH_DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore("f");
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }

  async function phPut(path, blob) {
    const db = await phDb();
    await new Promise((res, rej) => {
      const tx = db.transaction("f", "readwrite");
      tx.objectStore("f").put(blob, path);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
  }

  async function phGet(path) {
    const db = await phDb();
    return new Promise((res, rej) => {
      const r = db.transaction("f").objectStore("f").get(path);
      r.onsuccess = () => res(r.result || null);
      r.onerror = () => rej(r.error);
    });
  }

  async function phDel(path) {
    try {
      const db = await phDb();
      await new Promise(res => {
        const tx = db.transaction("f", "readwrite");
        tx.objectStore("f").delete(path);
        tx.oncomplete = res;
        tx.onerror = res;
      });
    } catch {}
  }

  let restoring = false;

  async function restorePendingPhotos() {
    if (restoring) return;
    const ups = getOps().filter(o => o.k === "up" && !S.photos[o.path]);
    if (!ups.length) return;
    restoring = true;
    try {
      for (const o of ups) {
        try {
          const b = await phGet(o.path);
          if (b) S.photos[o.path] = URL.createObjectURL(b);
        } catch {}
      }
    } finally {
      restoring = false;
    }
    S.nav = "";
    render();
  }

  function applyOp(o) {
    if (!S.project || o.pid !== S.project.id) return;
    if (o.t === "items") {
      let all = allItems();
      if (o.k === "del") all = all.filter(x => x.id !== o.id);
      else {
        const k = all.findIndex(x => x.id === o.id);
        if (k >= 0) all[k] = { ...all[k], ...o.row };
        else if (o.k === "ins")
          all.unshift({ ...o.row, id: o.id, project_id: o.pid, created_at: o.at || new Date().toISOString() });
      }
      all.sort(
        (a, b) =>
          String(b.purchased_on || "").localeCompare(String(a.purchased_on || "")) ||
          String(b.created_at || "").localeCompare(String(a.created_at || ""))
      );
      S.items = all.filter(x => !x.planned);
      S.wish = all.filter(x => x.planned);
    } else if (o.t === "rooms") {
      if (o.k === "del") {
        S.rooms = S.rooms.filter(x => x.id !== o.id);
        allItems().forEach(i => {
          if (i.room_id === o.id) i.room_id = null;
        });
      } else {
        const k = S.rooms.findIndex(x => x.id === o.id);
        if (k >= 0) S.rooms[k] = { ...S.rooms[k], ...o.row };
        else if (o.k === "ins") S.rooms.push({ ...o.row, id: o.id, project_id: o.pid });
      }
      S.rooms.sort((a, b) => (a.position || 0) - (b.position || 0));
    } else if (o.t === "stores") {
      if (o.k === "del") {
        S.stores = S.stores.filter(x => x.id !== o.id);
        allItems().forEach(i => {
          if (i.store_id === o.id) i.store_id = null;
        });
      } else {
        const k = S.stores.findIndex(x => x.id === o.id);
        if (k >= 0) S.stores[k] = { ...S.stores[k], ...o.row };
        else if (o.k === "ins") S.stores.push({ ...o.row, id: o.id, project_id: o.pid });
      }
      S.stores.sort((a, b) => a.name.localeCompare(b.name));
    }
  }

  function overlayOps(pid) {
    opsFor(pid).forEach(applyOp);
  }

  async function dbRun(o) {
    if (o.k === "up") {
      const b = await phGet(o.path);
      if (!b) return;
      const { error } = await sb.storage
        .from(BUCKET)
        .upload(o.path, b, { contentType: b.type || "image/jpeg", upsert: true, cacheControl: "3600" });
      if (error) throw error;
      return;
    }
    if (o.k === "rm") {
      const { error } = await sb.storage.from(BUCKET).remove(o.paths);
      if (error) throw error;
      return;
    }
    let q;
    if (o.k === "ins") q = sb.from(o.t).insert({ ...o.row, id: o.id, project_id: o.pid });
    else if (o.k === "upd") q = sb.from(o.t).update(o.row).eq("id", o.id);
    else q = sb.from(o.t).delete().eq("id", o.id);
    const { error } = await q;
    if (error && !(o.k === "ins" && error.code === "23505")) throw error;
  }

  function queueOps(list) {
    setOps(getOps().concat(list));
    list.forEach(applyOp);
    saveSnapshot();
  }

  async function dbWrite(list) {
    list.forEach(o => {
      if (o.k === "ins" && !o.at) o.at = new Date().toISOString();
    });
    if (sb && !NET.offline && navigator.onLine !== false && !getOps().length) {
      let done = 0;
      try {
        for (const o of list) {
          await dbRun(o);
          done++;
          if (o.k === "up") phDel(o.path);
        }
        list.forEach(applyOp);
        saveSnapshot();
        return "online";
      } catch (e) {
        if (!isNetErr(e)) throw e;
        setOffline(true);
        list = list.slice(done);
      }
    }
    queueOps(list);
    if (sb && !NET.offline && navigator.onLine !== false) flushOps();
    return "fila";
  }

  async function savePhoto(file, list) {
    const blob = await compressImage(file);
    const ext =
      blob.type === "image/png"
        ? "png"
        : blob.type === "image/webp"
          ? "webp"
          : /hei[cf]/.test(blob.type)
            ? "heic"
            : "jpg";
    const path = `${S.project.id}/${uid()}.${ext}`;
    S.photos[path] = URL.createObjectURL(blob);
    await phPut(path, blob);
    list.push({ k: "up", pid: S.project.id, path });
    return path;
  }

  let flushing = null;

  function flushOps() {
    if (flushing) return flushing;
    flushing = (async () => {
      let sent = 0;
      try {
        while (true) {
          const ops = getOps();
          if (!ops.length) break;
          if (!sb || navigator.onLine === false) break;
          const o = ops[0];
          try {
            await dbRun(o);
          } catch (e) {
            if (isNetErr(e)) {
              setOffline(true);
              break;
            }
            console.warn(e);
            toast(friendlyError(e), true);
          }
          if (o.k === "up") phDel(o.path);
          setOps(getOps().slice(1));
          sent++;
        }
      } finally {
        flushing = null;
      }
      return sent;
    })();
    return flushing;
  }

  async function handleSession(session, force = false) {
    if (S.recovery) {
      S.user = session?.user || null;
      showAuth("newpass");
      return;
    }
    if (session && session.user) {
      const same = S.user && S.user.id === session.user.id;
      if (!force && same && S.authed) return;
      const last = lsGet(OFF_LAST);
      if (last && last !== session.user.id) clearOffline(last);
      const showing = S.cacheShown && same;
      S.user = session.user;
      S.authed = true;
      S.booting = false;
      document.body.classList.remove("auth-on");
      if (showing) {
        await loadProjects(S.project && S.project.id, true);
        return;
      }
      $("#app").innerHTML = `<div class="splash"><div class="logo">${ic("logo")}</div></div>`;
      await loadProjects();
    } else {
      const cachedUid = (S.user && S.user.id) || lsGet(OFF_LAST);
      if (cachedUid && lsGet(offUserKey(cachedUid)) && !(await reachable())) {
        setOffline(true);
        S.authed = false;
        if (!S.cacheShown) bootFromCache();
        return;
      }
      if (cachedUid) clearOffline(cachedUid);
      S.booting = false;
      S.authed = false;
      S.cacheShown = false;
      unsubscribe();
      Object.assign(S, {
        user: null,
        projects: [],
        project: null,
        role: null,
        rooms: [],
        stores: [],
        items: [],
        wish: [],
        members: [],
        people: null,
        photos: {}
      });
      showAuth("login");
    }
  }

  if (sb) {
    sb.auth.onAuthStateChange((ev, session) => {
      if (ev === "PASSWORD_RECOVERY") {
        S.recovery = true;
        setTimeout(() => {
          S.user = session?.user || null;
          showAuth("newpass");
        }, 0);
        return;
      }
      if (ev === "INITIAL_SESSION" || ev === "SIGNED_IN" || ev === "SIGNED_OUT")
        setTimeout(() => handleSession(session), 0);
      if (ev === "USER_UPDATED" && session) S.user = session.user;
    });
  }

  async function signOut() {
    if (offlineBlock()) return;
    const uid = S.user && S.user.id;
    unsubscribe();
    clearOffline(uid);
    lsSet("nl.project", null);
    S.cacheShown = false;
    try {
      await sb.auth.signOut({ scope: "local" });
    } catch (e) {
      console.warn(e);
    }
    handleSession(null);
  }

  async function loadProjects(preferId, keepView = false) {
    if (!sb) {
      setOffline(true);
      if (!S.cacheShown) bootFromCache();
      return;
    }
    const { data, error } = await sb.from("projects").select("id,name,owner_id,created_at").order("created_at");
    if (error) {
      console.warn(error);
      if (isNetErr(error)) {
        setOffline(true);
        if (S.cacheShown || S.project) {
          S.nav = "";
          render();
          return;
        }
        if (bootFromCache()) return;
        S.projects = [];
        S.project = null;
        render();
        return;
      }
      toast(friendlyError(error), true);
      S.projects = [];
    } else {
      S.projects = data || [];
      saveUserCache();
    }
    const want = preferId || lsGet("nl.project");
    const p = S.projects.find(x => x.id === want) || S.projects[0] || null;
    if (p && keepView && S.project && p.id === S.project.id) {
      S.project = p;
      await loadProjectData();
      subscribe();
      S.nav = "";
      render();
    } else if (p) await openProject(p.id, true);
    else {
      S.project = null;
      unsubscribe();
      render();
    }
  }

  async function openProject(id, silent = false) {
    S.project = S.projects.find(p => p.id === id) || null;
    if (!S.project) return render();
    lsSet("nl.project", id);
    S.roomId = null;
    S.pages = [];
    S.filter = { room: "all", store: null, q: "", fav: false };
    S.photos = {};
    S.photosAt = 0;
    await loadProjectData();
    if (!NET.offline) subscribe();
    S.nav = "fade";
    render();
    restorePendingPhotos();
    if (!silent) toast("Projeto aberto: " + S.project.name);
  }

  async function loadProjectData() {
    if (!S.project) return;
    const pid = S.project.id;
    const fromCopy = () => {
      if (!applySnapshot(pid)) {
        S.rooms = [];
        S.stores = [];
        S.items = [];
        S.wish = [];
        S.members = [];
        toast("Este projeto ainda não foi aberto com internet neste aparelho", true);
      }
    };
    if (!sb || NET.offline) return fromCopy();
    if (getOps().length) {
      await flushOps();
      if (NET.offline) return fromCopy();
    }
    const [r, s, i, m, p, pl, fv, pp, mu] = await Promise.all([
      sb.from("rooms").select("*").eq("project_id", pid).order("position").order("created_at"),
      sb.from("stores").select("*").eq("project_id", pid).order("name"),
      sb
        .from("items")
        .select("*")
        .eq("project_id", pid)
        .order("purchased_on", { ascending: false })
        .order("created_at", { ascending: false }),
      sb.from("project_members").select("*").eq("project_id", pid).order("created_at"),
      sb.from("projects").select("id,name,owner_id,created_at").eq("id", pid).maybeSingle(),
      sb.from("items").select("planned,link").eq("project_id", pid).limit(1),
      sb.from("items").select("favorite").eq("project_id", pid).limit(1),
      sb.rpc("nl_project_people", { pid }),
      sb.from("items").select("links,photo_paths").eq("project_id", pid).limit(1)
    ]);
    const err = [r, s, i, m, p].find(x => x.error);
    if (err && isNetErr(err.error)) {
      console.warn(err.error);
      setOffline(true);
      unsubscribe();
      return fromCopy();
    }
    if (pl.error && !isNetErr(pl.error)) S.hasPlanned = false;
    else if (!pl.error) S.hasPlanned = true;
    if (fv.error && !isNetErr(fv.error)) S.hasFav = false;
    else if (!fv.error) S.hasFav = true;
    if (mu.error && !isNetErr(mu.error)) S.hasMulti = false;
    else if (!mu.error) S.hasMulti = true;
    if (err) {
      console.warn(err.error);
      if (!loadProjectData.retry) {
        loadProjectData.retry = setTimeout(async () => {
          await loadProjectData();
          loadProjectData.retry = 0;
          if (S.project && S.project.id === pid) {
            S.nav = "";
            renderWhenIdle();
          }
        }, 4000);
      }
    }
    if (!p.error && !p.data) {
      toast("Você não tem mais acesso a este projeto");
      if (S.user) {
        try {
          localStorage.removeItem(offProjKey(S.user.id, pid));
        } catch {}
      }
      lsSet("nl.project", null);
      return loadProjects();
    }
    setOffline(false);
    S.cacheShown = false;
    if (p.data) {
      S.project = p.data;
      const k = S.projects.findIndex(x => x.id === pid);
      if (k >= 0) S.projects[k] = p.data;
    }
    if (!r.error) S.rooms = r.data || [];
    if (!s.error) S.stores = s.data || [];
    if (!i.error) {
      const all = i.data || [];
      S.items = all.filter(x => !x.planned);
      S.wish = all.filter(x => x.planned);
    }
    if (!m.error) S.members = m.data || [];
    if (!pp.error) S.people = pp.data || [];
    else if (!isNetErr(pp.error)) S.people = null;
    const me = S.members.find(x => String(x.email).toLowerCase() === myEmail());
    S.role = me ? me.role : S.project.owner_id === S.user.id ? "owner" : "viewer";
    overlayOps(pid);
    await refreshPhotos();
    saveSnapshot();
    saveUserCache();
    restorePendingPhotos();
    warmPhotos();
  }

  async function refreshPhotos() {
    if (!sb || NET.offline) return;
    if (!S.photosAt || Date.now() - S.photosAt > 6 * 3600 * 1000) {
      Object.keys(S.photos).forEach(k => {
        if (/^https?:/.test(S.photos[k])) delete S.photos[k];
      });
      S.photosAt = 0;
    }
    const need = [
      ...new Set(
        allItems()
          .flatMap(itemPhotos)
          .concat(myPhotoPath())
          .filter(p => p && !S.photos[p])
      )
    ];
    if (!need.length) {
      if (!S.photosAt) S.photosAt = Date.now();
      return;
    }
    try {
      const { data, error } = await sb.storage.from(BUCKET).createSignedUrls(need, 60 * 60 * 12);
      if (error) throw error;
      (data || []).forEach(d => {
        if (d.signedUrl && d.path) S.photos[d.path] = d.signedUrl;
      });
      if (!S.photosAt) S.photosAt = Date.now();
    } catch (e) {
      console.warn(e);
      if (isNetErr(e)) setOffline(true);
    }
  }

  const PHOTO_CACHE = "nossolar-fotos-v1";
  let warming = false;

  async function warmPhotos() {
    if (
      warming ||
      NET.offline ||
      navigator.onLine === false ||
      !("caches" in window) ||
      !navigator.serviceWorker ||
      !navigator.serviceWorker.controller
    )
      return;
    warming = true;
    try {
      await new Promise(r => setTimeout(r, 1500));
      const c = await caches.open(PHOTO_CACHE);
      const urls = Object.values(S.photos).filter(u => /^https?:/.test(u));
      const falta = [];
      for (const u of urls) {
        const x = new URL(u),
          hit = await c.match(x.origin + x.pathname);
        if (!hit || hit.type === "opaque") falta.push(u);
      }
      let k = 0;
      const run = async () => {
        while (k < falta.length && !NET.offline && navigator.onLine !== false) {
          const u = falta[k++];
          try {
            await fetch(u, { mode: "cors", credentials: "omit" });
          } catch {}
        }
      };
      await Promise.all([run(), run(), run()]);
    } catch (e) {
      console.warn(e);
    } finally {
      warming = false;
    }
  }

  let reloadT = null,
    lastScrollAt = 0;

  window.addEventListener(
    "scroll",
    () => {
      lastScrollAt = Date.now();
    },
    { passive: true }
  );

  window.addEventListener(
    "wheel",
    () => {
      lastScrollAt = Date.now();
    },
    { passive: true }
  );

  const dataSig = () => {
    try {
      return JSON.stringify([
        S.project,
        S.role,
        S.rooms,
        S.stores,
        S.items,
        S.wish,
        S.members,
        S.people,
        Object.keys(S.photos)
      ]);
    } catch {
      return String(Math.random());
    }
  };

  function renderWhenIdle() {
    const wait = 350 - (Date.now() - lastScrollAt);
    if (wait > 0) {
      clearTimeout(renderWhenIdle.t);
      renderWhenIdle.t = setTimeout(renderWhenIdle, wait + 20);
      return;
    }
    S.nav = "";
    render();
  }

  function scheduleReload() {
    clearTimeout(reloadT);
    reloadT = setTimeout(async () => {
      if (!S.project || NET.offline || document.querySelector(".sheet-wrap form.busy")) return;
      const before = dataSig();
      await loadProjectData();
      if (dataSig() !== before) renderWhenIdle();
    }, 450);
  }

  function subscribe() {
    unsubscribe();
    if (!S.project || !sb) return;
    const pid = S.project.id;
    const ch = sb.channel("nossolar_" + pid);
    ["items", "rooms", "stores", "project_members"].forEach(t =>
      ch.on(
        "postgres_changes",
        { event: "*", schema: "public", table: t, filter: "project_id=eq." + pid },
        scheduleReload
      )
    );
    ch.on(
      "postgres_changes",
      { event: "*", schema: "public", table: "projects", filter: "id=eq." + pid },
      scheduleReload
    );
    ch.subscribe();
    S.channel = ch;
  }

  function unsubscribe() {
    if (S.channel && sb) {
      try {
        sb.removeChannel(S.channel);
      } catch {}
    }
    S.channel = null;
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" || !S.user) return;
    if (NET.offline || !S.authed) resync();
    else if (S.project) scheduleReload();
  });

  async function compressImage(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => {
        const i = new Image();
        i.onload = () => res(i);
        i.onerror = rej;
        i.src = url;
      });
      const max = 1400,
        w = img.naturalWidth,
        h = img.naturalHeight,
        k = Math.min(1, max / Math.max(w, h));
      const c = document.createElement("canvas");
      c.width = Math.round(w * k);
      c.height = Math.round(h * k);
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const blob = await new Promise(r => c.toBlob(r, "image/jpeg", 0.82));
      if (!blob) throw new Error("toBlob");
      return blob;
    } catch (e) {
      if (/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type) && file.size <= 5 * 1024 * 1024) return file;
      throw new Error("mime");
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function uploadPhoto(file) {
    const blob = await compressImage(file);
    const ext =
      blob.type === "image/png"
        ? "png"
        : blob.type === "image/webp"
          ? "webp"
          : /hei[cf]/.test(blob.type)
            ? "heic"
            : "jpg";
    const path = `${S.project.id}/${uid()}.${ext}`;
    const { error } = await sb.storage
      .from(BUCKET)
      .upload(path, blob, { contentType: blob.type || "image/jpeg", upsert: false, cacheControl: "3600" });
    if (error) throw error;
    S.photos[path] = URL.createObjectURL(blob);
    return path;
  }

  async function removePhotos(paths) {
    paths = paths.filter(Boolean);
    if (!paths.length) return;
    try {
      await sb.storage.from(BUCKET).remove(paths);
    } catch (e) {
      console.warn(e);
    }
  }

  function cropImage(file) {
    return new Promise(resolve => {
      const url = URL.createObjectURL(file),
        img = new Image();
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(file);
      };
      img.onload = () => {
        const W = img.naturalWidth,
          H = img.naturalHeight;
        const cr = document.createElement("div");
        cr.className = "cropper";
        cr.setAttribute("role", "dialog");
        cr.setAttribute("aria-modal", "true");
        cr.setAttribute("aria-label", "Recortar foto");
        cr.innerHTML = `<div class="cr-top"><button type="button" class="iconbtn" data-x aria-label="Cancelar" title="Cancelar">${ic("x")}</button><b>Recortar foto</b><span class="cr-sp"></span></div>
        <p class="cr-tip">Arraste os cantos para deixar só o produto</p>
        <div class="cr-stage"><div class="cr-img"><img src="${url}" alt="" draggable="false"><div class="cr-box"><i class="g"></i>${["nw", "n", "ne", "e", "se", "s", "sw", "w"].map(h => `<span data-h="${h}"></span>`).join("")}</div></div></div>
        <div class="cr-bot"><button type="button" class="btn soft" data-full>Foto inteira</button><button type="button" class="btn primary" data-ok>Concluir</button></div>`;
        const stage = $(".cr-stage", cr),
          wrap = $(".cr-img", cr),
          boxEl = $(".cr-box", cr);
        let box = { x: 0, y: 0, w: 1, h: 1 };
        const paint = () => {
          boxEl.style.left = box.x * 100 + "%";
          boxEl.style.top = box.y * 100 + "%";
          boxEl.style.width = box.w * 100 + "%";
          boxEl.style.height = box.h * 100 + "%";
        };
        const fit = () => {
          const pad = 24,
            sw = stage.clientWidth,
            sh = stage.clientHeight,
            k = Math.min((sw - pad * 2) / W, (sh - pad * 2) / H);
          const w = W * k,
            h = H * k;
          Object.assign(wrap.style, {
            width: w + "px",
            height: h + "px",
            left: (sw - w) / 2 + "px",
            top: (sh - h) / 2 + "px"
          });
        };
        let drag = null;
        boxEl.addEventListener("pointerdown", e => {
          e.preventDefault();
          e.stopPropagation();
          const h = e.target.closest("[data-h]")?.dataset.h || "move";
          drag = {
            h,
            id: e.pointerId,
            x0: e.clientX,
            y0: e.clientY,
            b: { ...box },
            rw: wrap.clientWidth,
            rh: wrap.clientHeight
          };
          try {
            boxEl.setPointerCapture(e.pointerId);
          } catch {}
        });
        boxEl.addEventListener("pointermove", e => {
          if (!drag || e.pointerId !== drag.id) return;
          const dx = (e.clientX - drag.x0) / drag.rw,
            dy = (e.clientY - drag.y0) / drag.rh,
            b = drag.b,
            h = drag.h;
          const mw = Math.min(1, 48 / drag.rw),
            mh = Math.min(1, 48 / drag.rh);
          if (h === "move") {
            box = { ...b, x: Math.min(1 - b.w, Math.max(0, b.x + dx)), y: Math.min(1 - b.h, Math.max(0, b.y + dy)) };
          } else {
            let x1 = b.x,
              y1 = b.y,
              x2 = b.x + b.w,
              y2 = b.y + b.h;
            if (h.includes("w")) x1 = Math.min(x2 - mw, Math.max(0, b.x + dx));
            if (h.includes("e")) x2 = Math.max(x1 + mw, Math.min(1, b.x + b.w + dx));
            if (h.includes("n")) y1 = Math.min(y2 - mh, Math.max(0, b.y + dy));
            if (h.includes("s")) y2 = Math.max(y1 + mh, Math.min(1, b.y + b.h + dy));
            box = { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
          }
          paint();
        });
        const up = e => {
          if (drag && e.pointerId === drag.id) drag = null;
        };
        boxEl.addEventListener("pointerup", up);
        boxEl.addEventListener("pointercancel", up);
        let done = false;
        const close = val => {
          if (done) return;
          done = true;
          resolve(val);
          cr.classList.remove("show");
          window.removeEventListener("resize", fit);
          document.removeEventListener("keydown", onKey, true);
          setTimeout(() => {
            cr.remove();
            URL.revokeObjectURL(url);
          }, 260);
        };
        const onKey = e => {
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopImmediatePropagation();
            close(null);
          }
        };
        cr._close = () => close(null);
        $("[data-x]", cr).onclick = () => close(null);
        $("[data-full]", cr).onclick = () => {
          box = { x: 0, y: 0, w: 1, h: 1 };
          paint();
        };
        $("[data-ok]", cr).onclick = async () => {
          const full = box.x < 0.005 && box.y < 0.005 && box.w > 0.99 && box.h > 0.99;
          if (full) return close(file);
          const sx = Math.round(box.x * W),
            sy = Math.round(box.y * H),
            sw = Math.max(1, Math.round(box.w * W)),
            sh = Math.max(1, Math.round(box.h * H));
          const c = document.createElement("canvas");
          c.width = sw;
          c.height = sh;
          const ctx = c.getContext("2d");
          ctx.fillStyle = "#fff";
          ctx.fillRect(0, 0, sw, sh);
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
          const blob = await new Promise(r => c.toBlob(r, "image/jpeg", 0.92));
          close(blob ? new File([blob], "foto.jpg", { type: "image/jpeg" }) : file);
        };
        window.addEventListener("resize", fit);
        document.addEventListener("keydown", onKey, true);
        document.body.appendChild(cr);
        fit();
        paint();
        requestAnimationFrame(() => cr.classList.add("show"));
        syncBackGuard();
      };
      img.src = url;
    });
  }

  let lastKey = "";

  function keepX(root, fn) {
    const rows = $$(".chips,.wtabs,.rchips,.sort-c", root || document).map(el => el.scrollLeft);
    const y = pageY();
    fn();
    $$(".chips,.wtabs,.rchips,.sort-c", root || document).forEach((el, k) => {
      if (rows[k]) el.scrollLeft = rows[k];
    });
    if (Math.abs(pageY() - y) > 1) pageTo(y);
  }

  function swapParts(...ids) {
    const view = $("#view");
    if (!view) return render();
    const tpl = document.createElement("template");
    tpl.innerHTML = S.pages.length ? viewPage() : tabBody();
    ids.forEach(id => {
      const cur = $("#" + id, view),
        nu = tpl.content.querySelector("#" + id);
      if (cur && nu)
        fxSwap(cur, () => {
          keepX(cur, () => {
            cur.innerHTML = nu.innerHTML;
          });
          enhanceSelects(cur);
          animBars(cur);
          fitRecent();
        });
      else if (cur && !nu) render();
    });
  }

  function segOn(seg, attr, val) {
    if (!seg) return;
    $$("button[" + attr + "]", seg).forEach(b => {
      const on = b.getAttribute(attr) === val;
      b.classList.toggle("on", on);
      if (b.hasAttribute("aria-pressed")) b.setAttribute("aria-pressed", on);
    });
    const on = $("button.on", seg),
      pill = $(".pill", seg);
    if (on && pill) {
      pill.style.left = on.offsetLeft + "px";
      pill.style.width = on.offsetWidth + "px";
    }
  }

  function growBars(root) {
    $$(".fill[data-g]:not(.grown)", root || document)
      .filter(el => !el.closest(".fx-ghost"))
      .forEach((el, i) => {
        el.classList.add("grown");
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        el.animate([{ clipPath: "inset(0 100% 0 0 round 999px)" }, { clipPath: "inset(0 0% 0 0 round 999px)" }], {
          duration: 800,
          delay: 140 + Math.min(i, 10) * 30,
          easing: "cubic-bezier(.2,.8,.2,1)",
          fill: "backwards"
        });
      });
  }

  function animBars(root) {
    growBars(root);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        $$("[data-w]", root).forEach(el => (el.style.width = el.dataset.w + "%"));
        $$("[data-h]", root).forEach(el => (el.style.height = el.dataset.h + "%"));
      })
    );
  }

  function syncAddBtns() {
    $$(".add-btn[data-act=addItem],.tab-add[data-act=addItem]").forEach(b => {
      if (wishMode()) b.setAttribute("data-planned", "1");
      else b.removeAttribute("data-planned");
      b.setAttribute("aria-label", addLabel());
      if (b.classList.contains("add-btn")) {
        const t = $("span", b);
        if (t) t.textContent = addLabel();
      }
    });
  }

  let prevTab = null;

  const RISE_SEL =
    ".hero-t,.caps>*,.house-h,.rooms>*,.card.group>*,.pgrid>*,.wgrid>*,.w-sec,.bars>*,.dash-top>*,.rseg,.pg-hero,.list-bar,.rchips,.wtabs";

  const SOFT_SEL = ".pgrid>*,.wgrid>*,.w-sec,.card.group>*,.bars>*,.list-bar,.pager,.empty";

  function softIn(root) {
    if (
      !root ||
      !document.documentElement.hasAttribute("data-style") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    $$(SOFT_SEL, root)
      .slice(0, 16)
      .forEach((el, i) => {
        el.style.setProperty("--i", i);
        el.classList.remove("soft-in");
        void el.offsetWidth;
        el.classList.add("soft-in");
        el.addEventListener("animationend", () => el.classList.remove("soft-in"), { once: true });
      });
  }

  const FX_NAMES = { A: "Deslizar", B: "Dissolver", C: "Reorganizar", D: "Cascata", E: "Aproximar" };
  let fxNext = null;
  const fxMode = () => fxNext || "C";

  function fxUse(m) {
    fxNext = m;
    setTimeout(() => {
      fxNext = null;
    }, 0);
  }

  let fxDir = 1;

  function fxDirFrom(btns, val, attr) {
    const arr = [...btns],
      a = arr.findIndex(b => b.classList.contains("on")),
      n = arr.findIndex(b => b.getAttribute(attr) === val);
    fxDir = n >= a ? 1 : -1;
  }

  const fxKey = el => el.dataset.id || el.dataset.k || el.getAttribute("data-mode") || "";

  function fxSwap(el, apply) {
    if (!el) return;
    (el._fxa || []).forEach(a => a.cancel());
    el._fxa = [];
    const reduce =
      !document.documentElement.hasAttribute("data-style") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      apply();
      return;
    }
    const mode = fxMode(),
      dir = fxDir,
      E = "cubic-bezier(.32,.72,0,1)",
      H = innerHeight;
    const ITEMS = ".pgrid>*,.wgrid>*,.w-sec,.card.group>*,.bars>*,.empty";
    const key = n => fxKey(n) || "t:" + n.className + "|" + n.textContent.slice(0, 60);
    const seen = r => r.bottom > -60 && r.top < H + 60;
    const go = (n, frames, o) => el._fxa.push(n.animate(frames, o));
    const before = new Map();
    $$(ITEMS, el).forEach(n => before.set(key(n), n.getBoundingClientRect()));
    apply();
    const all = $$(ITEMS, el);
    if (!all.length) {
      go(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
      return;
    }
    if (mode === "A") {
      all
        .filter(n => seen(n.getBoundingClientRect()))
        .slice(0, 16)
        .forEach((n, k) =>
          go(
            n,
            [
              { opacity: 0, transform: `translateX(${dir * 40}px)` },
              { opacity: 1, transform: "none" }
            ],
            { duration: 420, delay: k * 16, easing: E, fill: "backwards" }
          )
        );
      return;
    }
    let k = 0;
    all.forEach(n => {
      const r1 = n.getBoundingClientRect();
      if (!seen(r1)) return;
      const r0 = before.get(key(n));
      if (r0) {
        const dx = r0.left - r1.left,
          dy = r0.top - r1.top;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
        go(n, [{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: 480, easing: E });
      } else
        go(
          n,
          [
            { opacity: 0, transform: "scale(.92)" },
            { opacity: 1, transform: "none" }
          ],
          { duration: 360, delay: 60 + Math.min(k++, 10) * 24, easing: E, fill: "backwards" }
        );
    });
  }

  function riseIn(root, sel) {
    if (!root || !document.documentElement.hasAttribute("data-style")) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    $$(sel || RISE_SEL, root)
      .slice(0, 18)
      .forEach((el, i) => {
        el.style.setProperty("--i", i);
        el.classList.remove("rise");
        void el.offsetWidth;
        el.classList.add("rise");
        el.addEventListener("animationend", () => el.classList.remove("rise"), { once: true });
      });
  }

  function render() {
    if (!S.user) return;
    hideSplash();
    const app = $("#app");
    if (!S.project) {
      document.body.classList.remove("home-fit");
      app.innerHTML = viewWelcome();
      lastKey = "welcome";
      return;
    }
    const pg = curPage();
    const key =
      S.tab +
      ":" +
      (S.tab === "casa" ? S.roomId || "" : "") +
      ":" +
      (pg && S.pages.length ? pg.kind + "=" + pg.id : "");
    const sameView = key === lastKey;
    const y = pageY();
    const oldPill = $("#tabpill") ? { left: $("#tabpill").style.left, width: $("#tabpill").style.width } : null;
    const anim = sameView
      ? ""
      : S.nav === "fwd"
        ? "view-fwd"
        : S.nav === "back"
          ? "view-back"
          : S.nav === "tab"
            ? "view-tab"
            : "view-anim";
    const firstIn = !sameView && (S.nav === "fade" || !lastKey || lastKey === "welcome");
    const body = S.pages.length ? viewPage() : tabBody();
    const fab = "";
    document.body.classList.remove("auth-on");
    syncLock();
    document.body.classList.toggle("home-fit", !S.pages.length && S.tab === "casa" && !S.roomId);
    const draw = () => {
      app.innerHTML = header() + `<main class="view ${anim} ${fab ? "has-fab" : ""}" id="view">${body}</main>` + fab;
    };
    if (sameView) keepX(app, draw);
    else draw();
    if (!sameView) pageTo(0);
    else if (Math.abs(pageY() - y) > 1) pageTo(y);
    markScrolled();
    lastKey = key;
    S.nav = "";
    syncBackGuard();
    placeTabPill(oldPill);
    fitRecent();
    if (!sameView) {
      countUp();
      if (firstIn) riseIn($("#view"));
    }
    if (prevTab !== S.tab) {
      const sv = $("#tabs button.on svg");
      if (sv) {
        sv.classList.remove("bump");
        void sv.offsetWidth;
        sv.classList.add("bump");
      }
    }
    prevTab = S.tab;
    growBars();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        $$("[data-w]").forEach(el => (el.style.width = el.dataset.w + "%"));
        $$("[data-h]").forEach(el => (el.style.height = el.dataset.h + "%"));
      })
    );
  }

  function tabBody() {
    if (S.tab === "casa") return S.roomId ? viewRoom(S.roomId) : viewHouse();
    if (S.tab === "compras") return viewItems();
    if (S.tab === "painel") return viewDash();
    return viewStores();
  }

  function curPage() {
    if (S.pages.length) return S.pages[S.pages.length - 1];
    if (S.tab === "casa" && S.roomId) return { kind: "room", id: S.roomId };
    return null;
  }

  function openPage(kind, id) {
    const cur = curPage();
    if (cur && cur.kind === kind && cur.id === id) return;
    S.rlist = "bought";
    if (kind === "room" && S.tab === "casa" && !S.pages.length && !S.roomId) S.roomId = id;
    else S.pages.push({ kind, id });
    S.nav = "fwd";
    render();
  }

  function viewPage() {
    const pg = S.pages[S.pages.length - 1];
    const html =
      pg.kind === "room"
        ? viewRoom(pg.id)
        : pg.kind === "store"
          ? viewStore(pg.id)
          : pg.kind === "month"
            ? viewMonth(pg.id)
            : "";
    if (html) return html;
    S.pages.pop();
    return S.pages.length ? viewPage() : tabBody();
  }

  function pageHead(icon, title, line, editAct, value) {
    return `<div class="room-top">
      <button class="iconbtn" data-act="back" aria-label="Voltar" title="Voltar">${ic("back")}</button>
      ${editAct ? `<button class="iconbtn" ${editAct} aria-label="Editar" title="Editar">${ic("edit")}</button>` : ""}
    </div>
    <div class="pg-hero"><span class="ic">${ic(icon)}</span><h2>${esc(title)}</h2><div class="pv">${value}</div><p>${line}</p></div>`;
  }

  function pageSub(t, wishCount, extra = []) {
    const all = totals(S.items).value;
    return [
      buysTxt(t.count),
      qtyTxt(t.qty),
      all && t.count ? Math.round((t.value / all) * 100) + "% do total" : "",
      wishCount ? wishTxt(wishCount) : "",
      ...extra
    ]
      .filter(Boolean)
      .map(esc)
      .join(" · ");
  }

  function pageTabs(list, wl, emptyTxt, addAttrs) {
    const wish = S.rlist === "wish";
    const tabs = `<div class="seg nopill rseg" role="group" aria-label="Lista"><button data-act="rlist" data-v="bought" class="${wish ? "" : "on"}" aria-pressed="${!wish}">${ic("bag")} Compradas</button><button data-act="rlist" data-v="wish" class="${wish ? "on" : ""}" aria-pressed="${wish}">${ic("bookmark")} Quero comprar</button></div>`;
    if (!wish)
      return (
        tabs +
        `<div id="rl-body">` +
        (list.length
          ? groupedList(list)
          : emptyBox({
              slim: true,
              text: emptyTxt,
              action: addAttrs ? addBtn("Nova compra", `data-act="addItem" ${addAttrs}`) : ""
            })) +
        `</div>`
      );
    const wf = favFirst(wl);
    const addRow =
      canEdit() && addAttrs
        ? `<button class="it add-row" data-act="addItem" ${addAttrs} data-planned="1"><span class="store-ic">${ic("plus")}</span><span class="mid"><div class="nm">Adicionar à lista</div></span></button>`
        : "";
    return (
      tabs +
      `<div id="rl-body">` +
      (wf.length || addRow
        ? `<div class="card group two flat">${wf.map(i => wishRow(i)).join("")}${addRow}</div>`
        : emptyBox({ slim: true, text: "Nenhum item na lista." })) +
      `</div>`
    );
  }

  function pageLine(t, wishCount, extra = []) {
    return [money(t.value), buysTxt(t.count), qtyTxt(t.qty), wishCount ? wishTxt(wishCount) : "", ...extra]
      .filter(Boolean)
      .map(esc)
      .join(" · ");
  }

  function emptyBox({ icon = "", title = "", text = "", action = "", slim = false, mt = true }) {
    return `<div class="card empty${slim ? " slim" : ""}${mt ? " mt" : ""}">${icon ? `<div class="logo">${ic(icon)}</div>` : ""}${title ? `<h4>${esc(title)}</h4>` : ""}${text ? `<p>${text}</p>` : ""}${action}</div>`;
  }

  const addBtn = (label, attrs) =>
    canEdit() ? `<button class="btn primary" ${attrs}>${ic("plus")} ${label}</button>` : "";

  const favFirst = arr => [...arr].sort((a, b) => +!!b.favorite - +!!a.favorite);

  function wishSection(wl, addAttrs) {
    wl = favFirst(wl);
    if (!wl.length && !(canEdit() && addAttrs)) return "";
    return `<div class="section-t wish-h"><h3>${ic("bookmark")} Quero comprar</h3>${wl.length ? `<span class="muted">${qtyTxt(wl.length)}</span>` : ""}</div>
    ${wl.length ? `<div class="card group">${wl.map(wishRow).join("")}</div>` : ""}
    ${canEdit() && addAttrs ? `<button class="wish-add" data-act="addItem" ${addAttrs} data-planned="1">${ic("plus")} Adicionar à lista</button>` : ""}`;
  }

  function monthKey(i) {
    return i.purchased_on ? String(i.purchased_on).slice(0, 7) : "none";
  }

  function monthName(k) {
    const MN = [
      "Janeiro",
      "Fevereiro",
      "Março",
      "Abril",
      "Maio",
      "Junho",
      "Julho",
      "Agosto",
      "Setembro",
      "Outubro",
      "Novembro",
      "Dezembro"
    ];
    return k === "none" ? "Sem data" : MN[+k.slice(5, 7) - 1] + " de " + k.slice(0, 4);
  }

  function viewMonth(k) {
    const list = S.items.filter(i => monthKey(i) === k),
      t = totals(list);
    if (!list.length) return "";
    return (
      pageHead("calendar", monthName(k), pageSub(t, 0), "", money(t.value)) +
      `<div id="rl-body" class="m-body">${groupedList(list)}</div>`
    );
  }

  function viewStore(id) {
    const none = id === "none";
    const st = none ? { name: "Sem loja", kind: "" } : storeById(id);
    if (!st) return "";
    const match = i => (none ? !(i.store_id && storeById(i.store_id)) : i.store_id === id);
    const list = S.items.filter(match),
      wl = S.wish.filter(match),
      t = totals(list);
    const kind = none ? "" : st.kind === "online" ? "Online" : "Loja física";
    return (
      pageHead(
        none ? "box" : st.kind === "online" ? "globe" : "store",
        st.name,
        pageSub(t, 0, [kind, st.location || ""]),
        canEdit() && !none ? `data-act="editStore" data-id="${id}"` : "",
        money(t.value)
      ) +
      (st.notes ? `<p class="note">${esc(st.notes)}</p>` : "") +
      pageTabs(
        list,
        wl,
        `Nenhuma compra registrada ${none ? "sem loja" : "nesta loja"}.`,
        !none ? `data-store="${id}"` : ""
      )
    );
  }

  function keepInView(sel) {
    const el = $(sel);
    if (!el) return;
    const head = $(".top") ? $(".top").getBoundingClientRect().bottom : 0;
    const t = el.getBoundingClientRect().top;
    if (t < head) glideTo(Math.max(0, pageY() + t - head - 12));
  }

  function fitRecent() {
    const rm = $(".home .rooms");
    if (rm) {
      rm.style.gridTemplateColumns = "";
      if (document.body.classList.contains("home-fit") && getComputedStyle(rm).overflowY === "auto") {
        const n = rm.children.length,
          gap = parseFloat(getComputedStyle(rm).columnGap) || 12;
        const max = Math.max(1, Math.floor((rm.clientWidth - 16 + gap) / (180 + gap)));
        const cols = Math.ceil(n / Math.ceil(n / max));
        rm.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
      }
    }
    const g = $(".recent>.group");
    if (!g) return;
    const rows = $$(".it", g);
    rows.forEach(r => r.classList.remove("cut"));
    if (!document.body.classList.contains("home-fit") || getComputedStyle(g).overflow !== "hidden") return;
    const b = g.getBoundingClientRect().bottom + 1;
    rows.forEach((r, k) => {
      if (k && r.getBoundingClientRect().bottom > b) r.classList.add("cut");
    });
  }

  let fitT;

  window.addEventListener("resize", () => {
    clearTimeout(fitT);
    fitT = setTimeout(fitRecent, 60);
  });

  function markScrolled() {
    const t = $(".top");
    if (t) t.classList.toggle("scrolled", pageY() > 4);
  }

  window.addEventListener("scroll", markScrolled, { passive: true });
  document.body.addEventListener("scroll", markScrolled, { passive: true });

  function countUp() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    $$("[data-count]").forEach(el => {
      const to = +el.dataset.count || 0;
      if (to <= 0) return;
      const t0 = performance.now(),
        dur = 900;
      const step = now => {
        if (!el.isConnected) return;
        const k = Math.min(1, (now - t0) / dur),
          e = 1 - Math.pow(1 - k, 3);
        el.textContent = money(to * e);
        if (k < 1) requestAnimationFrame(step);
        else el.textContent = money(to);
      };
      requestAnimationFrame(step);
    });
  }

  function personName(email) {
    email = String(email || "").toLowerCase();
    if (email === myEmail() && (S.user?.user_metadata?.nome || "").trim()) return fmtName(S.user.user_metadata.nome);
    const p = (S.people || []).find(x => String(x.email || "").toLowerCase() === email);
    return p && (p.nome || "").trim() ? fmtName(p.nome) : nameFromEmail(email);
  }

  function peopleLine() {
    const src = S.people || S.members.map(m => ({ email: m.email, role: m.role }));
    const list = [],
      seen = new Set();
    const add = (email, role) => {
      email = String(email || "").toLowerCase();
      if (!email || seen.has(email)) return;
      seen.add(email);
      list.push({ email, role });
    };
    src.filter(x => x.role === "owner").forEach(x => add(x.email, "owner"));
    if (!S.people && S.project && S.project.owner_id === S.user?.id) add(myEmail(), "owner");
    src.filter(x => x.role === "editor").forEach(x => add(x.email, "editor"));
    const n = list.map(x => personName(x.email));
    if (!n.length) return "";
    if (n.length === 1) return n[0];
    if (n.length === 2) return `${n[0]} e ${n[1]}`;
    if (n.length === 3) return `${n[0]}, ${n[1]} e ${n[2]}`;
    return `${n[0]}, ${n[1]} e mais ${n.length - 2} pessoas`;
  }

  const wishMode = () => S.tab === "compras" && S.list === "wish" && !S.pages.length;
  const addLabel = () => (wishMode() ? "Adicionar à lista" : "Nova compra");
  const addAttrsNow = () => `${wishMode() ? `data-planned="1" ` : ""}aria-label="${addLabel()}"`;

  const TABS = [
    ["casa", "home", "Casa"],
    ["compras", "list", "Compras"],
    ["painel", "chart", "Painel"],
    ["lojas", "store", "Lojas"]
  ];

  function header() {
    const role = S.role === "viewer" ? `<span class="badge">${ic("eye")} Só visualizar</span>` : "";
    return `<header class="top"><div class="top-in">
    <button class="proj-btn" data-act="projects" aria-label="Trocar de projeto" title="Trocar de projeto">
      <div class="t"><div class="n">${esc(S.project.name)}</div><div class="s"><span>${esc(peopleLine())}</span>${role}</div></div>${ic("down")}
    </button>
    <nav class="tabs" id="tabs" aria-label="Navegação"><span class="pill" id="tabpill"></span>${TABS.map(([k, i, l], n) => (n === 2 && canEdit() ? `<button class="tab-add" data-act="addItem" ${addAttrsNow()}><span>${ic("plus")}</span></button>` : "") + `<button data-act="tab" data-tab="${k}" class="${S.tab === k ? "on" : ""}" aria-label="${l}">${ic(i)}<span>${l}</span></button>`).join("")}</nav>
    <div class="top-act">
      ${canEdit() ? `<button class="btn primary sm add-btn" data-act="addItem" ${addAttrsNow()}>${ic("plus")}<span>${addLabel()}</span></button>` : ""}
      <button class="iconbtn" data-act="share" aria-label="Compartilhar projeto" title="Compartilhar projeto">${ic("users")}</button>
      <button class="avatar" data-act="menu" aria-label="Menu da conta" title="Menu da conta">${myAvatar()}</button>
    </div>
  </div></header>`;
  }

  function placeTabPill(from) {
    const pill = $("#tabpill"),
      on = $("#tabs button.on");
    if (!pill || !on) return;
    const to = { left: on.offsetLeft + "px", width: on.offsetWidth + "px" };
    pill.style.transition = "none";
    pill.style.left = (from && from.left) || to.left;
    pill.style.width = (from && from.width) || to.width;
    pill.getBoundingClientRect();
    pill.style.transition = "";
    if (from && (from.left !== to.left || from.width !== to.width))
      requestAnimationFrame(() => {
        pill.style.left = to.left;
        pill.style.width = to.width;
      });
  }

  function viewWelcome() {
    return `<header class="top"><div class="top-in"><div class="proj-btn"><div class="t"><div class="n">Nosso Lar</div><div class="s">Olá, ${esc(firstName(myName()))}</div></div></div><div class="top-act"><button class="avatar" data-act="menu" aria-label="Menu da conta" title="Menu da conta">${myAvatar()}</button></div></div></header>
  <main class="view view-anim">${emptyBox({
    mt: false,
    icon: "logo",
    title: "Nenhum projeto ainda",
    text: "Crie um projeto para o apartamento, escolha os cômodos e comece a registrar as compras. Projetos compartilhados com você aparecem aqui automaticamente.",
    action: `<button class="btn primary" data-act="newProject">${ic("plus")} Novo projeto</button><div class="mt-sm"><button class="btn soft sm" data-act="reloadProjects">Atualizar</button></div>`
  })}</main>`;
  }

  function totals(list) {
    return {
      value: list.reduce((a, i) => a + itemTotal(i), 0),
      qty: list.reduce((a, i) => a + (+i.quantity || 0), 0),
      count: list.length
    };
  }

  function byKey(list, fn) {
    const m = new Map();
    list.forEach(i => {
      const k = fn(i) ?? "none";
      const t = m.get(k) || { value: 0, qty: 0, count: 0 };
      t.value += itemTotal(i);
      t.qty += +i.quantity || 0;
      t.count++;
      m.set(k, t);
    });
    return m;
  }

  function viewHouse() {
    const t = totals(S.items),
      per = byKey(S.items, i => (i.room_id && roomById(i.room_id) ? i.room_id : "none"));
    const wper = byKey(S.wish, i => (i.room_id && roomById(i.room_id) ? i.room_id : "none"));
    const wl = id => {
      const n = (wper.get(id) || {}).count || 0;
      return n
        ? `<div class="wl">${ic("bookmark")}${wishTxt(n)}</div>`
        : `<div class="wl" aria-hidden="true" style="visibility:hidden">${ic("bookmark")}0</div>`;
    };
    const none = per.get("none") || (wper.get("none") ? { value: 0, qty: 0, count: 0 } : null);
    const tile = (
      id,
      name,
      icon,
      v,
      k,
      cls = ""
    ) => `<button class="room ${cls}" data-act="room" data-id="${id}" style="animation-delay:${k * 45}ms" aria-label="${esc(name)}: ${v.count ? money(v.value) + ", " + buysTxt(v.count) : "nenhuma compra"}">
      ${v.count ? `<span class="cnt" title="${buysTxt(v.count)}">${v.count}</span>` : ""}
      <span class="ic">${ic(icon)}</span><span><div class="nm">${esc(name)}</div><div class="vl">${v.count ? money(v.value) : "Nenhuma compra"}</div><span class="share" title="${t.value ? Math.round((v.value / t.value) * 100) : 0}% do total"><i data-w="${t.value ? ((v.value / t.value) * 100).toFixed(1) : 0}"></i></span>${wl(id)}</span></button>`;
    const tiles = S.rooms
      .map((r, k) => tile(r.id, r.name, r.icon, per.get(r.id) || { value: 0, count: 0 }, k))
      .join("");
    const noneTile = none ? tile("none", "Sem cômodo", "box", none, S.rooms.length, "none") : "";
    const addH =
      canEdit() && (S.rooms.length || none)
        ? `<button class="chip" data-act="addRoom">${ic("plus")} Novo</button>`
        : "";
    return `<div class="page-t"><h2>Casa</h2></div>
  <div class="home">
  <div class="hero-t">
    <div class="label">Total do enxoval</div><div class="v" data-count="${t.value}">${money(t.value)}</div>
    <div class="caps"><span class="cap">${buysTxt(t.count)}</span><span class="cap">${qtyTxt(t.qty)}</span>${S.wish.length ? `<button class="cap b" data-act="toWish">${ic("bookmark")}${wishTxt(S.wish.length)}</button>` : ""}</div>
  </div>
  <div class="house">
    <div class="section-t house-h"><h3>Cômodos</h3>${addH}</div>
    <div class="house-body">
      ${S.rooms.length || none ? `<div class="rooms">${tiles}${noneTile}</div>` : `<div class="empty"><h4>Nenhum cômodo ainda</h4><p>Adicione os cômodos do apartamento para organizar as compras.</p>${addBtn("Novo cômodo", `data-act="addRoom"`)}</div>`}
    </div>
  </div>
  <div class="recent">
    <div class="section-t"><h3>Últimas compras</h3>${S.items.length ? `<button class="btn soft sm" data-act="tab" data-tab="compras">Ver todas</button>` : ""}</div>
    ${S.items.length ? `<div class="card group">${byRecent(S.items).slice(0, 6).map(itemRow).join("")}</div>` : emptyBox({ mt: false, text: "As compras registradas aparecem aqui.", action: addBtn("Nova compra", `data-act="addItem"`) })}
  </div>
  </div>`;
  }

  function wishRow(i, showRoom) {
    const r = roomById(i.room_id),
      s = storeById(i.store_id);
    const pg = curPage();
    const sub = [
      +i.unit_price ? money(itemTotal(i)) : null,
      s && pg?.kind !== "store" ? s.name : null,
      showRoom === true || (pg?.kind !== "room" && !(!pg && S.tab === "compras" && S.list === "wish"))
        ? r
          ? r.name
          : "Sem cômodo"
        : null
    ]
      .filter(Boolean)
      .join(" · ");
    const ph = photoOf(i);
    return `<div class="it wish ${i.favorite ? "is-fav" : ""}" data-act="item" data-id="${i.id}" role="button" tabindex="0">
    <span class="thumb">${ph ? `<img src="${esc(ph)}" alt="" loading="lazy">` : ic(r ? r.icon : "bookmark")}</span>
    <span class="mid"><div class="nm">${esc(i.name)}</div><div class="sub">${esc(sub || "Sem valor estimado")}${pendIco(i.id)}</div></span>
    <span class="w-acts">${favBtn(i)}${i.link ? `<a class="w-btn" href="${esc(i.link)}" target="_blank" rel="noopener" aria-label="Abrir link" title="Abrir link">${ic("external")}</a>` : ""}${canEdit() ? `<button class="w-btn buy" data-act="buy" data-id="${i.id}" aria-label="Marcar como comprado" title="Marcar como comprado">${ic("check")}</button>` : ""}</span>
  </div>`;
  }

  function favBtn(i) {
    if (!S.hasFav) return "";
    if (!canEdit())
      return i.favorite ? `<span class="w-btn fav on" title="Favorito" aria-label="Favorito">${ic("star")}</span>` : "";
    const t = i.favorite ? "Tirar dos favoritos" : "Adicionar aos favoritos";
    return `<button class="w-btn fav ${i.favorite ? "on" : ""}" data-act="fav" data-id="${i.id}" aria-pressed="${!!i.favorite}" aria-label="${t}" title="${t}">${ic("star")}</button>`;
  }

  async function toggleFav(it) {
    if (!it || !canEdit()) return false;
    if (!S.hasFav) {
      toast("Os favoritos ainda não estão ativos no banco de dados", true);
      return false;
    }
    const v = !it.favorite;
    it.favorite = v;
    render();
    $$(`[data-act=fav][data-id="${it.id}"]`).forEach(b => {
      b.classList.remove("pop");
      void b.offsetWidth;
      b.classList.add("pop");
    });
    try {
      await dbWrite([{ k: "upd", t: "items", pid: S.project.id, id: it.id, row: { favorite: v } }]);
    } catch (error) {
      it.favorite = !v;
      render();
      toast(friendlyError(error), true);
      return false;
    }
    toast(v ? "Adicionado aos favoritos" : "Tirado dos favoritos");
    return true;
  }

  function itemRow(i) {
    if (i.planned) return wishRow(i);
    const r = roomById(i.room_id),
      s = storeById(i.store_id);
    const pg = curPage();
    const sub = [
      pg?.kind !== "store" ? (s ? s.name : "Sem loja") : null,
      pg?.kind !== "room" && pg?.kind !== "day" ? (r ? r.name : "Sem cômodo") : null
    ]
      .filter(Boolean)
      .join(" · ");
    const ph = photoOf(i);
    return `<button class="it" data-act="item" data-id="${i.id}">
    <span class="thumb">${ph ? `<img src="${esc(ph)}" alt="" loading="lazy">` : ic(r ? r.icon : "box")}</span>
    <span class="mid"><div class="nm">${esc(i.name)}</div><div class="sub">${esc(sub)}${pendIco(i.id)}</div></span>
    <span class="val"><b>${money(itemTotal(i))}</b>${+i.quantity !== 1 ? `<small>${(+i.quantity).toLocaleString("pt-BR")} × ${money(i.unit_price)}</small>` : ""}</span>
  </button>`;
  }

  function groupHead(kind, id, title, right) {
    const cur = curPage();
    if (cur && cur.kind === kind && cur.id === id)
      return `<div class="day-h"><b>${esc(title)}</b><span>${right}</span></div>`;
    return `<button class="day-h go" data-act="page" data-kind="${kind}" data-id="${esc(id)}"><b>${esc(title)}${ic("right")}</b><span>${right}</span></button>`;
  }

  function groupedList(list) {
    if (!list.length) return "";
    return `<div class="card group two flat">${byRecent(list).map(itemRow).join("")}</div>`;
  }

  function viewRoom(id) {
    const none = id === "none";
    const r = none ? { name: "Sem cômodo", icon: "box" } : roomById(id);
    if (!r) {
      if (S.roomId === id) {
        S.roomId = null;
        return viewHouse();
      }
      return "";
    }
    const match = i => (none ? !(i.room_id && roomById(i.room_id)) : i.room_id === id);
    const list = S.items.filter(match),
      wl = S.wish.filter(match),
      t = totals(list);
    return (
      pageHead(
        r.icon,
        r.name,
        pageSub(t, 0),
        canEdit() && !none ? `data-act="editRoom" data-id="${r.id}"` : "",
        money(t.value)
      ) +
      pageTabs(
        list,
        wl,
        `Nenhuma compra registrada ${none ? "sem cômodo" : "neste cômodo"}.`,
        !none ? `data-room="${r.id}"` : ""
      )
    );
  }

  function filteredItems(src, noRoom) {
    const f = S.filter,
      q = f.q.trim().toLowerCase();
    return (src || S.items).filter(i => {
      if (!noRoom && f.room === "none" && i.room_id && roomById(i.room_id)) return false;
      if (!noRoom && f.room !== "all" && f.room !== "none" && i.room_id !== f.room) return false;
      if (f.store && i.store_id !== f.store) return false;
      if (q) {
        const s = storeById(i.store_id),
          r = roomById(i.room_id);
        if (![i.name, i.notes, s?.name, r?.name].join(" ").toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }

  const perPage = () => (window.innerWidth >= 900 ? 21 : 20);
  const recentKey = i => String(i.purchased_on || "") + "|" + String(i.created_at || "");
  const byRecent = arr => [...arr].sort((a, b) => recentKey(b).localeCompare(recentKey(a)));
  const byName = arr => [...arr].sort((a, b) => String(a.name).localeCompare(String(b.name), "pt-BR"));

  const photoOf = i => {
    const p = itemPhotos(i)[0];
    return p ? S.photos[p] : "";
  };

  const thumbIn = (i, icon) => {
    const ph = photoOf(i);
    return ph ? `<img src="${esc(ph)}" alt="" loading="lazy">` : ic(icon);
  };

  function relist() {
    const el = $("#items-list");
    if (!el) return render();
    const tpl = document.createElement("template");
    tpl.innerHTML = itemsListHtml();
    const body = $("#b-body,#w-body", el),
      nb = tpl.content.querySelector("#b-body,#w-body");
    if (body && nb && body.id === nb.id && el.children.length === tpl.content.children.length) {
      keepX(el, () =>
        [...el.children].forEach((c, i) => {
          const n = tpl.content.children[i];
          if (c !== body && n && c.outerHTML !== n.outerHTML) c.replaceWith(n.cloneNode(true));
        })
      );
      fxSwap(body, () => {
        body.innerHTML = nb.innerHTML;
      });
    } else
      fxSwap(el, () =>
        keepX(el, () => {
          el.innerHTML = tpl.innerHTML;
        })
      );
  }

  function sortedBy(list, how) {
    return how === "value"
      ? [...list].sort((a, b) => itemTotal(b) - itemTotal(a))
      : how === "name"
        ? byName(list)
        : byRecent(list);
  }

  function sortedBought(list) {
    return sortedBy(list, S.sort);
  }

  const SORTS = [
    ["recent", "Mais recentes"],
    ["value", "Maior valor"],
    ["name", "A a Z"]
  ];

  const sortChips = (act, cur, label) =>
    `<div class="sort-c" role="group" aria-label="${label}">${SORTS.map(([v, l]) => `<button class="chip ${cur === v ? "on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${cur === v}">${l}</button>`).join("")}</div>`;

  function pageOf(list) {
    const n = Math.max(1, Math.ceil(list.length / perPage()));
    S.pg = Math.max(0, Math.min(S.pg, n - 1));
    return list.slice(S.pg * perPage(), S.pg * perPage() + perPage());
  }

  function pager(total) {
    const per = perPage(),
      n = Math.ceil(total / per);
    if (n <= 1) return "";
    const p = S.pg,
      a = Math.max(0, Math.min(p - 2, n - 5)),
      b = Math.min(n, a + 5),
      nums = [];
    for (let k = a; k < b; k++)
      nums.push(
        `<button class="pg-n ${k === p ? "on" : ""}" data-act="pg" data-p="${k}" aria-label="Página ${k + 1}" ${k === p ? `aria-current="page"` : ""}>${k + 1}</button>`
      );
    return `<nav class="pager" aria-label="Páginas"><button class="pg-a" data-act="pg" data-p="${p - 1}" ${p === 0 ? "disabled" : ""} aria-label="Página anterior">${ic("back")}</button><div class="pg-ns">${nums.join("")}</div><button class="pg-a" data-act="pg" data-p="${p + 1}" ${p >= n - 1 ? "disabled" : ""} aria-label="Próxima página">${ic("right")}</button></nav><div class="pg-info">${p * per + 1} a ${Math.min(total, (p + 1) * per)} de ${total}</div>`;
  }

  function boughtCard(i) {
    const r = roomById(i.room_id),
      s = storeById(i.store_id);
    return `<button class="pc" data-act="item" data-id="${i.id}"><span class="pc-ph">${thumbIn(i, r ? r.icon : "box")}${+i.quantity !== 1 ? `<span class="pc-q">${(+i.quantity).toLocaleString("pt-BR")}x</span>` : ""}</span><span class="pc-n">${esc(i.name)}</span><span class="pc-s">${esc((s ? s.name : "Sem loja") + " · " + (r ? r.name : "Sem cômodo"))}</span><b class="pc-v">${money(itemTotal(i))}</b></button>`;
  }

  function wishGroups(list) {
    const g = new Map();
    favFirst(list).forEach(i => {
      const k = i.room_id && roomById(i.room_id) ? i.room_id : "none";
      if (!g.has(k)) g.set(k, []);
      g.get(k).push(i);
    });
    return [...S.rooms.map(r => r.id), "none"]
      .filter(k => g.has(k))
      .map(k => {
        const r = roomById(k);
        return { k, name: r ? r.name : "Sem cômodo", icon: r ? r.icon : "box", arr: g.get(k) };
      });
  }

  function wishCard(i, showRoom) {
    const r = roomById(i.room_id),
      lk = itemLinks(i)[0];
    const sub = [
      +i.unit_price ? money(itemTotal(i)) : "Sem valor estimado",
      showRoom ? (r ? r.name : "Sem cômodo") : ""
    ]
      .filter(Boolean)
      .join(" · ");
    return `<div class="wc ${i.favorite ? "is-fav" : ""}" data-act="item" data-id="${i.id}" role="button" tabindex="0"><span class="wc-ph">${thumbIn(i, r ? r.icon : "bookmark")}</span><span class="wc-n">${esc(i.name)}</span><span class="wc-s">${esc(sub)}${pendIco(i.id)}</span><span class="w-acts">${favBtn(i)}${lk ? `<a class="w-btn" href="${esc(lk)}" target="_blank" rel="noopener" aria-label="Abrir link" title="Abrir link">${ic("external")}</a>` : ""}${canEdit() ? `<button class="w-btn buy" data-act="buy" data-id="${i.id}" aria-label="Marcar como comprado" title="Marcar como comprado">${ic("check")}</button>` : ""}</span></div>`;
  }

  function wishBody(list) {
    const groups = wishGroups(list),
      cur = groups.find(g => g.k === S.wroom),
      arr = sortedBy(cur ? cur.arr : list, S.wsort);
    return `<div class="chips wtabs" role="group" aria-label="Filtrar por cômodo"><button class="chip ${cur ? "" : "on"}" data-act="wtab" data-k="" aria-pressed="${!cur}">Todos <span class="seg-n">${list.length}</span></button>${groups.map(g => `<button class="chip ${cur && cur.k === g.k ? "on" : ""}" data-act="wtab" data-k="${g.k}" aria-pressed="${!!(cur && cur.k === g.k)}">${ic(g.icon)}${esc(g.name)} <span class="seg-n">${g.arr.length}</span></button>`).join("")}</div>
    <div class="list-bar">${sortChips("wsort", S.wsort, "Ordenar itens")}</div>
    <div id="w-body">${wishSections(arr, !cur)}</div>`;
  }

  function wishSections(arr, showRoom) {
    const favs = S.hasFav ? arr.filter(i => i.favorite) : [],
      rest = arr.filter(i => !favs.includes(i));
    const sec = (cls, title, list) =>
      `<div class="w-sec ${cls}"><span>${title}</span><b>${money(totals(list).value)}</b></div><div class="wgrid ${cls}">${list.map(i => wishCard(i, showRoom)).join("")}</div>`;
    if (!favs.length) return sec("", "Itens", rest);
    return sec("fav", `${ic("star")} Próximas compras`, favs) + (rest.length ? sec("rest", "Outros itens", rest) : "");
  }

  function wishListHtml() {
    const favN = S.wish.filter(i => i.favorite).length;
    const list = filteredItems(S.wish, true);
    if (!S.wish.length)
      return emptyBox({
        icon: "bookmark",
        title: "Nenhum item na lista",
        text: "Guarde aqui o que ainda falta comprar, com o link do produto. Os itens da lista não entram no total do enxoval.",
        action: addBtn("Adicionar à lista", `data-act="addItem" data-planned="1"`)
      });
    if (!list.length) return emptyBox({ text: "Nenhum item encontrado com este filtro." });
    return wishBody(list);
  }

  function itemsListHtml() {
    if (S.list === "wish") return wishListHtml();
    const list = filteredItems(),
      t = totals(list);
    if (!S.items.length)
      return emptyBox({
        icon: "list",
        title: "Nenhuma compra ainda",
        text: "As compras registradas do enxoval aparecem aqui.",
        action: addBtn("Nova compra", `data-act="addItem"`)
      });
    if (!list.length) return emptyBox({ text: "Nenhuma compra encontrada com este filtro." });
    const sortBtns = sortChips("sort", S.sort, "Ordenar compras");
    const sorted = sortedBought(list);
    return `<div class="list-bar">${sortBtns}<div class="list-note">${buysTxt(list.length)} · <b>${money(t.value)}</b></div></div><div id="b-body"><div class="pgrid">${pageOf(sorted).map(boughtCard).join("")}</div>${pager(sorted.length)}</div>`;
  }

  function viewItems() {
    const f = S.filter,
      st = f.store ? storeById(f.store) : null;
    const src = S.list === "wish" ? S.wish : S.items;
    const hasNone = src.some(i => !(i.room_id && roomById(i.room_id)));
    return `<div class="page-t"><h2>Compras</h2></div>
    <div class="seg ics list-seg" id="list-seg"><span class="pill"></span>
      <button data-act="list" data-mode="bought" class="${S.list !== "wish" ? "on" : ""}">${ic("bag")} Compradas</button>
      <button data-act="list" data-mode="wish" class="${S.list === "wish" ? "on" : ""}">${ic("bookmark")} Quero comprar</button></div>
    <div id="list-area"><div class="filters"><div class="search">${ic("search")}<input class="input" id="q" type="search" placeholder="${S.list === "wish" ? "Buscar item, loja ou cômodo" : "Buscar compra, loja ou cômodo"}" aria-label="Buscar" value="${esc(f.q)}" autocomplete="off"><button type="button" class="search-x" data-act="clearSearch" aria-label="Limpar busca" title="Limpar busca">${ic("x")}</button></div>
    ${
      S.list === "wish"
        ? ""
        : `<div class="chips rchips" role="group" aria-label="Filtrar por cômodo">
        <button class="chip ${f.room === "all" ? "on" : ""}" data-act="fRoom" data-id="all" aria-pressed="${f.room === "all"}">Todos</button>
        ${S.rooms.map(r => `<button class="chip ${f.room === r.id ? "on" : ""}" data-act="fRoom" data-id="${r.id}" aria-pressed="${f.room === r.id}">${ic(r.icon)}${esc(r.name)}</button>`).join("")}
        ${hasNone || f.room === "none" ? `<button class="chip ${f.room === "none" ? "on" : ""}" data-act="fRoom" data-id="none" aria-pressed="${f.room === "none"}">${ic("box")}Sem cômodo</button>` : ""}
      </div>`
    }</div>
    ${st ? `<div class="chips mt-sm"><button class="chip on" data-act="fStore" data-id="" aria-label="Tirar filtro da loja ${esc(st.name)}">${ic("store")}${esc(st.name)} ${ic("x")}</button></div>` : ""}
    <div id="items-list">${itemsListHtml()}</div></div>`;
  }

  function viewDash() {
    const t = totals(S.items);
    const mode = S.dash === "months" ? "months" : "rooms";
    const seg = `<div class="seg ics dash-seg" id="dash-seg"><span class="pill"></span>
    <button data-act="dash" data-mode="rooms" class="${mode === "rooms" ? "on" : ""}">${ic("home")} Cômodos</button>
    <button data-act="dash" data-mode="months" class="${mode === "months" ? "on" : ""}">${ic("calendar")} Mês a mês</button></div>`;
    let inner = "";
    if (!S.items.length)
      inner = emptyBox({
        mt: false,
        icon: "chart",
        title: "Nenhuma compra ainda",
        text: "Os gráficos aparecem assim que houver compras registradas.",
        action: addBtn("Nova compra", `data-act="addItem"`)
      });
    else if (mode === "rooms") {
      const per = byKey(S.items, i => (i.room_id && roomById(i.room_id) ? i.room_id : "none"));
      const rows = [...per.entries()]
        .map(([k, v]) => ({
          k,
          v,
          name: k === "none" ? "Sem cômodo" : roomById(k).name,
          icon: k === "none" ? "box" : roomById(k).icon
        }))
        .sort((a, b) => b.v.value - a.v.value);
      inner = barsCard(rows, t.value, r => `data-act="page" data-kind="room" data-id="${r.k}"`, true);
    } else if (mode === "months") {
      const per = byKey(S.items, i => (i.purchased_on ? String(i.purchased_on).slice(0, 7) : "none"));
      const rows = [...per.entries()]
        .map(([k, v]) => ({ k, v, name: monthName(k), icon: "calendar" }))
        .sort((a, b) => (a.k === "none" ? 1 : b.k === "none" ? -1 : b.k.localeCompare(a.k)));
      inner = barsCard(rows, t.value, r => `data-act="page" data-kind="month" data-id="${r.k}"`, true);
    }
    return `<div class="page-t"><h2>Painel</h2></div>
  <div class="dash-top">
    <div class="hero-t"><div class="label">Total do enxoval</div><div class="v" data-count="${t.value}">${money(t.value)}</div></div>
    <div class="card kpi"><span class="k-ic">${ic("bag")}</span><div class="label">Compras</div><div class="v">${t.count}</div></div>
    <div class="card kpi"><span class="k-ic">${ic("box")}</span><div class="label">Itens</div><div class="v">${(+t.qty).toLocaleString("pt-BR")}</div></div>
    <div class="card kpi"><span class="k-ic">${ic("chart")}</span><div class="label" title="Média por compra">Média</div><div class="v" title="${money(t.count ? t.value / t.count : 0)}">${moneyShort(t.count ? t.value / t.count : 0)}</div></div>
  </div>${seg}<div class="dash-body" id="dash-body">${inner}</div>`;
  }

  function barsCard(rows, total, attrs, two) {
    const mx = Math.max(...rows.map(r => r.v.value), 1);
    return `<div class="card bars flat ${two && rows.length > 1 ? "two" : ""}">${rows
      .map(
        r => `<button class="bar" ${attrs(r)}>
    <div class="top-l"><span>${ic(r.icon)}<em>${esc(r.name)}</em></span><b>${money(r.v.value)}${ic("right")}</b></div>
    <div class="track"><div class="fill" data-g style="width:${((r.v.value / mx) * 100).toFixed(1)}%"></div></div>
    <div class="meta">${buysTxt(r.v.count)} · ${qtyTxt(r.v.qty)} · ${total ? Math.round((r.v.value / total) * 100) : 0}% do total</div></button>`
      )
      .join("")}</div>`;
  }

  function viewStores() {
    const per = byKey(S.items, i => i.store_id);
    const list = S.stores
      .map(s => ({ s, v: per.get(s.id) || { value: 0, count: 0 } }))
      .sort((a, b) => b.v.value - a.v.value || a.s.name.localeCompare(b.s.name));
    const tot = totals(S.items).value;
    return `<div class="page-t"><div><h2>Lojas</h2>${list.length ? `<p>${plural(list.length, "loja", "lojas")} · ${money(tot)}</p>` : ""}</div></div>
  ${
    list.length
      ? `<div class="search st-search">${ic("search")}<input class="input" id="sq" type="search" placeholder="Buscar loja" aria-label="Buscar loja" value="${esc(S.sq || "")}" autocomplete="off"><button type="button" class="search-x" data-act="clearSearch" aria-label="Limpar busca" title="Limpar busca">${ic("x")}</button></div>
  <div id="st-list">${storesListHtml(list)}</div>`
      : emptyBox({
          mt: false,
          icon: "store",
          title: "Nenhuma loja ainda",
          text: "Adicione as lojas das compras para ver quanto foi gasto em cada uma.",
          action: addBtn("Nova loja", `data-act="addStore"`)
        })
  }`;
  }

  function storesList() {
    const per = byKey(S.items, i => i.store_id);
    return S.stores
      .map(s => ({ s, v: per.get(s.id) || { value: 0, count: 0 } }))
      .sort((a, b) => b.v.value - a.v.value || a.s.name.localeCompare(b.s.name));
  }

  function storesListHtml(list) {
    const q = String(S.sq || "")
      .trim()
      .toLowerCase();
    const show = (list || storesList()).filter(
      ({ s }) => !q || [s.name, s.location].join(" ").toLowerCase().includes(q)
    );
    const all = list || storesList(),
      tot = totals(S.items).value,
      mx = Math.max(0, ...all.map(x => x.v.value));
    return `<div class="card group two flat">${show
      .map(
        ({ s, v }) => `<button class="it" data-act="store" data-id="${s.id}">
      <span class="store-ic">${ic(s.kind === "online" ? "globe" : "store")}</span>
      <span class="mid"><div class="nm">${esc(s.name)}</div><div class="sub">${esc([buysTxt(v.count), s.kind === "online" ? "Online" : s.location].filter(Boolean).join(" · "))}</div><div class="st-tr"><i style="width:${mx ? ((v.value / mx) * 100).toFixed(1) : 0}%"></i></div></span>
      <span class="val"><b>${money(v.value)}</b><small class="st-pc">${tot ? Math.round((v.value / tot) * 100) : 0}% do total</small></span><span class="chev">${ic("right")}</span></button>`
      )
      .join("")}
    ${canEdit() && !q ? `<button class="it add-row" data-act="addStore"><span class="store-ic">${ic("plus")}</span><span class="mid"><div class="nm">Nova loja</div></span></button>` : ""}</div>
    ${!show.length ? emptyBox({ slim: true, text: "Nenhuma loja encontrada." }) : ""}`;
  }

  const SEL_VALUE = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");
  let ddOpen = null;

  function closeDropdown() {
    if (!ddOpen) return;
    const { menu, btn } = ddOpen;
    ddOpen = null;
    btn.classList.remove("open");
    btn.setAttribute("aria-expanded", "false");
    menu.classList.remove("show");
    setTimeout(() => menu.remove(), 180);
  }

  function enhanceSelect(sel) {
    if (sel.dataset.enh) return;
    sel.dataset.enh = "1";
    const wrap = document.createElement("div");
    wrap.className = "dd";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "select dd-btn";
    btn.setAttribute("aria-haspopup", "listbox");
    btn.setAttribute("aria-expanded", "false");
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(btn);
    wrap.appendChild(sel);
    sel.classList.add("dd-native");
    sel.tabIndex = -1;
    const cur = () => sel.options[sel.selectedIndex] || sel.options[0];
    const refresh = () => {
      const o = cur();
      btn.innerHTML = `${o && o.dataset.icon && !o.value.startsWith("__") ? ic(o.dataset.icon) : ""}<span>${esc(o ? o.textContent : "")}</span>`;
    };
    Object.defineProperty(sel, "value", {
      configurable: true,
      get() {
        return SEL_VALUE.get.call(sel);
      },
      set(v) {
        SEL_VALUE.set.call(sel, v);
        refresh();
      }
    });
    new MutationObserver(refresh).observe(sel, { childList: true, subtree: true });
    refresh();
    const choose = v => {
      closeDropdown();
      if (v === sel.value) return;
      SEL_VALUE.set.call(sel, v);
      refresh();
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const open = () => {
      if (ddOpen && ddOpen.btn === btn) return closeDropdown();
      closeDropdown();
      const menu = document.createElement("div");
      menu.className = "dd-menu";
      menu.setAttribute("role", "listbox");
      menu.innerHTML = [...sel.options]
        .map((o, k) => {
          const act = o.value.startsWith("__"),
            on = !act && k === sel.selectedIndex;
          return `<button type="button" role="option" class="dd-opt ${on ? "on" : ""} ${act ? "action" : ""}" data-v="${esc(o.value)}" aria-selected="${on}">${o.dataset.icon ? ic(o.dataset.icon) : ""}<span>${esc(o.textContent)}</span>${on ? ic("check", "ck") : ""}</button>`;
        })
        .join("");
      document.body.appendChild(menu);
      const r = btn.getBoundingClientRect(),
        gap = 6,
        vh = window.innerHeight,
        vw = window.innerWidth;
      const below = vh - r.bottom - 12,
        above = r.top - 12,
        up = below < 220 && above > below;
      const w = Math.min(Math.max(r.width, 200), vw - 24);
      menu.style.width = w + "px";
      menu.style.left = Math.min(Math.max(12, r.left), vw - w - 12) + "px";
      menu.style.maxHeight = Math.min(320, (up ? above : below) - gap) + "px";
      if (up) {
        menu.classList.add("up");
        menu.style.bottom = vh - r.top + gap + "px";
      } else menu.style.top = r.bottom + gap + "px";
      menu.addEventListener("click", e => {
        const b = e.target.closest("[data-v]");
        if (b) choose(b.dataset.v);
      });
      ddOpen = { menu, btn, sel, choose };
      btn.classList.add("open");
      btn.setAttribute("aria-expanded", "true");
      requestAnimationFrame(() => menu.classList.add("show"));
      const on = $(".dd-opt.on", menu);
      if (on && on.offsetTop + on.offsetHeight > menu.clientHeight) menu.scrollTop = on.offsetTop - 6;
    };
    btn.addEventListener("click", e => {
      e.preventDefault();
      e.stopPropagation();
      open();
    });
    btn.addEventListener("keydown", e => {
      if (!ddOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        e.preventDefault();
        open();
      }
    });
  }

  function enhanceSelects(root) {
    $$("select.select", root || document).forEach(enhanceSelect);
  }

  new MutationObserver(() => enhanceSelects(document)).observe(document.body, { childList: true, subtree: true });

  document.addEventListener(
    "pointerdown",
    e => {
      if (ddOpen && !e.target.closest(".dd-menu") && e.target.closest(".dd-btn") !== ddOpen.btn) closeDropdown();
    },
    true
  );

  window.addEventListener(
    "scroll",
    e => {
      if (ddOpen && !(e.target.closest && e.target.closest(".dd-menu"))) closeDropdown();
    },
    true
  );

  window.addEventListener("resize", closeDropdown);

  document.addEventListener(
    "keydown",
    e => {
      if (!ddOpen) return;
      const opts = $$(".dd-opt", ddOpen.menu);
      let k = opts.findIndex(o => o.classList.contains("hl"));
      if (k < 0) k = opts.findIndex(o => o.classList.contains("on"));
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        const b = ddOpen.btn;
        closeDropdown();
        b.focus();
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        k = Math.max(0, Math.min(opts.length - 1, k + (e.key === "ArrowDown" ? 1 : -1)));
        opts.forEach((o, i) => o.classList.toggle("hl", i === k));
        {
          const o = opts[k],
            m = ddOpen.menu;
          if (o.offsetTop < m.scrollTop) m.scrollTop = o.offsetTop;
          else if (o.offsetTop + o.offsetHeight > m.scrollTop + m.clientHeight)
            m.scrollTop = o.offsetTop + o.offsetHeight - m.clientHeight;
        }
      }
      if ((e.key === "Enter" || e.key === " ") && k >= 0) {
        e.preventDefault();
        ddOpen.choose(opts[k].dataset.v);
      }
      if (e.key === "Tab") closeDropdown();
    },
    true
  );

  function openSheet(html, onMount) {
    const w = document.createElement("div");
    w.className = "sheet-wrap";
    w.innerHTML = `<div class="sheet-bg" data-close></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
    $("#sheets").appendChild(w);
    syncLock();
    requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add("open")));
    w.addEventListener("click", e => {
      if (e.target.closest("[data-close]")) {
        e.preventDefault();
        closeSheet(w);
      }
    });
    enableDrag(w);
    if (onMount) onMount(w);
    syncBackGuard();
    return w;
  }

  function closeSheet(w) {
    w = w || $$("#sheets .sheet-wrap").pop();
    if (!w || w.closing) return;
    w.closing = true;
    w.classList.remove("open");
    closeDropdown();
    syncLock();
    if (w.onClose) w.onClose();
    setTimeout(() => {
      w.remove();
      syncLock();
    }, 380);
  }

  function syncLock() {
    const open = $$("#sheets .sheet-wrap").some(x => !x.closing);
    document.documentElement.classList.toggle("locked", open);
    document.body.classList.remove("locked");
  }

  function closeAllSheets() {
    $$("#sheets .sheet-wrap").forEach(w => closeSheet(w));
  }

  function enableDrag(w) {
    const sh = $(".sheet", w);
    let y0 = null,
      dy = 0;
    sh.addEventListener(
      "touchstart",
      e => {
        if (sh.scrollTop > 0 || e.target.closest("input,textarea,select,.icon-grid,.chips,.car")) {
          y0 = null;
          return;
        }
        y0 = e.touches[0].clientY;
        dy = 0;
      },
      { passive: true }
    );
    sh.addEventListener(
      "touchmove",
      e => {
        if (y0 === null) return;
        dy = Math.max(0, e.touches[0].clientY - y0);
        if (dy > 4) {
          sh.classList.add("dragging");
          sh.style.transform = `translateY(${dy}px)`;
        }
      },
      { passive: true }
    );
    sh.addEventListener("touchend", () => {
      if (y0 === null) return;
      sh.classList.remove("dragging");
      sh.style.transform = "";
      if (dy > 110) closeSheet(w);
      y0 = null;
    });
  }

  function confirmBox({ title, text, ok = "Confirmar", danger = false }) {
    return new Promise(res => {
      let done = false;
      const w = openSheet(
        `<div class="sheet-h"><h3>${esc(title)}</h3></div><p class="sheet-text">${text}</p>
      <div class="sheet-actions"><button class="btn soft" data-no>Cancelar</button><button class="btn ${danger ? "danger" : "primary"}" data-yes>${esc(ok)}</button></div>`,
        w => {
          $("[data-no]", w).onclick = () => {
            done = true;
            res(false);
            closeSheet(w);
          };
          $("[data-yes]", w).onclick = () => {
            done = true;
            res(true);
            closeSheet(w);
          };
        }
      );
      w.onClose = () => {
        if (!done) res(false);
      };
    });
  }

  function openLightbox(src, list, start = 0) {
    if (!src) return;
    const many = Array.isArray(list) && list.length > 1;
    const lb = document.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-label", many ? "Fotos" : "Foto");
    lb.innerHTML = `${many ? carHtml(list).replace('class="car"', 'class="car man"') : `<img src="${esc(src)}" alt="">`}<button class="iconbtn" aria-label="Fechar" title="Fechar">${ic("x")}</button>`;
    const car = many ? wireCar(lb, start) : null;
    const close = () => {
      lb.classList.remove("show");
      document.removeEventListener("keydown", onKey, true);
      setTimeout(() => lb.remove(), 260);
    };
    const onKey = e => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        close();
      } else if (car && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        e.preventDefault();
        e.stopImmediatePropagation();
        car.go(car.cur() + (e.key === "ArrowRight" ? 1 : -1));
      }
    };
    lb._close = close;
    lb.addEventListener("click", close);
    document.addEventListener("keydown", onKey, true);
    document.body.appendChild(lb);
    requestAnimationFrame(() => lb.classList.add("show"));
    syncBackGuard();
  }

  function busy(btn, on) {
    if (!btn) return;
    if (on) {
      btn.dataset.html = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<span class="spin"></span>`;
      btn.closest("form")?.classList.add("busy");
    } else {
      btn.disabled = false;
      if (btn.dataset.html) btn.innerHTML = btn.dataset.html;
      btn.closest("form")?.classList.remove("busy");
    }
  }

  function segHtml(name, opts, val) {
    return `<div class="seg" data-seg="${name}"><span class="pill"></span>${opts.map(([v, l]) => `<button type="button" data-v="${v}" class="${v === val ? "on" : ""}">${l}</button>`).join("")}</div>`;
  }

  function wireSeg(root) {
    $$(".seg", root).forEach(seg => {
      const place = anim => {
        const on = $("button.on", seg),
          pill = $(".pill", seg);
        if (!on || !pill) return;
        if (!anim) pill.style.transition = "none";
        pill.style.left = on.offsetLeft + "px";
        pill.style.width = on.offsetWidth + "px";
        if (!anim) requestAnimationFrame(() => (pill.style.transition = ""));
      };
      requestAnimationFrame(() => place(false));
      if (seg.dataset.seg)
        seg.addEventListener("click", e => {
          const b = e.target.closest("button[data-v]");
          if (!b) return;
          $$("button", seg).forEach(x => x.classList.toggle("on", x === b));
          seg.dataset.value = b.dataset.v;
          place(true);
          seg.dispatchEvent(new Event("change"));
        });
      seg.dataset.value = $("button.on", seg)?.dataset.v || "";
    });
  }

  function moneyMask(input) {
    const fmt = cents => (cents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    input.addEventListener("input", () => {
      const d = input.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 11);
      input.value = d ? fmt(+d) : "";
      input.dispatchEvent(new Event("money"));
    });
  }

  const parseMoney = s => {
    const d = String(s || "").replace(/\D/g, "");
    return d ? +d / 100 : 0;
  };

  function itemForm(item, preset = {}) {
    if (!canEdit()) return;
    const isNew = !item;
    const cp = preset.copy;
    const it = item
      ? { ...item }
      : (cp
          ? {
              name: cp.name,
              room_id: cp.room_id,
              store_id: cp.store_id,
              quantity: cp.quantity,
              unit_price: cp.unit_price,
              purchased_on: todayStr(),
              notes: cp.notes || "",
              photo_path: null,
              planned: !!cp.planned,
              link: cp.link || "",
              links: itemLinks(cp)
            }
          : null) || {
          name: "",
          room_id:
            preset.room ||
            (curPage()?.kind === "room" && curPage().id !== "none"
              ? curPage().id
              : !curPage() && S.tab === "compras" && S.filter.room !== "all" && S.filter.room !== "none"
                ? S.filter.room
                : null),
          store_id: preset.store || (curPage()?.kind === "store" && curPage().id !== "none" ? curPage().id : null),
          quantity: 1,
          unit_price: 0,
          purchased_on: curPage()?.kind === "day" ? curPage().id : todayStr(),
          notes: "",
          photo_path: null,
          planned: !!preset.planned,
          link: ""
        };
    const wasPlanned = !!(item && item.planned);
    if (preset.buy) {
      it.planned = false;
      it.purchased_on = todayStr();
    }
    let planned = !!it.planned;
    let fav = !!it.favorite && !preset.buy;
    const favT = () => (fav ? "Tirar dos favoritos" : "Adicionar aos favoritos");
    let phs = (cp ? [] : itemPhotos(it)).map(path => ({ path })),
      cur = 0;
    const dropped = [];
    const multi = S.hasMulti,
      maxPh = multi ? MAX_PHOTOS : 1;
    const srcOf = x => (x.file ? x.url || (x.url = URL.createObjectURL(x.file)) : S.photos[x.path] || "");
    const dropPhoto = x => {
      if (x.path) dropped.push(x.path);
      if (x.url) URL.revokeObjectURL(x.url);
    };
    const photoHtml = () => {
      const has = phs.length > 0;
      return `<div class="frow ph-row ${has ? "has" : ""}" id="ph"><span class="fi">${ic("image")}</span>
      <span class="fm">${has ? `<span class="ph-strip">${phs.map((x, k) => `<button type="button" class="ph-th ${k === cur ? "on" : ""}" data-pk="${k}" aria-label="Foto ${k + 1}"><img src="${esc(srcOf(x))}" alt=""></button>`).join("")}</span>` : `<small>${multi ? "Fotos" : "Foto"}</small><span class="ph-ph">Opcional</span>`}</span>
      <span class="pbtns">${has ? `<button type="button" data-crop aria-label="Recortar foto" title="Recortar foto">${ic("crop")}</button><button type="button" data-rmph aria-label="Remover foto" title="Remover foto">${ic("trash")}</button>` : ""}<label aria-label="Tirar foto" title="Tirar foto">${ic("camera")}<input type="file" accept="image/*" capture="environment" hidden data-file></label><label aria-label="Escolher da galeria" title="Escolher da galeria">${ic("image")}<input type="file" accept="image/*" ${multi ? "multiple" : ""} hidden data-file></label></span></div>`;
    };
    let links = itemLinks(it).slice();
    const linkLi = (l, k) =>
      `<li>${ic("link")}<a href="${esc(l)}" target="_blank" rel="noopener"><b>${esc(linkHost(l))}</b><span>${esc(linkPath(l))}</span></a><button type="button" data-rmlink="${k}" aria-label="Remover link" title="Remover link">${ic("x")}</button></li>`;
    const storeOpts = () =>
      `<option value="" data-icon="box">Sem loja</option>` +
      S.stores
        .map(
          s =>
            `<option value="${s.id}" data-icon="${s.kind === "online" ? "globe" : "store"}" ${s.id === it.store_id ? "selected" : ""}>${esc(s.name)}</option>`
        )
        .join("") +
      `<option value="__new" data-icon="plus">Nova loja</option>`;
    const priceStr = it.unit_price
      ? (+it.unit_price).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : "";
    const title = () =>
      preset.buy
        ? "Marcar como comprado"
        : isNew
          ? planned
            ? "Adicionar à lista"
            : "Nova compra"
          : planned
            ? "Editar item da lista"
            : "Editar compra";
    const saveTxt = () => "Salvar";
    openSheet(
      `<form id="itf" novalidate class="${planned ? "is-wish" : ""}">
    <div class="sheet-h"><h3 id="it-t">${title()}</h3>${S.hasFav && !preset.buy ? `<button type="button" class="iconbtn fav-ic ${fav ? "on" : ""}" id="it-fav" aria-pressed="${fav}" aria-label="${favT()}" title="${favT()}" ${planned ? "" : "hidden"}>${ic("star")}</button>` : ""}<button type="button" class="iconbtn" data-close aria-label="Fechar" title="Fechar">${ic("x")}</button></div>
    <div class="f-money"><span>R$</span><input name="price" inputmode="numeric" placeholder="0,00" value="${priceStr}" aria-labelledby="price-l"></div>
    <div class="f-hint"><span id="price-l">Cada unidade</span> · <span id="tot-l">${planned ? "total estimado" : "total"}</span> <b id="tot">${money(itemTotal(it))}</b></div>
    ${preset.buy ? "" : `<div class="seg nopill f-mode" role="group" aria-label="Tipo"><button type="button" data-pm="0" class="${planned ? "" : "on"}" aria-pressed="${!planned}">${ic("bag")} Comprei</button><button type="button" data-pm="1" class="${planned ? "on" : ""}" aria-pressed="${planned}">${ic("bookmark")} Quero comprar</button><input type="checkbox" name="planned" ${planned ? "checked" : ""} hidden></div>`}
    <div class="frows">
      <label class="frow"><span class="fi">${ic("tag")}</span><span class="fm"><small>Nome do produto</small><input class="input" name="name" value="${esc(it.name)}" placeholder="Ex.: Jogo de panelas" maxlength="120" autocomplete="off"></span></label>
      <label class="frow"><span class="fi">${ic("home")}</span><span class="fm"><small>Cômodo</small><select class="select" name="room"><option value="" data-icon="box">Sem cômodo</option>${S.rooms.map(r => `<option value="${r.id}" data-icon="${esc(r.icon)}" ${r.id === it.room_id ? "selected" : ""}>${esc(r.name)}</option>`).join("")}</select></span></label>
      <label class="frow"><span class="fi">${ic("store")}</span><span class="fm"><small>Loja</small><select class="select" name="store">${storeOpts()}</select></span></label>
      <div class="frow fq"><span class="fi">${ic("box")}</span><span class="fm">Quantidade</span><div class="stepper"><button type="button" data-q="-1" aria-label="Diminuir quantidade">${ic("minus")}</button><input name="qty" inputmode="numeric" value="${+it.quantity || 1}" aria-label="Quantidade"><button type="button" data-q="1" aria-label="Aumentar quantidade">${ic("plus")}</button></div></div>
      <div id="phw">${photoHtml()}</div>
      <label class="frow"><span class="fi">${ic("edit")}</span><span class="fm"><small>Observações</small><textarea class="input" name="notes" rows="1" maxlength="500" placeholder="Opcional">${esc(it.notes || "")}</textarea></span></label>
    </div>
    <div class="wish-only"><div class="wish-in"><label class="field mt"><span>${multi ? "Links do produto (opcional)" : "Link do produto (opcional)"}</span><div class="link-in ${multi ? "multi" : ""}">${ic("link")}<input class="input" name="link" type="url" inputmode="url" autocapitalize="off" spellcheck="false" placeholder="Cole aqui o link do produto" value="${multi ? "" : esc(links[0] || "")}" autocomplete="off">${multi ? `<button type="button" class="link-add" data-addlink aria-label="Adicionar link" title="Adicionar link">${ic("plus")}</button>` : ""}</div></label>${multi ? `<ul class="link-list" id="links">${links.map(linkLi).join("")}</ul>` : ""}</div></div>
    <div class="sheet-actions">${!isNew && !preset.buy ? `<button type="button" class="btn danger icon" data-del aria-label="Excluir" title="Excluir">${ic("trash")}</button>` : ""}<button class="btn primary" type="submit" id="its">${saveTxt()}</button></div>
  </form>`,
      w => {
        const f = $("#itf", w);
        const qty = () => Math.max(1, parseInt(f.qty.value.replace(/\D/g, ""), 10) || 1);
        const upd = () => {
          $("#tot", w).textContent = money(qty() * parseMoney(f.price.value));
        };
        const applyMode = () => {
          f.classList.toggle("is-wish", planned);
          $("#it-t", w).textContent = title();
          $("#its", w).textContent = saveTxt();
          $("#price-l", w).textContent = "Cada unidade";
          $("#tot-l", w).textContent = planned ? "total estimado" : "total";
          $$("[data-pm]", w).forEach(b => {
            const on = (b.dataset.pm === "1") === planned;
            b.classList.toggle("on", on);
            b.setAttribute("aria-pressed", on);
          });
          const fb = $("#it-fav", w);
          if (fb) fb.hidden = !planned;
        };
        const fb = $("#it-fav", w);
        if (fb)
          fb.onclick = () => {
            fav = !fav;
            fb.classList.toggle("on", fav);
            fb.setAttribute("aria-pressed", fav);
            fb.setAttribute("aria-label", favT());
            fb.title = favT();
          };
        const sw = f.planned;
        if (sw)
          sw.addEventListener("change", () => {
            planned = sw.checked;
            applyMode();
          });
        $$("[data-pm]", w).forEach(
          b =>
            (b.onclick = () => {
              if (!sw) return;
              const v = b.dataset.pm === "1";
              if (sw.checked === v) return;
              sw.checked = v;
              sw.dispatchEvent(new Event("change"));
            })
        );
        const grow = () => {
          f.notes.style.height = "auto";
          f.notes.style.height = f.notes.scrollHeight + "px";
        };
        f.notes.addEventListener("input", grow);
        requestAnimationFrame(grow);
        moneyMask(f.price);
        f.price.addEventListener("money", upd);
        f.qty.addEventListener("input", () => {
          f.qty.value = f.qty.value.replace(/\D/g, "").slice(0, 4);
          upd();
        });
        f.qty.addEventListener("blur", () => {
          f.qty.value = qty();
          upd();
        });
        $$("[data-q]", w).forEach(
          b =>
            (b.onclick = () => {
              f.qty.value = Math.max(1, qty() + +b.dataset.q);
              upd();
            })
        );
        f.store.addEventListener("change", () => {
          if (f.store.value !== "__new") return;
          f.store.value = it.store_id || "";
          storeForm(null, s => {
            it.store_id = s.id;
            f.store.innerHTML = storeOpts();
            f.store.value = s.id;
          });
        });
        const wirePhoto = () => {
          const show = () => {
            $("#phw", w).innerHTML = photoHtml();
            wirePhoto();
          };
          wireCar($("#ph", w), cur, k => {
            cur = k;
          });
          $$("[data-pk]", w).forEach(
            t =>
              (t.onclick = () => {
                cur = +t.dataset.pk;
                $$("[data-pk]", w).forEach(x => x.classList.toggle("on", x === t));
              })
          );
          $$("[data-file]", w).forEach(
            inp =>
              (inp.onchange = async () => {
                const files = [...(inp.files || [])];
                inp.value = "";
                if (!files.length) return;
                const imgs = files.filter(file => /^image\//.test(file.type) || /\.(heic|heif)$/i.test(file.name));
                if (!imgs.length) return toast("Escolha um arquivo de imagem", true);
                if (maxPh > 1 && phs.length >= maxPh) return toast(`Cada item aceita até ${maxPh} fotos`, true);
                let add = [];
                if (imgs.length === 1) {
                  const out = await cropImage(imgs[0]);
                  if (!out) return;
                  add = [{ file: out, orig: imgs[0] }];
                } else add = imgs.map(file => ({ file, orig: file }));
                if (maxPh === 1) {
                  phs.forEach(dropPhoto);
                  phs = add.slice(0, 1);
                  cur = 0;
                } else {
                  const room = maxPh - phs.length;
                  if (add.length > room) toast(`Cada item aceita até ${maxPh} fotos. Entraram ${room}.`, true);
                  cur = phs.length;
                  phs = phs.concat(add.slice(0, room));
                }
                show();
              })
          );
          const cb = $("[data-crop]", w);
          if (cb)
            cb.onclick = async () => {
              const x = phs[cur];
              if (!x) return;
              if (!x.orig && x.path) {
                const local = await phGet(x.path).catch(() => null);
                if (local) {
                  x.orig = new File([local], "foto.jpg", { type: local.type || "image/jpeg" });
                  x.origStored = true;
                }
              }
              if (!x.orig && x.path) {
                if (offlineBlock()) return;
                busy(cb, true);
                try {
                  const { data, error } = await sb.storage.from(BUCKET).download(x.path);
                  if (error || !data) throw error || new Error("download");
                  x.orig = new File([data], "foto.jpg", { type: data.type || "image/jpeg" });
                  x.origStored = true;
                } catch (e) {
                  console.warn(e);
                  busy(cb, false);
                  return toast("Não foi possível abrir a foto", true);
                }
                busy(cb, false);
              }
              const src = x.orig || x.file;
              if (!src) return;
              const out = await cropImage(src);
              if (!out) return;
              if (x.url) {
                URL.revokeObjectURL(x.url);
                x.url = null;
              }
              if (out === x.orig && x.origStored) delete x.file;
              else x.file = out;
              show();
            };
          const rm = $("[data-rmph]", w);
          if (rm)
            rm.onclick = () => {
              const x = phs[cur];
              if (!x) return;
              dropPhoto(x);
              phs.splice(cur, 1);
              cur = Math.max(0, Math.min(cur, phs.length - 1));
              show();
            };
        };
        wirePhoto();
        if (multi) {
          const ul = $("#links", w);
          const paintLinks = () => {
            ul.innerHTML = links.map(linkLi).join("");
          };
          const addLinks = text => {
            const parts = String(text || "")
              .split(/[\s,]+/)
              .filter(Boolean);
            if (!parts.length) return true;
            const ok = parts.map(normLink);
            if (ok.some(l => !l)) {
              toast("Confira o link", true);
              return false;
            }
            const fresh = ok.filter((l, k) => !links.includes(l) && ok.indexOf(l) === k);
            if (!fresh.length) {
              toast("Este link já está na lista", true);
              return false;
            }
            links = links.concat(fresh);
            paintLinks();
            return true;
          };
          const addTyped = () => {
            if (addLinks(f.link.value)) f.link.value = "";
          };
          $("[data-addlink]", w).onclick = e => {
            e.preventDefault();
            addTyped();
            f.link.focus();
          };
          f.link.addEventListener("keydown", e => {
            if (e.key === "Enter") {
              e.preventDefault();
              addTyped();
            }
          });
          f.link.addEventListener("paste", e => {
            const t = (e.clipboardData || window.clipboardData)?.getData("text");
            if (!t || f.link.value.trim()) return;
            e.preventDefault();
            if (!addLinks(t)) f.link.value = t.trim();
          });
          ul.addEventListener("click", e => {
            const b = e.target.closest("[data-rmlink]");
            if (!b) return;
            links.splice(+b.dataset.rmlink, 1);
            paintLinks();
          });
        }
        const del = $("[data-del]", w);
        if (del) del.onclick = () => deleteItem(it, w);
        f.addEventListener("submit", async e => {
          e.preventDefault();
          const name = fmtName(f.name.value);
          if (!name) {
            f.name.focus();
            return toast("Informe o nome do produto", true);
          }
          const typed = f.link.value
            .trim()
            .split(/[\s,]+/)
            .filter(Boolean)
            .map(normLink);
          if (planned && typed.some(l => !l)) return toast("Confira o link", true);
          const allLinks = multi
            ? [...new Set(links.concat(typed.filter(Boolean)))]
            : typed.filter(Boolean).slice(0, 1);
          if ((planned || wasPlanned) && !S.hasPlanned)
            return toast("A lista Quero comprar ainda não está ativa no banco de dados", true);
          const btn = $("#its", w);
          busy(btn, true);
          const uploaded = [];
          try {
            const row = {
              name,
              room_id: f.room.value || null,
              store_id: f.store.value && f.store.value !== "__new" ? f.store.value : null,
              quantity: qty(),
              unit_price: parseMoney(f.price.value),
              purchased_on: it.purchased_on || todayStr(),
              notes: f.notes.value.trim() || null
            };
            if (S.hasPlanned) {
              row.planned = planned;
              row.link = allLinks[0] || null;
            }
            if (multi) row.links = allLinks.length ? allLinks : null;
            if (S.hasFav) row.favorite = planned && fav;
            const ops = [],
              paths = [],
              replaced = [];
            for (const x of phs) {
              if (x.file) {
                const np = await savePhoto(x.file, ops);
                uploaded.push(np);
                paths.push(np);
                if (x.path) replaced.push(x.path);
              } else if (x.path) paths.push(x.path);
            }
            row.photo_path = paths[0] || null;
            if (multi) row.photo_paths = paths.length ? paths : null;
            ops.push({ k: isNew ? "ins" : "upd", t: "items", pid: S.project.id, id: isNew ? uid() : it.id, row });
            const gone = [...dropped, ...replaced].filter(p => !paths.includes(p));
            if (gone.length) ops.push({ k: "rm", pid: S.project.id, paths: gone });
            const how = await dbWrite(ops);
            closeAllSheets();
            toast(
              wasPlanned && !planned
                ? "Marcado como comprado"
                : planned
                  ? isNew
                    ? "Item adicionado à lista"
                    : "Item atualizado"
                  : isNew
                    ? "Compra registrada"
                    : "Compra atualizada"
            );
            if (how === "online") await loadProjectData();
            S.nav = "";
            render();
          } catch (err) {
            console.warn(err);
            removePhotos(uploaded);
            uploaded.forEach(phDel);
            toast(friendlyError(err), true);
            busy(btn, false);
          }
        });
      }
    );
  }

  async function deleteItem(it, formSheet) {
    const wish = !!it.planned;
    if (
      !(await confirmBox({
        title: wish ? "Excluir item da lista?" : "Excluir compra?",
        text: `Esta ação exclui <b>${esc(it.name)}</b> ${wish ? "da lista Quero comprar" : "do enxoval"}.`,
        ok: "Excluir",
        danger: true
      }))
    )
      return;
    const ops = [{ k: "del", t: "items", pid: S.project.id, id: it.id }],
      phs = itemPhotos(it).filter(Boolean);
    if (phs.length) ops.push({ k: "rm", pid: S.project.id, paths: phs });
    let how;
    try {
      how = await dbWrite(ops);
    } catch (error) {
      return toast(friendlyError(error), true);
    }
    closeAllSheets();
    toast(wish ? "Item excluído" : "Compra excluída");
    if (how === "online") await loadProjectData();
    S.nav = "";
    render();
  }

  function itemDetail(id) {
    const it = allItems().find(i => i.id === id);
    if (!it) return;
    const wish = !!it.planned;
    const r = roomById(it.room_id),
      s = storeById(it.store_id);
    const phs = itemPhotos(it)
        .map(p => S.photos[p])
        .filter(Boolean),
      links = itemLinks(it);
    let phCur = 0;
    const linkBtn =
      links.length === 1
        ? `<a class="btn soft" href="${esc(links[0])}" target="_blank" rel="noopener">${ic("external")} Abrir link</a>`
        : "";
    const delBtn = `<button class="btn danger icon" data-del aria-label="Excluir" title="Excluir">${ic("trash")}</button>`;
    const actions = !canEdit()
      ? wish && linkBtn
        ? `<div class="sheet-actions">${linkBtn}</div>`
        : ""
      : wish
        ? `<div class="sheet-actions"><button class="btn primary" data-buy>${ic("check")} Marcar como comprado</button></div><div class="sheet-actions">${delBtn}${linkBtn}<button class="btn soft" data-edit>${ic("edit")} Editar</button></div>`
        : `<div class="sheet-actions">${delBtn}<button class="btn soft" data-dup>${ic("copy")} Duplicar</button><button class="btn primary" data-edit>${ic("edit")} Editar</button></div>`;
    const favT = () => (it.favorite ? "Tirar dos favoritos" : "Adicionar aos favoritos");
    const favTop =
      wish && S.hasFav && (canEdit() || it.favorite)
        ? canEdit()
          ? `<button class="iconbtn fav-ic ${it.favorite ? "on" : ""}" data-fav aria-pressed="${!!it.favorite}" aria-label="${favT()}" title="${favT()}">${ic("star")}</button>`
          : `<span class="iconbtn fav-ic on" title="Favorito" aria-label="Favorito">${ic("star")}</span>`
        : "";
    openSheet(
      `<div class="sheet-h"><h3>${esc(it.name)}</h3>${favTop}<button class="iconbtn" data-close aria-label="Fechar" title="Fechar">${ic("x")}</button></div>
    ${wish ? `<div class="wish-tag">${ic("bookmark")} Quero comprar · não entra no total</div>` : ""}
    ${
      phs.length > 1
        ? `<div class="detail-photo multi" data-zoom role="button" aria-label="Ver foto em tela cheia">${carHtml(phs)}<span class="zoom">${ic("expand")}</span></div>`
        : phs.length
          ? `<div class="detail-photo" data-zoom role="button" aria-label="Ver foto em tela cheia"><img src="${esc(phs[0])}" alt=""><span class="zoom">${ic("expand")}</span></div>`
          : ""
    }
    <div class="dt-hero"><div class="v">${money(itemTotal(it))}</div><small>${wish ? "Total estimado · " : ""}${(+it.quantity).toLocaleString("pt-BR")} × ${money(it.unit_price)}</small></div>
    <div class="card kv flat">
      ${kvGo("room", r ? r.id : "none", "Cômodo", r ? r.name : "Sem cômodo")}
      ${kvGo("store", s ? s.id : "none", "Loja", s ? s.name : "Sem loja")}
      ${
        wish
          ? links.length > 1
            ? `<div class="block links-b"><span>Links</span>${links.map(l => `<a class="kv-link" href="${esc(l)}" target="_blank" rel="noopener">${ic("external")}<span>${esc(linkHost(l) + linkPath(l))}</span></a>`).join("")}</div>`
            : links.length
              ? `<div><span>Link</span><b><a class="kv-link" href="${esc(links[0])}" target="_blank" rel="noopener">${esc(linkHost(links[0]))} ${ic("external")}</a></b></div>`
              : ""
          : ""
      }
      ${it.created_by_email ? `<div><span>Adicionado por</span><b>${esc(personName(it.created_by_email))}</b></div>` : ""}
      ${fmtWhen(it.updated_at || it.created_at) ? `<div><span>Última alteração</span><b>${fmtWhen(it.updated_at || it.created_at)}</b></div>` : ""}
      ${it.notes ? `<div class="block"><span>Observações</span><p>${esc(it.notes)}</p></div>` : ""}
    </div>
    ${actions}`,
      w => {
        const e = $("[data-edit]", w);
        if (e)
          e.onclick = () => {
            closeSheet(w);
            setTimeout(() => itemForm(it), 150);
          };
        const du = $("[data-dup]", w);
        if (du)
          du.onclick = () => {
            closeSheet(w);
            setTimeout(() => itemForm(null, { copy: it }), 150);
          };
        const fb = $("[data-fav]", w);
        if (fb)
          fb.onclick = async () => {
            if (await toggleFav(it)) {
              fb.classList.toggle("on", !!it.favorite);
              fb.setAttribute("aria-pressed", !!it.favorite);
              fb.setAttribute("aria-label", favT());
              fb.title = favT();
            }
          };
        const by = $("[data-buy]", w);
        if (by)
          by.onclick = () => {
            closeSheet(w);
            setTimeout(() => itemForm(it, { buy: true }), 150);
          };
        const z = $("[data-zoom]", w);
        if (z) {
          wireCar(z, 0, k => {
            phCur = k;
          });
          z.onclick = () => openLightbox(phs[phCur], phs, phCur);
        }
        const d = $("[data-del]", w);
        if (d) d.onclick = () => deleteItem(it);
        $$("[data-go]", w).forEach(g => {
          const go = () => {
            closeAllSheets();
            setTimeout(() => openPage(g.dataset.go, g.dataset.id), 150);
          };
          g.onclick = go;
          g.onkeydown = ev => {
            if (ev.key === "Enter" || ev.key === " ") {
              ev.preventDefault();
              go();
            }
          };
        });
      }
    );
  }

  function kvGo(kind, id, label, value) {
    const cur = curPage(),
      same = cur && cur.kind === kind && cur.id === id;
    if (same) return `<div><span>${label}</span><b>${esc(value)}</b></div>`;
    return `<div class="go" data-go="${kind}" data-id="${esc(id)}" role="button" tabindex="0" aria-label="Ver compras de ${esc(value)}"><span>${label}</span><b>${esc(value)}${ic("right")}</b></div>`;
  }

  function roomForm(room) {
    if (!canEdit()) return;
    const isNew = !room;
    let icon = room ? room.icon : "box";
    openSheet(
      `<form id="rf" novalidate><div class="sheet-h"><h3>${isNew ? "Novo cômodo" : "Editar cômodo"}</h3><button type="button" class="iconbtn" data-close aria-label="Fechar" title="Fechar">${ic("x")}</button></div>
    <label class="field"><span>Nome do cômodo</span><input class="input" name="name" value="${esc(room ? room.name : "")}" placeholder="Ex.: ${esc(ROOM_EX[icon] || "Lavanderia")}" maxlength="40" autocomplete="off"></label>
    <div class="field"><span>Ícone</span><div class="icon-grid">${ROOM_ICONS.map(n => `<button type="button" data-ic="${n}" class="${n === icon ? "on" : ""}" aria-label="${esc(ROOM_EX[n] || n)}" title="${esc(ROOM_EX[n] || n)}">${ic(n)}</button>`).join("")}</div></div>
    <div class="sheet-actions">${!isNew ? `<button type="button" class="btn danger icon" data-del aria-label="Excluir" title="Excluir">${ic("trash")}</button>` : ""}<button class="btn primary" type="submit" id="rs">Salvar</button></div></form>`,
      w => {
        const f = $("#rf", w);
        $$("[data-ic]", w).forEach(
          b =>
            (b.onclick = () => {
              icon = b.dataset.ic;
              $$("[data-ic]", w).forEach(x => x.classList.toggle("on", x === b));
              f.name.placeholder = "Ex.: " + (ROOM_EX[icon] || "Lavanderia");
            })
        );
        f.addEventListener("submit", async e => {
          e.preventDefault();
          const name = fmtName(f.name.value);
          if (!name) return toast("Informe o nome do cômodo", true);
          const btn = $("#rs", w);
          busy(btn, true);
          const row = isNew
            ? { name, icon, position: S.rooms.length ? Math.max(...S.rooms.map(r => r.position || 0)) + 1 : 0 }
            : { name, icon };
          let how;
          try {
            how = await dbWrite([
              { k: isNew ? "ins" : "upd", t: "rooms", pid: S.project.id, id: isNew ? uid() : room.id, row }
            ]);
          } catch (error) {
            busy(btn, false);
            return toast(friendlyError(error), true);
          }
          closeSheet(w);
          toast(isNew ? "Cômodo adicionado" : "Cômodo atualizado");
          if (how === "online") await loadProjectData();
          S.nav = "";
          render();
        });
        const d = $("[data-del]", w);
        if (d)
          d.onclick = async () => {
            const n = allItems().filter(i => i.room_id === room.id).length;
            if (
              !(await confirmBox({
                title: "Excluir cômodo?",
                text:
                  `<b>${esc(room.name)}</b> será excluído.` +
                  (n
                    ? ` ${n === 1 ? "O item deste cômodo não será excluído e passa" : `Os ${n} itens deste cômodo não serão excluídos e passam`} para Sem cômodo.`
                    : ""),
                ok: "Excluir",
                danger: true
              }))
            )
              return;
            let how;
            try {
              how = await dbWrite([{ k: "del", t: "rooms", pid: S.project.id, id: room.id }]);
            } catch (error) {
              return toast(friendlyError(error), true);
            }
            closeAllSheets();
            if (S.roomId === room.id) S.roomId = null;
            S.pages = S.pages.filter(x => !(x.kind === "room" && x.id === room.id));
            S.nav = "back";
            toast("Cômodo excluído");
            if (how === "online") await loadProjectData();
            render();
          };
      }
    );
  }

  const LOC_EX = { fisica: "Ex.: Shopping Center, loja 120", online: "Ex.: amazon.com.br" };

  function storeForm(store, onSaved) {
    if (!canEdit()) return;
    const isNew = !store,
      st = store || { name: "", kind: "fisica", location: "", notes: "" };
    openSheet(
      `<form id="sf" novalidate><div class="sheet-h"><h3>${isNew ? "Nova loja" : "Editar loja"}</h3><button type="button" class="iconbtn" data-close aria-label="Fechar" title="Fechar">${ic("x")}</button></div>
    <label class="field"><span>Nome da loja</span><input class="input" name="name" value="${esc(st.name)}" placeholder="Ex.: Amazon, Magazine Luiza" maxlength="60" autocomplete="off"></label>
    <div class="field"><span>Tipo</span>${segHtml(
      "kind",
      [
        ["fisica", "Loja física"],
        ["online", "Online"]
      ],
      st.kind
    )}</div>
    <label class="field"><span id="loc-l">${st.kind === "online" ? "Site" : "Endereço"} (opcional)</span><input class="input" name="location" value="${esc(st.location || "")}" placeholder="${st.kind === "online" ? LOC_EX.online : LOC_EX.fisica}" maxlength="120" autocomplete="off"></label>
    <label class="field"><span>Observações (opcional)</span><textarea class="input" name="notes" rows="2" maxlength="300" placeholder="Ex.: horário, contato, condições de entrega">${esc(st.notes || "")}</textarea></label>
    <div class="sheet-actions">${!isNew ? `<button type="button" class="btn danger icon" data-del aria-label="Excluir" title="Excluir">${ic("trash")}</button>` : ""}<button class="btn primary" type="submit" id="ss">Salvar</button></div></form>`,
      w => {
        wireSeg(w);
        const f = $("#sf", w),
          seg = $("[data-seg=kind]", w);
        seg.addEventListener("change", () => {
          const on = seg.dataset.value === "online";
          $("#loc-l", w).textContent = (on ? "Site" : "Endereço") + " (opcional)";
          f.location.placeholder = on ? LOC_EX.online : LOC_EX.fisica;
        });
        f.addEventListener("submit", async e => {
          e.preventDefault();
          const name = fmtName(f.name.value);
          if (!name) return toast("Informe o nome da loja", true);
          if (isNew && S.stores.some(s => s.name.toLowerCase() === name.toLowerCase()))
            return toast("Já existe uma loja com este nome", true);
          const btn = $("#ss", w);
          busy(btn, true);
          const row = {
            name,
            kind: seg.dataset.value || "fisica",
            location: f.location.value.trim() || null,
            notes: f.notes.value.trim() || null
          };
          const id = isNew ? uid() : store.id;
          let how;
          try {
            how = await dbWrite([{ k: isNew ? "ins" : "upd", t: "stores", pid: S.project.id, id, row }]);
          } catch (error) {
            busy(btn, false);
            return toast(friendlyError(error), true);
          }
          const data = S.stores.find(s => s.id === id) || { ...row, id, project_id: S.project.id };
          closeSheet(w);
          toast(isNew ? "Loja adicionada" : "Loja atualizada");
          if (onSaved) onSaved(data);
          else {
            if (how === "online") await loadProjectData();
            S.nav = "";
            render();
          }
        });
        const d = $("[data-del]", w);
        if (d)
          d.onclick = async () => {
            const n = allItems().filter(i => i.store_id === store.id).length;
            if (
              !(await confirmBox({
                title: "Excluir loja?",
                text:
                  `<b>${esc(store.name)}</b> será excluída.` +
                  (n
                    ? ` ${n === 1 ? "O item desta loja não será excluído e passa" : `Os ${n} itens desta loja não serão excluídos e passam`} para Sem loja.`
                    : ""),
                ok: "Excluir",
                danger: true
              }))
            )
              return;
            let how;
            try {
              how = await dbWrite([{ k: "del", t: "stores", pid: S.project.id, id: store.id }]);
            } catch (error) {
              return toast(friendlyError(error), true);
            }
            closeAllSheets();
            S.pages = S.pages.filter(x => !(x.kind === "store" && x.id === store.id));
            S.nav = "back";
            toast("Loja excluída");
            if (how === "online") await loadProjectData();
            render();
          };
      }
    );
  }

  function newProjectForm() {
    if (offlineBlock()) return;
    const list = DEFAULT_ROOMS.map(([n, i, on]) => [n, i]);
    const picked = new Set(DEFAULT_ROOMS.filter(r => r[2]).map(r => r[0]));
    const rows = () =>
      list
        .map(([n, i]) => {
          const on = picked.has(n);
          return `<button type="button" class="check-row ${on ? "on" : ""}" data-room="${esc(n)}" role="checkbox" aria-checked="${on}"><span class="store-ic">${ic(i)}</span><span class="mid">${esc(n)}</span><span class="ck" aria-hidden="true">${ic("check")}</span></button>`;
        })
        .join("");
    openSheet(
      `<form id="pf" novalidate><div class="sheet-h"><h3>Novo projeto</h3><button type="button" class="iconbtn" data-close aria-label="Fechar" title="Fechar">${ic("x")}</button></div>
    <label class="field"><span>Nome do projeto</span><input class="input" name="name" placeholder="Ex.: Nosso Apê" maxlength="50" autocomplete="off"></label>
    <div class="field"><span>Cômodos do apartamento</span><div class="card group" id="pick">${rows()}</div></div>
    <div class="add-inline"><input class="input" id="newroom" placeholder="Outro cômodo. Ex.: Suíte" aria-label="Outro cômodo" maxlength="40" autocomplete="off"><button type="button" class="btn soft icon" id="addroom" aria-label="Adicionar à lista de cômodos" title="Adicionar">${ic("plus")}</button></div>
    <div class="sheet-actions"><button class="btn primary" type="submit" id="ps">Criar projeto</button></div></form>`,
      w => {
        const f = $("#pf", w);
        $("#pick", w).addEventListener("click", e => {
          const b = e.target.closest("[data-room]");
          if (!b) return;
          const n = b.dataset.room;
          picked.has(n) ? picked.delete(n) : picked.add(n);
          const on = picked.has(n);
          b.classList.toggle("on", on);
          b.setAttribute("aria-checked", on);
        });
        const addR = () => {
          const inp = $("#newroom", w),
            n = fmtName(inp.value);
          if (!n) return;
          if (list.some(r => r[0].toLowerCase() === n.toLowerCase()))
            return toast("Este cômodo já está na lista", true);
          const known = DEFAULT_ROOMS.find(r => n.toLowerCase().startsWith(r[0].toLowerCase()));
          list.push([n, known ? known[1] : "box"]);
          picked.add(n);
          inp.value = "";
          $("#pick", w).innerHTML = rows();
        };
        $("#addroom", w).onclick = addR;
        $("#newroom", w).addEventListener("keydown", e => {
          if (e.key === "Enter") {
            e.preventDefault();
            addR();
          }
        });
        f.addEventListener("submit", async e => {
          e.preventDefault();
          const name = fmtName(f.name.value);
          if (!name) {
            f.name.focus();
            return toast("Informe o nome do projeto", true);
          }
          const btn = $("#ps", w);
          busy(btn, true);
          try {
            const { data: proj, error } = await sb.from("projects").insert({ name }).select().single();
            if (error) throw error;
            const rooms = list
              .filter(r => picked.has(r[0]))
              .map(([n, i], k) => ({ project_id: proj.id, name: n, icon: i, position: k }));
            if (rooms.length) {
              const { error: e2 } = await sb.from("rooms").insert(rooms);
              if (e2) throw e2;
            }
            closeAllSheets();
            S.tab = "casa";
            lsSet("nl.tab", "casa");
            await loadProjects(proj.id);
            toast("Projeto criado");
          } catch (err) {
            console.warn(err);
            toast(friendlyError(err), true);
            busy(btn, false);
          }
        });
      }
    );
  }

  function projectsSheet() {
    openSheet(
      `<div class="sheet-h"><h3>Meus projetos</h3><button class="iconbtn" data-close aria-label="Fechar" title="Fechar">${ic("x")}</button></div>
    <div class="pj-list">${S.projects
      .map(p => {
        const mine = p.owner_id === S.user.id,
          on = S.project && p.id === S.project.id;
        return `<button class="pj-c ${on ? "on" : ""}" data-pid="${p.id}"><span class="pj-i">${ic("home")}</span><span class="mid"><b>${esc(p.name)}</b><small>${mine ? "Criado por você" : "Compartilhado com você"}</small></span>${on ? `<span class="pj-tag">Aberto</span>` : `<span class="chev">${ic("right")}</span>`}</button>`;
      })
      .join(
        ""
      )}<button class="pj-c add" data-new2 data-net><span class="pj-i">${ic("plus")}</span><span class="mid"><b>Novo projeto</b><small>Outra casa ou outro enxoval</small></span></button></div>
    ${S.project ? `<div class="sheet-actions"><button class="btn soft" data-set>${ic("gear")} Configurar ${esc(S.project.name)}</button></div>` : ""}`,
      w => {
        $$("[data-pid]", w).forEach(
          b =>
            (b.onclick = async () => {
              closeSheet(w);
              if (b.dataset.pid !== S.project?.id) {
                S.tab = "casa";
                await openProject(b.dataset.pid);
              }
            })
        );
        $("[data-new2]", w).onclick = () => {
          closeSheet(w);
          setTimeout(newProjectForm, 150);
        };
        const st = $("[data-set]", w);
        if (st)
          st.onclick = () => {
            closeSheet(w);
            setTimeout(projectSettings, 150);
          };
      }
    );
  }

  function projectSettings() {
    const p = S.project;
    if (!p) return;
    openSheet(
      `<form id="psf" novalidate><div class="sheet-h"><h3>Configurar projeto</h3><button type="button" class="iconbtn" data-close aria-label="Fechar" title="Fechar">${ic("x")}</button></div>
    <label class="field"><span>Nome do projeto</span><input class="input" name="name" value="${esc(p.name)}" maxlength="50" ${isOwner() ? "" : "disabled"}></label>
    ${isOwner() ? `<button class="btn primary block" type="submit" id="pss" data-net>Salvar</button>` : `<p class="note">Só o dono do projeto pode alterar o nome.</p>`}
    <div class="section-t"><h3>Cômodos</h3>${canEdit() ? `<button type="button" class="btn soft sm" data-addroom>${ic("plus")} Novo cômodo</button>` : ""}</div>
    <div class="card group">${S.rooms.length ? S.rooms.map(r => `<button type="button" class="proj-row" data-room="${r.id}"><span class="store-ic">${ic(r.icon)}</span><span class="mid">${esc(r.name)}</span>${canEdit() ? `<span class="muted" aria-hidden="true">${ic("edit")}</span>` : ""}</button>`).join("") : `<div class="empty"><p>Nenhum cômodo ainda.</p></div>`}</div>
    <div class="section-t"><h3>Acesso</h3></div>
    <div class="card menu-list">
      <button type="button" data-share data-net>${ic("users")} Pessoas com acesso<span class="end">${S.members.length}</span></button>
      ${isOwner() ? `<button type="button" class="red" data-delp data-net>${ic("trash")} Excluir projeto</button>` : `<button type="button" class="red" data-leave data-net>${ic("logout")} Sair do projeto</button>`}
    </div></form>`,
      w => {
        const f = $("#psf", w);
        f.addEventListener("submit", async e => {
          e.preventDefault();
          if (!isOwner()) return;
          if (offlineBlock()) return;
          const name = fmtName(f.name.value);
          if (!name) return toast("Informe o nome do projeto", true);
          const btn = $("#pss", w);
          busy(btn, true);
          const { error } = await sb.from("projects").update({ name }).eq("id", p.id);
          busy(btn, false);
          if (error) return toast(friendlyError(error), true);
          toast("Projeto atualizado");
          await loadProjectData();
          render();
        });
        const ar = $("[data-addroom]", w);
        if (ar)
          ar.onclick = () => {
            closeSheet(w);
            setTimeout(() => roomForm(null), 150);
          };
        $$("[data-room]", w).forEach(
          b =>
            (b.onclick = () => {
              if (!canEdit()) return;
              const r = roomById(b.dataset.room);
              closeSheet(w);
              setTimeout(() => roomForm(r), 150);
            })
        );
        $("[data-share]", w).onclick = () => {
          closeSheet(w);
          setTimeout(shareSheet, 150);
        };
        const dp = $("[data-delp]", w);
        if (dp)
          dp.onclick = async () => {
            if (offlineBlock()) return;
            if (
              !(await confirmBox({
                title: "Excluir projeto?",
                text: `Tudo de <b>${esc(p.name)}</b> será excluído: cômodos, lojas, compras, lista e fotos. Quem tem acesso também perde o projeto.`,
                ok: "Excluir",
                danger: true
              }))
            )
              return;
            try {
              const { data: files } = await sb.storage.from(BUCKET).list(p.id, { limit: 1000 });
              if (files && files.length) await removePhotos(files.map(x => `${p.id}/${x.name}`));
              const { error } = await sb.from("projects").delete().eq("id", p.id);
              if (error) throw error;
              closeAllSheets();
              lsSet("nl.project", null);
              toast("Projeto excluído");
              await loadProjects();
            } catch (err) {
              toast(friendlyError(err), true);
            }
          };
        const lv = $("[data-leave]", w);
        if (lv)
          lv.onclick = async () => {
            if (offlineBlock()) return;
            if (
              !(await confirmBox({
                title: "Sair do projeto?",
                text: `Você deixa de ver <b>${esc(p.name)}</b>. Para voltar, o dono do projeto precisa compartilhar novamente.`,
                ok: "Sair",
                danger: true
              }))
            )
              return;
            const me = S.members.find(m => String(m.email).toLowerCase() === myEmail());
            const { error } = await sb.from("project_members").delete().eq("id", me?.id);
            if (error) return toast(friendlyError(error), true);
            closeAllSheets();
            lsSet("nl.project", null);
            toast("Você saiu do projeto");
            await loadProjects();
          };
      }
    );
  }

  function shareSheet() {
    const draw = () =>
      S.members
        .map(m => {
          const me = String(m.email).toLowerCase() === myEmail();
          const ctrl =
            isOwner() && m.role !== "owner"
              ? `<select class="select" data-role="${m.id}"><option value="editor" data-icon="edit" ${m.role === "editor" ? "selected" : ""}>Pode editar</option><option value="viewer" data-icon="eye" ${m.role === "viewer" ? "selected" : ""}>Só visualizar</option></select><button type="button" class="iconbtn" data-rm="${m.id}" aria-label="Remover acesso" title="Remover acesso">${ic("x")}</button>`
              : `<span class="badge ${m.role === "owner" ? "owner" : ""}">${ROLE[m.role] || m.role}</span>`;
          return `<div class="member"><span class="avatar g${m.email.length % 3}">${esc(initials(personName(m.email)))}</span><span class="mid"><b>${esc(personName(m.email))}${me ? " (você)" : ""}</b><small>${esc(m.email)}</small></span>${ctrl}</div>`;
        })
        .join("");
    const faces = [
      ...new Set([
        ...(S.project && S.project.owner_id === S.user?.id ? [myEmail()] : []),
        ...S.members.map(m => String(m.email).toLowerCase())
      ])
    ].slice(0, 4);
    openSheet(
      `<button class="iconbtn sheet-x" data-close aria-label="Fechar" title="Fechar">${ic("x")}</button>
    <div class="sh-hero"><div class="faces">${faces.map((e, k) => `<span class="avatar g${k % 3}">${esc(initials(personName(e)))}</span>`).join("")}</div>
      <h3>Compartilhar ${esc(S.project.name)}</h3><p>${plural(peopleCount(), "pessoa tem", "pessoas têm")} acesso a este projeto</p></div>
    ${
      isOwner()
        ? `<form id="shf" class="invite" novalidate>
      <div class="inv-h">${ic("mail")} Convidar alguém</div>
      <input class="input" name="email" type="email" inputmode="email" autocapitalize="off" placeholder="E-mail da pessoa" aria-label="E-mail da pessoa" autocomplete="off">
      ${segHtml(
        "role",
        [
          ["editor", "Pode editar"],
          ["viewer", "Só visualizar"]
        ],
        "editor"
      )}
      <button class="btn primary block" type="submit" id="shs">Dar acesso</button>
      <p class="inv-note">A pessoa entra no Nosso Lar com este mesmo e-mail (ou cria a conta) e o projeto aparece para ela.</p>
    </form>`
        : `<p class="note">Só o dono do projeto pode dar acesso ou alterar permissões.</p>`
    }
    <div class="sub-h">Pessoas com acesso</div>
    <div class="card group" id="mlist">${draw()}</div>
    ${isOwner() ? `<button class="out-row brand" data-copy>${ic("copy")} Copiar link do app</button>` : ""}`,
      w => {
        wireSeg(w);
        const cp = $("[data-copy]", w);
        if (cp)
          cp.onclick = async () => {
            try {
              await navigator.clipboard.writeText(baseUrl());
              toast("Link copiado");
            } catch {
              toast(baseUrl());
            }
          };
        const redraw = () => {
          $("#mlist", w).innerHTML = draw();
        };
        const f = $("#shf", w);
        if (f)
          f.addEventListener("submit", async e => {
            e.preventDefault();
            if (offlineBlock()) return;
            const email = f.email.value.trim().toLowerCase();
            if (!/^\S+@\S+\.\S+$/.test(email)) return toast("Confira o e-mail", true);
            if (S.members.some(m => String(m.email).toLowerCase() === email))
              return toast("Este e-mail já tem acesso ao projeto", true);
            const role = $("[data-seg=role]", w).dataset.value || "editor";
            const btn = $("#shs", w);
            busy(btn, true);
            const { error } = await sb.from("project_members").insert({ project_id: S.project.id, email, role });
            busy(btn, false);
            if (error) return toast(friendlyError(error), true);
            f.email.value = "";
            toast("Acesso liberado");
            await loadProjectData();
            redraw();
            render();
          });
        $("#mlist", w).addEventListener("change", async e => {
          const s = e.target.closest("[data-role]");
          if (!s) return;
          if (offlineBlock()) {
            redraw();
            return;
          }
          const { error } = await sb.from("project_members").update({ role: s.value }).eq("id", s.dataset.role);
          if (error) {
            toast(friendlyError(error), true);
          } else toast("Permissão atualizada");
          await loadProjectData();
          redraw();
          render();
        });
        $("#mlist", w).addEventListener("click", async e => {
          const b = e.target.closest("[data-rm]");
          if (!b) return;
          const m = S.members.find(x => x.id === b.dataset.rm);
          if (!m) return;
          if (offlineBlock()) return;
          if (
            !(await confirmBox({
              title: "Remover acesso?",
              text: `<b>${esc(m.email)}</b> deixa de ver este projeto.`,
              ok: "Remover",
              danger: true
            }))
          )
            return;
          const { error } = await sb.from("project_members").delete().eq("id", m.id);
          if (error) return toast(friendlyError(error), true);
          toast("Acesso removido");
          await loadProjectData();
          redraw();
          render();
        });
      }
    );
  }

  function peopleCount() {
    const e = new Set(S.members.map(m => String(m.email).toLowerCase()));
    if (S.project && S.project.owner_id === S.user?.id) e.add(myEmail());
    (S.people || []).forEach(p => e.add(String(p.email).toLowerCase()));
    return Math.max(1, e.size);
  }

  function menuSheet() {
    const th = lsGet("nl.theme", "system");
    const THEMES = [
      ["system", "Sistema", "phone"],
      ["light", "Claro", "sun"],
      ["dark", "Escuro", "moon"]
    ];
    openSheet(
      `<button class="iconbtn sheet-x" data-close aria-label="Fechar" title="Fechar">${ic("x")}</button>
    <div class="me2"><span class="avatar xl">${myAvatar()}</span><b>${esc(myName())}</b><small>${esc(myEmail())}</small><button class="chip" data-m="name" data-net>${ic("edit")} Editar perfil</button></div>
    <div class="qtiles">
      <button class="qt" data-m="projects"><span class="qi">${ic("folder")}</span><b>Projetos</b><small>${plural(S.projects.length, "projeto", "projetos")}</small></button>
      ${
        S.project
          ? `<button class="qt" data-m="share" data-net><span class="qi">${ic("users")}</span><b>Compartilhar</b><small>${plural(peopleCount(), "pessoa", "pessoas")}</small></button>
      <button class="qt" data-m="settings"><span class="qi">${ic("gear")}</span><b>Configurar</b><small>${esc(S.project.name)}</small></button>`
          : ""
      }
    </div>
    <div class="sub-h">Aparência</div>
    <div class="themes" role="group" aria-label="Aparência">${THEMES.map(([v, l, i]) => `<button class="th-c ${v === th ? "on" : ""}" data-th="${v}" aria-pressed="${v === th}"><span class="th-pv th-${v}"><i></i><i></i><i></i></span><span class="th-l">${ic(i)}${l}</span></button>`).join("")}</div>
    <button class="out-row" data-m="logout" data-net>${ic("logout")} Sair da conta</button>`,
      w => {
        $$("[data-th]", w).forEach(
          b =>
            (b.onclick = () => {
              lsSet("nl.theme", b.dataset.th);
              applyTheme();
              $$("[data-th]", w).forEach(x => {
                x.classList.toggle("on", x === b);
                x.setAttribute("aria-pressed", x === b);
              });
            })
        );
        $$("[data-m]", w).forEach(
          b =>
            (b.onclick = async () => {
              const m = b.dataset.m;
              closeSheet(w);
              if (m === "logout") return signOut();
              setTimeout(
                () =>
                  ({ projects: projectsSheet, share: shareSheet, settings: projectSettings, name: profileForm })[m](),
                150
              );
            })
        );
      }
    );
  }

  const PF_CROP_CSS = `.pfcrop{position:fixed;inset:0;z-index:9000;background:#000;color:#fff;display:flex;flex-direction:column;align-items:center;padding:calc(env(safe-area-inset-top) + 18px) 24px calc(env(safe-area-inset-bottom) + 18px);opacity:0;transition:opacity .3s}
.pfcrop.on{opacity:1}.pfcrop.off{opacity:0;pointer-events:none}
.pfcrop-h{font-size:17px;font-weight:700;margin:6px 0 18px}
.pfcrop-st{position:relative;width:100%;flex:1;min-height:0;overflow:hidden;touch-action:none;cursor:grab;display:grid;place-items:center;transform:scale(.94);transition:transform .45s cubic-bezier(.34,1.56,.64,1)}
.pfcrop.on .pfcrop-st{transform:none}
.pfcrop-st img{position:absolute;left:50%;top:50%;max-width:none;user-select:none;-webkit-user-select:none;pointer-events:none;transform-origin:50% 50%}
.pfcrop-ring{position:relative;width:min(300px,78vw);aspect-ratio:1;border-radius:50%;box-shadow:0 0 0 2px rgba(255,255,255,.9),0 0 0 9999px rgba(0,0,0,.62);pointer-events:none}
.pfcrop-z{display:flex;align-items:center;gap:14px;width:min(320px,100%);margin-top:22px;font-size:20px;color:#9C9AA6}
.pfcrop-z input{flex:1;-webkit-appearance:none;appearance:none;height:4px;border-radius:2px;background:linear-gradient(90deg,#fff var(--p,0%),#3a3a40 var(--p,0%));outline:none}
.pfcrop-z input::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.4)}
.pfcrop-z input::-moz-range-thumb{width:24px;height:24px;border:0;border-radius:50%;background:#fff}
.pfcrop-t{font-size:13px;color:#9C9AA6;margin:14px 0 18px;text-align:center}
.pfcrop-f{display:flex;gap:10px;width:min(360px,100%)}
.pfcrop-f button{flex:1;height:52px;border-radius:999px;font-size:16px;font-weight:700;font-family:inherit;border:0;transition:transform .2s cubic-bezier(.34,1.56,.64,1)}
.pfcrop-f button:active{transform:scale(.96)}
.pfcrop-no{color:#fff;background:none;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.25)}.pfcrop-ok{background:#fff;color:#000}`;

  function pfPhotoFrom(file) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => pfCrop(img).then(res);
        img.onerror = rej;
        img.src = r.result;
      };
      r.onerror = rej;
      r.readAsDataURL(file);
    });
  }

  function pfCrop(img) {
    if (!document.getElementById("pfcrop-css")) {
      const st = document.createElement("style");
      st.id = "pfcrop-css";
      st.textContent = PF_CROP_CSS;
      document.head.appendChild(st);
    }
    return new Promise(res => {
      const W = img.naturalWidth,
        H = img.naturalHeight,
        ZMAX = 4;
      const ov = document.createElement("div");
      ov.className = "pfcrop";
      ov.setAttribute("role", "dialog");
      ov.setAttribute("aria-label", "Ajustar foto");
      ov.innerHTML = `<div class="pfcrop-h">Ajustar foto</div><div class="pfcrop-st"><img alt="" draggable="false"><i class="pfcrop-ring"></i></div>
      <div class="pfcrop-z"><span aria-hidden="true">−</span><input type="range" min="1" max="${ZMAX}" step="0.01" value="1" aria-label="Zoom"><span aria-hidden="true">+</span></div>
      <p class="pfcrop-t">Arraste para mover e use dois dedos para aproximar</p>
      <div class="pfcrop-f"><button type="button" class="pfcrop-no">Cancelar</button><button type="button" class="pfcrop-ok">Usar foto</button></div>`;
      document.body.appendChild(ov);
      const q = s => ov.querySelector(s);
      const st = q(".pfcrop-st"),
        im = q("img"),
        rg = q("input");
      im.src = img.src;
      let D = 0,
        s0 = 1,
        z = 1,
        x = 0,
        y = 0;
      const clamp = () => {
        const s = s0 * z,
          mx = Math.max(0, (W * s - D) / 2),
          my = Math.max(0, (H * s - D) / 2);
        x = Math.max(-mx, Math.min(mx, x));
        y = Math.max(-my, Math.min(my, y));
      };
      const paint = anim => {
        clamp();
        im.style.transition = anim ? "transform .35s cubic-bezier(.34,1.56,.64,1)" : "none";
        im.style.width = W * s0 + "px";
        im.style.height = H * s0 + "px";
        im.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px) scale(${z})`;
        rg.value = z;
        rg.style.setProperty("--p", ((z - 1) / (ZMAX - 1)) * 100 + "%");
      };
      const fit = () => {
        D = q(".pfcrop-ring").offsetWidth;
        s0 = Math.max(D / W, D / H);
        paint(false);
      };
      requestAnimationFrame(() => {
        fit();
        ov.classList.add("on");
      });
      const onRs = () => fit();
      addEventListener("resize", onRs);
      const P = new Map();
      let g = null,
        lastTap = 0;
      const snap = () => {
        const pts = [...P.values()];
        if (pts.length === 1) g = { k: 1, px: pts[0].x, py: pts[0].y, x, y };
        else if (pts.length >= 2) {
          const [p, r] = pts;
          g = { k: 2, d: Math.hypot(p.x - r.x, p.y - r.y), z, x, y, cx: (p.x + r.x) / 2, cy: (p.y + r.y) / 2 };
        } else g = null;
      };
      st.addEventListener("pointerdown", e => {
        try {
          st.setPointerCapture(e.pointerId);
        } catch (_) {}
        P.set(e.pointerId, { x: e.clientX, y: e.clientY });
        snap();
        const now = performance.now();
        if (P.size === 1 && now - lastTap < 300) {
          z = z > 1.05 ? 1 : 2;
          x = y = 0;
          paint(true);
        }
        lastTap = now;
      });
      st.addEventListener("pointermove", e => {
        if (!P.has(e.pointerId) || !g) return;
        P.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const pts = [...P.values()];
        if (g.k === 1) {
          x = g.x + pts[0].x - g.px;
          y = g.y + pts[0].y - g.py;
        } else if (pts.length >= 2) {
          const [p, r] = pts,
            nz = Math.max(1, Math.min(ZMAX, (g.z * Math.hypot(p.x - r.x, p.y - r.y)) / g.d)),
            k = nz / g.z;
          z = nz;
          x = g.x * k + ((p.x + r.x) / 2 - g.cx);
          y = g.y * k + ((p.y + r.y) / 2 - g.cy);
        }
        paint(false);
      });
      const up = e => {
        P.delete(e.pointerId);
        snap();
      };
      st.addEventListener("pointerup", up);
      st.addEventListener("pointercancel", up);
      st.addEventListener(
        "wheel",
        e => {
          e.preventDefault();
          const nz = Math.max(1, Math.min(ZMAX, z * Math.exp(-e.deltaY * 0.002)));
          x *= nz / z;
          y *= nz / z;
          z = nz;
          paint(false);
        },
        { passive: false }
      );
      rg.addEventListener("input", () => {
        const nz = +rg.value;
        x *= nz / z;
        y *= nz / z;
        z = nz;
        paint(false);
      });
      const close = v => {
        removeEventListener("resize", onRs);
        ov.classList.remove("on");
        ov.classList.add("off");
        setTimeout(() => ov.remove(), 320);
        res(v);
      };
      q(".pfcrop-no").onclick = () => close(null);
      q(".pfcrop-ok").onclick = () => {
        const O = 320,
          c = document.createElement("canvas");
        c.width = c.height = O;
        const s = s0 * z,
          size = D / s;
        const cx = W / 2 - x / s,
          cy = H / 2 - y / s,
          ctx = c.getContext("2d");
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, O, O);
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size, 0, 0, O, O);
        close(c.toDataURL("image/jpeg", 0.85));
      };
    });
  }

  function dataUrlToBlob(u) {
    const [h, b] = u.split(","),
      bin = atob(b),
      a = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return new Blob([a], { type: (h.match(/:(.*?);/) || [])[1] || "image/jpeg" });
  }

  function profileForm() {
    if (offlineBlock()) return;
    const top = () =>
      `<button type="button" class="pf-av" data-pic aria-label="${myPhotoPath() ? "Trocar foto" : "Escolher foto"}" title="${myPhotoPath() ? "Trocar foto" : "Escolher foto"}"><span class="avatar xl">${myAvatar()}</span><span class="pf-cam" aria-hidden="true">${ic("camera")}</span></button>${myPhotoPath() ? `<button type="button" class="pf-rm" data-rmpic>Remover foto</button>` : ""}`;
    openSheet(
      `<form id="pf" novalidate><div class="sheet-h"><h3>Meu perfil</h3><button type="button" class="iconbtn" data-close aria-label="Fechar" title="Fechar">${ic("x")}</button></div>
    <div class="pf-top" id="pf-top">${top()}</div><input type="file" accept="image/*" hidden data-file>
    <label class="field"><span>Nome</span><input class="input" name="nome" value="${esc(S.user?.user_metadata?.nome || "")}" maxlength="40" autocomplete="name"></label>
    <label class="field"><span>E-mail</span><input class="input" name="email" type="email" inputmode="email" autocapitalize="off" spellcheck="false" value="${esc(myEmail())}" autocomplete="email"></label>
    <div class="sheet-actions"><button class="btn soft" type="button" data-pw>Alterar senha</button><button class="btn primary" type="submit" id="pfs">Salvar</button></div></form>`,
      w => {
        const f = $("#pf", w),
          redrawTop = () => {
            $("#pf-top", w).innerHTML = top();
          };
        $("[data-pw]", w).onclick = () => {
          closeSheet(w);
          setTimeout(passwordForm, 150);
        };
        w.addEventListener("click", async e => {
          if (e.target.closest("[data-pic]")) {
            $("[data-file]", w).click();
            return;
          }
          if (!e.target.closest("[data-rmpic]") || offlineBlock()) return;
          const old = myPhotoPath();
          const { data, error } = await sb.auth.updateUser({ data: { foto: null } });
          if (error) return toast(friendlyError(error), true);
          if (data?.user) {
            S.user = data.user;
            saveUserCache();
          }
          removePhotos([old]);
          redrawTop();
          render();
          toast("Foto removida");
        });
        $("[data-file]", w).addEventListener("change", async e => {
          const file = e.target.files && e.target.files[0];
          e.target.value = "";
          if (!file) return;
          if (offlineBlock()) return;
          if (!S.project) return toast("Crie um projeto antes de colocar a foto", true);
          let ph = null;
          try {
            ph = await pfPhotoFrom(file);
          } catch (err) {
            console.warn(err);
            return toast("Não deu para abrir essa imagem. Tente outra", true);
          }
          if (!ph) return;
          const old = myPhotoPath(),
            path = `${S.project.id}/perfil-${S.user.id}-${Date.now()}.jpg`;
          try {
            const { error } = await sb.storage
              .from(BUCKET)
              .upload(path, dataUrlToBlob(ph), { contentType: "image/jpeg", upsert: true, cacheControl: "3600" });
            if (error) throw error;
            const { data, error: e2 } = await sb.auth.updateUser({ data: { foto: path } });
            if (e2) {
              removePhotos([path]);
              throw e2;
            }
            if (data?.user) S.user = data.user;
            S.photos[path] = ph;
            saveUserCache();
            saveSnapshot();
            if (old && old !== path) removePhotos([old]);
            redrawTop();
            render();
            toast("Foto salva");
            refreshPhotos().then(() => {
              saveSnapshot();
              warmPhotos();
            });
          } catch (err) {
            console.warn(err);
            toast(friendlyError(err), true);
          }
        });
        f.addEventListener("submit", async e => {
          e.preventDefault();
          if (offlineBlock()) return;
          const nome = fmtName(f.nome.value);
          if (!nome) return toast("Informe seu nome", true);
          const email = f.email.value.trim().toLowerCase();
          if (!/^\S+@\S+\.\S+$/.test(email)) return toast("Confira o e-mail", true);
          const patch = {};
          if (nome !== (S.user?.user_metadata?.nome || "")) patch.data = { nome };
          if (email !== myEmail()) patch.email = email;
          if (!patch.data && !patch.email) {
            closeSheet(w);
            return;
          }
          const btn = $("#pfs", w);
          busy(btn, true);
          const { data, error } = await sb.auth.updateUser(
            patch,
            patch.email ? { emailRedirectTo: location.href.split("#")[0].split("?")[0] + "?confirmado" } : undefined
          );
          busy(btn, false);
          if (error)
            return toast(
              /already|registered|exists/i.test(String(error.message))
                ? "Este e-mail já tem conta"
                : friendlyError(error),
              true
            );
          if (data?.user) {
            S.user = data.user;
            saveUserCache();
          }
          closeSheet(w);
          render();
          if (patch.email && String(data?.user?.email || "").toLowerCase() !== email)
            toast("Enviamos um link para " + email + ". O e-mail muda quando você abrir o link");
          else toast("Perfil atualizado");
        });
      }
    );
  }

  function passwordForm() {
    if (offlineBlock()) return;
    const pw = (n, l, ph) =>
      `<label class="field pwf"><span>${l}</span><input class="input" name="${n}" type="password" autocomplete="new-password" placeholder="${ph}"><button type="button" class="iconbtn pw-eye" data-eye="${n}" aria-label="Mostrar senha" title="Mostrar senha">${ic("eye")}</button></label>`;
    openSheet(
      `<form id="pwf" novalidate><div class="sheet-h"><h3>Alterar senha</h3><button type="button" class="iconbtn" data-close aria-label="Fechar" title="Fechar">${ic("x")}</button></div>
    ${pw("p1", "Nova senha", "Mínimo de 6 caracteres")}${pw("p2", "Confirmar senha", "Repita a nova senha")}
    <div class="sheet-actions"><button class="btn primary" type="submit" id="pws">Salvar</button></div></form>`,
      w => {
        const f = $("#pwf", w);
        w.addEventListener("click", e => {
          const b = e.target.closest("[data-eye]");
          if (!b) return;
          const i = f[b.dataset.eye],
            show = i.type === "password";
          i.type = show ? "text" : "password";
          b.setAttribute("aria-label", show ? "Esconder senha" : "Mostrar senha");
          b.style.color = show ? "var(--brand)" : "";
        });
        f.addEventListener("submit", async e => {
          e.preventDefault();
          if (offlineBlock()) return;
          const a = f.p1.value,
            b = f.p2.value;
          if (a.length < 6) return toast("A senha precisa ter pelo menos 6 caracteres", true);
          if (a !== b) return toast("As senhas não são iguais", true);
          const btn = $("#pws", w);
          busy(btn, true);
          const { error } = await sb.auth.updateUser({ password: a });
          busy(btn, false);
          if (error)
            return toast(
              /same|different from the old/i.test(String(error.message))
                ? "A nova senha precisa ser diferente da atual"
                : friendlyError(error),
              true
            );
          closeSheet(w);
          toast("Senha alterada");
        });
      }
    );
  }

  const ACT = {
    tab: d => {
      if (S.tab === d.tab && !S.roomId && !S.pages.length) {
        pageTo(0, true);
        return;
      }
      S.nav = "tab";
      S.tab = d.tab;
      S.roomId = null;
      S.pages = [];
      lsSet("nl.tab", S.tab);
      render();
    },
    room: d => openPage("room", d.id),
    page: d => openPage(d.kind, d.id),
    back: () => {
      if (S.pages.length) S.pages.pop();
      else S.roomId = null;
      S.nav = "back";
      render();
    },
    addItem: d => itemForm(null, { room: d.room || null, store: d.store || null, planned: !!d.planned }),
    buy: d => {
      const it = S.wish.find(i => i.id === d.id);
      if (it) itemForm(it, { buy: true });
    },
    fav: d => toggleFav(S.wish.find(i => i.id === d.id)),
    fFav: (d, b) => {
      S.filter.fav = !S.filter.fav;
      S.pg = 0;
      if (b) {
        b.classList.toggle("on", S.filter.fav);
        b.setAttribute("aria-pressed", S.filter.fav);
      }
      const el = $("#items-list");
      if (el) el.innerHTML = itemsListHtml();
      else render();
      keepInView(".filters");
    },
    list: d => {
      if (S.list === d.mode) return;
      fxDir = d.mode === "wish" ? 1 : -1;
      S.list = d.mode;
      S.pg = 0;
      lsSet("nl.list", S.list);
      S.filter.store = null;
      fxUse("A");
      segOn($("#list-seg"), "data-mode", d.mode);
      swapParts("list-area");
      syncAddBtns();
      keepInView("#list-seg");
    },
    item: d => itemDetail(d.id),
    addRoom: () => roomForm(null),
    editRoom: d => roomForm(roomById(d.id)),
    addStore: () => storeForm(null),
    store: d => openPage("store", d.id),
    editStore: d => {
      const st = storeById(d.id);
      if (st) storeForm(st);
    },
    fRoom: d => {
      fxDirFrom($$(".rchips [data-act=fRoom]"), d.id, "data-id");
      fxUse("D");
      S.filter.room = d.id;
      S.pg = 0;
      const el = $("#items-list");
      if (el) {
        $$(".chips [data-act=fRoom]").forEach(c => {
          c.classList.toggle("on", c.dataset.id === d.id);
          c.setAttribute("aria-pressed", c.dataset.id === d.id);
        });
        relist();
      } else render();
    },
    fStore: d => {
      S.filter.store = d.id || null;
      if (d.go) {
        S.filter.room = "all";
        S.filter.q = "";
        S.tab = "compras";
        lsSet("nl.tab", S.tab);
        S.nav = "tab";
      }
      render();
      if (!d.go) keepInView(".filters");
    },
    dash: d => {
      if (S.dash === d.mode) return;
      fxDir = d.mode === "months" ? 1 : -1;
      S.dash = d.mode;
      fxUse("A");
      segOn($("#dash-seg"), "data-mode", d.mode);
      swapParts("dash-body");
      keepInView("#dash-seg");
    },
    sort: d => {
      if (S.sort === d.v) return;
      fxUse("C");
      S.sort = d.v;
      lsSet("nl.sort", S.sort);
      S.pg = 0;
      relist();
    },
    wsort: d => {
      if (S.wsort === d.v) return;
      fxUse("C");
      S.wsort = d.v;
      lsSet("nl.wsort", S.wsort);
      relist();
    },
    pg: d => {
      fxDir = (+d.p || 0) >= S.pg ? 1 : -1;
      fxUse("A");
      S.pg = Math.max(0, +d.p || 0);
      relist();
      keepInView("#items-list");
    },
    toWish: () => {
      S.list = "wish";
      lsSet("nl.list", S.list);
      S.pg = 0;
      ACT.tab({ tab: "compras" });
    },
    rlist: d => {
      if (S.rlist === d.v) return;
      fxDir = d.v === "wish" ? 1 : -1;
      S.rlist = d.v;
      fxUse("A");
      segOn($(".rseg"), "data-v", d.v);
      swapParts("rl-body");
    },
    wtab: d => {
      fxDirFrom($$(".wtabs [data-act=wtab]"), d.k || "", "data-k");
      fxUse("D");
      S.wroom = d.k || null;
      S.pg = 0;
      relist();
    },
    clearSearch: (d, b) => {
      const i = b.closest(".search")?.querySelector("input");
      if (!i) return;
      i.value = "";
      i.dispatchEvent(new Event("input", { bubbles: true }));
      i.focus();
    },
    projects: () => projectsSheet(),
    share: () => shareSheet(),
    menu: () => menuSheet(),
    newProject: () => newProjectForm(),
    reloadProjects: () => loadProjects()
  };

  document.addEventListener("click", e => {
    if (e.target.closest("a[href]")) return;
    const a = e.target.closest("[data-act]");
    if (!a || a.closest(".sheet-wrap")) return;
    const fn = ACT[a.dataset.act];
    if (fn) {
      e.preventDefault();
      fn(a.dataset, a);
    }
  });

  document.addEventListener("change", e => {
    if (e.target.id === "f-room") {
      S.filter.room = e.target.value;
      S.pg = 0;
      const el = $("#items-list");
      if (el) el.innerHTML = itemsListHtml();
      keepInView(".filters");
      return;
    }
    if (e.target.id === "sort") {
      S.sort = e.target.value;
      lsSet("nl.sort", S.sort);
      const el = $("#items-list");
      if (el) el.innerHTML = itemsListHtml();
      keepInView(".filters");
    }
  });

  document.addEventListener("input", e => {
    if (e.target.id === "sq") {
      S.sq = e.target.value;
      const el = $("#st-list");
      if (el) el.innerHTML = storesListHtml();
      return;
    }
    if (e.target.id === "q") {
      S.filter.q = e.target.value;
      S.pg = 0;
      const el = $("#items-list");
      if (el) el.innerHTML = itemsListHtml();
    }
  });

  window.addEventListener("resize", () => placeTabPill(null));
  let hiddenAt = 0;

  function goHome() {
    if (!S.user || !S.project || document.querySelector("#sheets .sheet-wrap")) return;
    if (S.tab === "casa" && !S.roomId && !S.pages.length) return;
    S.tab = "casa";
    S.roomId = null;
    S.pages = [];
    S.nav = "";
    lsSet("nl.tab", "casa");
    render();
    pageTo(0);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") hiddenAt = Date.now();
    else if (hiddenAt && Date.now() - hiddenAt > 60000) goHome();
  });

  window.addEventListener("pageshow", e => {
    if (e.persisted) goHome();
  });

  new MutationObserver(() => {
    ["#dash-seg", "#list-seg"].forEach(id => {
      const seg = $(id);
      if (seg && !seg.dataset.wired) {
        seg.dataset.wired = "1";
        wireSeg(seg.parentElement);
      }
    });
  }).observe($("#app"), { childList: true, subtree: false });

  function backLayer() {
    if (ddOpen) return { kind: "dd" };
    const cr = $(".cropper.show");
    if (cr) return { kind: "crop", el: cr };
    const lb = [...document.querySelectorAll(".lightbox.show")].pop();
    if (lb) return { kind: "photo", el: lb };
    const w = $$("#sheets .sheet-wrap")
      .filter(x => !x.closing)
      .pop();
    if (w) return { kind: "sheet", el: w };
    if (S.user && S.project && (S.pages.length || (S.tab === "casa" && S.roomId)) && $("#view"))
      return { kind: "room", el: $("#view") };
    return null;
  }

  function doBack(layer) {
    layer = layer || backLayer();
    if (!layer) return false;
    if (layer.kind === "dd") closeDropdown();
    else if (layer.kind === "photo" || layer.kind === "crop") layer.el._close();
    else if (layer.kind === "sheet") {
      if ($("form.busy", layer.el)) return true;
      closeSheet(layer.el);
    } else if (layer.kind === "room") ACT.back();
    return true;
  }

  function syncBackGuard() {
    try {
      if (backLayer() && !(history.state && history.state.nlBack)) history.pushState({ nlBack: 1 }, "");
    } catch (e) {}
  }

  let guardSkip = false;

  window.addEventListener("popstate", () => {
    if (guardSkip) {
      guardSkip = false;
      return;
    }
    if (doBack()) setTimeout(syncBackGuard, 60);
    else {
      try {
        history.back();
      } catch (e) {}
    }
  });

  (() => {
    const ios =
      /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const standalone =
      (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
    if (ios && !standalone) return;
    const EDGE = 32,
      DONE = 90;
    let g = null;
    const target = l => (l.kind === "sheet" ? $(".sheet", l.el) : l.kind === "photo" ? $("img", l.el) : l.el);
    const paint = dx => {
      const el = target(g.layer),
        w = window.innerWidth,
        k = Math.min(1, dx / w);
      el.style.transition = "none";
      el.style.transform = `translateX(${dx}px)`;
      if (g.layer.kind === "room") el.style.opacity = String(1 - k * 0.6);
      if (g.layer.kind === "photo") g.layer.el.style.opacity = String(1 - k * 0.7);
      if (g.layer.kind === "sheet") {
        const bg = $(".sheet-bg", g.layer.el);
        bg.style.transition = "none";
        bg.style.opacity = String(1 - k);
      }
    };
    const reset = el => {
      el.style.transition = "";
      el.style.transform = "";
      el.style.opacity = "";
    };
    document.addEventListener(
      "touchstart",
      e => {
        g = null;
        if (e.touches.length !== 1) return;
        const t = e.touches[0];
        if (t.clientX > EDGE) return;
        const layer = backLayer();
        if (!layer || layer.kind === "dd" || layer.kind === "crop") return;
        if (e.target.closest && e.target.closest('input[type="range"]')) return;
        g = { layer, x0: t.clientX, y0: t.clientY, dx: 0, on: false, lx: t.clientX, lt: e.timeStamp, v: 0 };
      },
      { passive: true, capture: true }
    );
    document.addEventListener(
      "touchmove",
      e => {
        if (!g) return;
        const t = e.touches[0],
          dx = t.clientX - g.x0,
          dy = t.clientY - g.y0;
        if (!g.on) {
          if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
            g = null;
            return;
          }
          if (dx < 10 || dx < Math.abs(dy) * 1.2) return;
          g.on = true;
          if (g.layer.kind === "sheet") $(".sheet", g.layer.el).classList.remove("dragging");
        }
        e.preventDefault();
        e.stopPropagation();
        const dt = e.timeStamp - g.lt;
        if (dt > 0) g.v = (t.clientX - g.lx) / dt;
        g.lx = t.clientX;
        g.lt = e.timeStamp;
        g.dx = Math.max(0, dx);
        paint(g.dx);
      },
      { passive: false, capture: true }
    );
    const end = e => {
      if (!g) return;
      const cur = g;
      g = null;
      if (!cur.on) return;
      e.stopPropagation();
      const el = target(cur.layer),
        go = cur.dx > DONE || (cur.v > 0.45 && cur.dx > 30);
      if (!go || e.type === "touchcancel") {
        el.style.transition = "transform .25s cubic-bezier(.2,.9,.2,1), opacity .25s";
        el.style.transform = "translateX(0)";
        if (cur.layer.kind === "room") el.style.opacity = "1";
        if (cur.layer.kind === "photo") cur.layer.el.style.opacity = "";
        if (cur.layer.kind === "sheet") {
          const bg = $(".sheet-bg", cur.layer.el);
          bg.style.transition = "";
          bg.style.opacity = "";
        }
        setTimeout(() => reset(el), 260);
        return;
      }
      el.style.transition = "transform .2s ease-out, opacity .2s ease-out";
      el.style.transform = `translateX(${window.innerWidth}px)`;
      if (cur.layer.kind === "room") {
        el.style.opacity = "0";
        setTimeout(() => {
          doBack(cur.layer);
          syncAfter();
        }, 170);
        return;
      }
      if (cur.layer.kind === "sheet") {
        const bg = $(".sheet-bg", cur.layer.el);
        bg.style.transition = "opacity .2s";
        bg.style.opacity = "0";
      }
      doBack(cur.layer);
      syncAfter();
    };
    const syncAfter = () =>
      setTimeout(() => {
        if (!backLayer() && history.state && history.state.nlBack) {
          guardSkip = true;
          history.back();
          setTimeout(() => {
            guardSkip = false;
          }, 400);
        }
      }, 60);
    document.addEventListener("touchend", end, { capture: true });
    document.addEventListener("touchcancel", end, { capture: true });
  })();

  renderNet();
  if (!RECOVERY_AT_LOAD) bootFromCache();

  if (!sb && !S.cacheShown)
    $("#app").innerHTML =
      `<div class="auth"><div class="auth-box"><div class="logo sm">${ic("logo")}</div><h1>Nosso Lar</h1><p class="auth-sub">Sem internet. Conecte e abra o app novamente.</p></div></div>`;

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(e => console.warn(e)));
    (() => {
      const sw = navigator.serviceWorker;
      let minha = null,
        nova = false;
      const visivel = sel => [...document.querySelectorAll(sel)].some(x => x.getClientRects().length);
      const ocupado = () =>
        visivel('[role="dialog"], [aria-modal="true"], .full-screen, .mail-ov, .crop, .qk, .ovl') ||
        [
          ...document.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea")
        ].some(i => i.value && i.getClientRects().length) ||
        !!(
          document.activeElement &&
          document.activeElement.matches &&
          document.activeElement.matches("input, textarea, select, [contenteditable]")
        );
      const aplica = () => {
        if (nova && !ocupado()) {
          try {
            sessionStorage.setItem("app.upd", "1");
          } catch {}
          location.reload();
        }
      };
      let mexeu = false;
      ["pointerdown", "keydown"].forEach(ev =>
        document.addEventListener(
          ev,
          () => {
            mexeu = true;
          },
          { capture: true, passive: true }
        )
      );
      sw.addEventListener("message", e => {
        const d = e.data || {};
        if (d.tipo !== "versao") return;
        if (!minha) minha = d.minha || d.guardada;
        if (d.nova && minha && d.nova !== minha) {
          nova = true;
          if (document.visibilityState === "hidden" || !mexeu) aplica();
        }
      });
      const checa = () => {
        if (navigator.onLine === false || !sw.controller) return;
        sw.controller.postMessage({ tipo: "versao" });
        sw.getRegistration()
          .then(r => r && r.update())
          .catch(() => {});
      };
      if (document.readyState === "complete") checa();
      else window.addEventListener("load", checa);
      window.addEventListener("online", checa);
      sw.addEventListener("controllerchange", () => setTimeout(checa, 500));
      document.addEventListener("visibilitychange", () => {
        if (nova) aplica();
        else if (document.visibilityState === "visible") {
          mexeu = false;
          checa();
        }
      });
    })();
  }

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeSheet();
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".it.wish, .wc")) {
      e.preventDefault();
      e.target.click();
    }
  });
})();
(() => {
  const A = {
    items: ".room, .it, .bar, .pc, .wc, .kpi, .section-t, .hero-t, .page-t, .seg, .search, .chip, .member, .day-h, .w-sec, .list-note",
    nums: ".v, .vl, .cap, .page-t p, .top-l b, .meta, .wl, .n",
    bars: ".share i, .bar .fill, .col i, .track > i",
    sheets: ".sheet",
    rows: ".field, .frow, .it, .btn, .seg, .check-row, .member, .sheet-h, .kv > div, .menu-list > button",
    views: ""
  };
  const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
  const vis = r => r.bottom > -40 && r.top < innerHeight + 40 && r.width > 0 && r.height > 0;
  const norm = t => (t || "").replace(/\s+/g, " ").trim().slice(0, 80);
  const key = el => (typeof el.className === "string" ? el.className.split(" ")[0] : el.tagName) + "|" + norm(el.textContent);
  const path = el => {
    const p = [];
    let n = el;
    for (let d = 0; n && n.nodeType === 1 && d < 6; d++) {
      let i = 0,
        s = n;
      while ((s = s.previousElementSibling)) if (s.tagName === n.tagName) i++;
      p.unshift(n.tagName + (n.id ? "#" + n.id : "") + "." + (typeof n.className === "string" ? n.className.trim().split(/\s+/)[0] : "") + ":" + i);
      if (n.id) break;
      n = n.parentElement;
    }
    return p.join(">");
  };
  const done = new WeakSet();
  let snap = { items: new Map(), nums: new Map() },
    until = Date.now() + 2500;
  const take = () => {
    const items = new Map(),
      nums = new Map();
    document.querySelectorAll(A.items).forEach(el => {
      const r = el.getBoundingClientRect(),
        k = key(el);
      if (vis(r) && !items.has(k)) items.set(k, { r, el });
    });
    document.querySelectorAll(A.nums).forEach(el => {
      if (vis(el.getBoundingClientRect())) nums.set(path(el), norm(el.textContent));
    });
    snap = { items, nums, t: Date.now() };
  };
  const arm = () => (until = Date.now() + 1400);
  document.addEventListener("pointerdown", () => (take(), arm()), true);
  document.addEventListener("click", () => ((!snap.t || Date.now() - snap.t > 1000) && take(), arm()), true);
  document.addEventListener("keydown", e => e.key === "Enter" && (take(), arm()), true);
  const anim = (el, f, o) => {
    try {
      return el.animate(f, { easing: EASE, fill: "backwards", ...o });
    } catch {}
  };
  const rise = (el, dur, delay, dy) =>
    anim(el, [{ opacity: 0, transform: `translateY(${dy}px)`, filter: "blur(4px)" }, { opacity: 1, transform: "translateY(0)", filter: "blur(0)" }], { duration: dur, delay });
  const grow = (scope, base) => {
    const list = scope.matches && scope.matches(A.bars) ? [scope] : [];
    if (scope.querySelectorAll) list.push(...scope.querySelectorAll(A.bars));
    list.forEach((b, i) => {
      if (done.has(b)) return;
      done.add(b);
      if (vis(b.getBoundingClientRect())) anim(b, [{ transform: "scaleX(0)", transformOrigin: "left center" }, { transform: "scaleX(1)", transformOrigin: "left center" }], { duration: 650, delay: base + i * 30 });
    });
    if (!scope.querySelectorAll) return;
    scope.querySelectorAll("svg path, svg polyline").forEach(p => {
      if (done.has(p)) return;
      const s = getComputedStyle(p),
        svg = p.ownerSVGElement;
      if (s.fill !== "none" || s.stroke === "none" || !p.getTotalLength || !svg || svg.getBoundingClientRect().width < 120) return;
      done.add(p);
      let L = 0;
      try {
        L = p.getTotalLength();
      } catch {}
      if (L) anim(p, [{ strokeDasharray: `${L} ${L}`, strokeDashoffset: L }, { strokeDasharray: `${L} ${L}`, strokeDashoffset: 0 }], { duration: 800, delay: base });
    });
  };
  const run = added => {
    if (Date.now() < until) {
      const cand = [],
        fresh = [],
        moved = [],
        seen = new Set();
      added.forEach(n => {
        if (n.nodeType !== 1) return;
        if (n.matches(A.items)) cand.push(n);
        cand.push(...n.querySelectorAll(A.items));
      });
      cand.forEach(el => {
        if (done.has(el)) return;
        const up = el.parentElement && el.parentElement.closest(A.items);
        if (up && cand.includes(up)) return;
        const r = el.getBoundingClientRect();
        if (!vis(r)) return;
        done.add(el);
        const k = key(el),
          old = snap.items.get(k);
        if (old && !seen.has(k)) {
          seen.add(k);
          moved.push({ el, dx: old.r.left - r.left, dy: old.r.top - r.top });
        } else fresh.push(el);
      });
      moved.forEach(m => {
        if (Math.abs(m.dx) > 1 || Math.abs(m.dy) > 1) anim(m.el, [{ transform: `translate(${m.dx}px,${m.dy}px)` }, { transform: "translate(0,0)" }], { duration: 420 });
      });
      if (moved.length && fresh.length < 40)
        snap.items.forEach((o, k) => {
          if (seen.has(k) || document.contains(o.el)) return;
          const g = o.el.cloneNode(true);
          g.style.cssText += `;position:fixed;margin:0;left:${o.r.left}px;top:${o.r.top}px;width:${o.r.width}px;height:${o.r.height}px;pointer-events:none;z-index:9999;box-sizing:border-box`;
          document.body.appendChild(g);
          anim(g, [{ opacity: 1, filter: "blur(0)", transform: "scale(1)" }, { opacity: 0, filter: "blur(4px)", transform: "scale(0.98)" }], { duration: 240, fill: "forwards" });
          setTimeout(() => g.remove(), 260);
        });
      fresh.slice(0, 24).forEach((el, i) => rise(el, 320, Math.min(i, 8) * 32, 10));
      const nums = new Set();
      added.forEach(n => {
        const el = n.nodeType === 1 ? n : n.parentElement;
        if (!el) return;
        const t = el.closest(A.nums);
        if (t) nums.add(t);
        el.querySelectorAll(A.nums).forEach(x => nums.add(x));
      });
      nums.forEach(el => {
        if (el.querySelector(".od") || !vis(el.getBoundingClientRect())) return;
        const p = path(el),
          prev = snap.nums.get(p),
          cur = norm(el.textContent);
        if (prev === undefined || prev === cur || !/\d/.test(cur)) return;
        snap.nums.set(p, cur);
        if (getComputedStyle(el).display === "inline") el.style.display = "inline-block";
        anim(el, [{ transform: "translateY(55%)", opacity: 0, filter: "blur(3px)" }, { transform: "translateY(0)", opacity: 1, filter: "blur(0)" }], { duration: 340 });
      });
      fresh.forEach((el, i) => grow(el, Math.min(i, 8) * 32 + 100));
      added.forEach(n => n.nodeType === 1 && !n.closest(A.items) && grow(n, 120));
    }
    added.forEach(n => {
      if (n.nodeType !== 1) return;
      (n.matches(A.sheets) ? [n] : [...n.querySelectorAll(A.sheets)]).forEach(s => {
        if (done.has(s)) return;
        done.add(s);
        [...s.querySelectorAll(A.rows)]
          .filter(r => !r.parentElement.closest(A.rows))
          .slice(0, 14)
          .forEach((r, i) => {
            done.add(r);
            rise(r, 420, 90 + i * 45, 12);
          });
        grow(s, 200);
      });
    });
  };
  const mo = new MutationObserver(list => {
    const added = [];
    list.forEach(m => {
      if (m.type === "characterData") added.push(m.target);
      if (m.type === "attributes" && A.views && m.target.matches(A.views) && !/\bon\b/.test(m.oldValue || "")) added.push(m.target);
      m.addedNodes.forEach(n => added.push(n));
    });
    if (added.length) run(added);
  });
  const go = () => mo.observe(document.body, A.views ? { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true } : { childList: true, subtree: true, characterData: true });
  if (document.body) go();
  else document.addEventListener("DOMContentLoaded", go);
})();
