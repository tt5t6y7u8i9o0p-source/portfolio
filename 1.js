/* =========================================================
   مؤسسة مشاتل الخرج - ملف البرمجة
   ========================================================= */

/* ===== بيانات التواصل: عدّلها هنا فقط وهتتغير في كل الموقع ===== */
const CONFIG = {
  phone: "05X XXX XXXX",      // رقم الجوال كما تحب يظهر للزوار، مثال: "050 123 4567"
  whatsapp: "9665XXXXXXXX",   // رقم واتساب بالصيغة الدولية بدون + وبدون الصفر، مثال: "966501234567"
  email: "info@example.com",  // البريد الإلكتروني
};

/* ===== من هنا وتحت مش محتاج تعدّل حاجة ===== */
window.__siteReady = true;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ar = (n) => Number(n).toLocaleString("ar-SA");

/* ---------- تعبئة بيانات التواصل ---------- */
$$("[data-phone]").forEach((a) => {
  a.textContent = CONFIG.phone;
  a.href = "tel:" + CONFIG.phone.replace(/[^\d+]/g, "");
});
$$("[data-whatsapp]").forEach((a) => {
  a.href = "https://wa.me/" + CONFIG.whatsapp.replace(/\D/g, "");
  if (!a.classList.contains("wa-float")) a.textContent = CONFIG.phone;
});
$$("[data-email]").forEach((a) => {
  a.textContent = CONFIG.email;
  a.href = "mailto:" + CONFIG.email;
});
$("#year").textContent = new Date().getFullYear();

/* ---------- القائمة في الجوال ---------- */
const header = $("#header");
const nav = $("#nav");
const burger = $("#burger");
function setMenu(open) {
  nav.classList.toggle("open", open);
  header.classList.toggle("menu-open", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
}
burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
$$("a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

/* ---------- ظهور العناصر مع السكرول ---------- */
$$("[data-reveal]").forEach((el) => {
  const sibs = $$(":scope > [data-reveal]", el.parentElement);
  el.style.setProperty("--d", Math.min(sibs.indexOf(el), 6) * 0.09 + "s");
});
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add("in");
    if (en.target.classList.contains("project")) fillProgress(en.target);
    if (en.target.classList.contains("stats")) runCounters(en.target);
    revealObs.unobserve(en.target);
  });
}, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
$$("[data-reveal]").forEach((el) => revealObs.observe(el));

/* ---------- العدّادات ---------- */
function runCounters(box) {
  $$("[data-count]", box).forEach((el) => {
    const end = +el.dataset.count;
    const suffix = el.dataset.suffix || "";
    if (reduced) { el.textContent = ar(end) + suffix; return; }
    const t0 = performance.now();
    const step = (t) => {
      const p = clamp((t - t0) / 1600, 0, 1);
      el.textContent = ar(Math.round(end * (1 - Math.pow(1 - p, 3)))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

/* ---------- المشاريع: التواريخ والمدة والحالة ---------- */
const dateFmt = new Intl.DateTimeFormat("ar-SA-u-ca-gregory", { day: "numeric", month: "long", year: "numeric" });
const parseDate = (s) => { const [y, m, d] = (s || "").split("-").map(Number); return y ? new Date(y, (m || 1) - 1, d || 1) : null; };

function count(n, one, two, few, many) {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return ar(n) + " " + few;
  return ar(n) + " " + many;
}
function duration(a, b) {
  let months = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  let days = b.getDate() - a.getDate();
  if (days < 0) { months--; days += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); }
  const years = Math.floor(months / 12);
  months %= 12;
  const parts = [];
  if (years) parts.push(count(years, "سنة", "سنتان", "سنوات", "سنة"));
  if (months) parts.push(count(months, "شهر", "شهران", "أشهر", "شهرًا"));
  if (days) parts.push(count(days, "يوم", "يومان", "أيام", "يومًا"));
  return parts.join(" و") || "يوم واحد";
}

const today = new Date();
const projects = $$(".project");
projects.forEach((p) => {
  const start = parseDate(p.dataset.start);
  const end = parseDate(p.dataset.end);
  if (!start || !end) return;
  $('[data-f="start"]', p).textContent = dateFmt.format(start);
  $('[data-f="end"]', p).textContent = dateFmt.format(end);
  $('[data-f="duration"]', p).textContent = duration(start, end);

  const done = today > end;
  const pct = done ? 100 : Math.round(clamp((today - start) / (end - start), 0, 1) * 100);
  p.dataset.state = done ? "done" : "ongoing";
  p.dataset.pct = pct;
  p.classList.toggle("ongoing", !done);
  const badge = $(".status", p);
  badge.textContent = done ? "مكتمل" : "قيد التنفيذ · " + ar(pct) + "٪";
  badge.classList.toggle("ongoing", !done);
});
function fillProgress(p) {
  const bar = $(".progress span", p);
  if (bar) setTimeout(() => (bar.style.width = (p.dataset.pct || 0) + "%"), 250);
}

/* فلترة المشاريع */
const counts = { all: projects.length, done: 0, ongoing: 0 };
projects.forEach((p) => { if (p.dataset.state) counts[p.dataset.state]++; });
$$("[data-count-for]").forEach((s) => (s.textContent = ar(counts[s.dataset.countFor])));
$$(".filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    $$(".filter").forEach((b) => { b.classList.toggle("active", b === btn); b.setAttribute("aria-selected", b === btn); });
    const f = btn.dataset.filter;
    projects.forEach((p) => {
      const show = f === "all" || p.dataset.state === f;
      p.hidden = !show;
      if (show) { p.classList.add("in"); fillProgress(p); }
    });
    if (pinOn) setupFeatured();
  });
});

/* ---------- أشهر المشاريع: سكرول أفقي مثبّت ---------- */
const featured = $("#featured");
const fTrack = $("#featuredTrack");
const fViewport = $(".featured-viewport");
const fBar = $("#featuredBar");
const fCount = $("#featuredCount");
let pinOn = false;
let fDist = 0;

function setupFeatured() {
  pinOn = window.innerWidth >= 900 && window.innerHeight >= 560 && !reduced;
  document.documentElement.classList.toggle("pin-on", pinOn);
  fTrack.style.transform = "";
  if (pinOn) {
    fDist = Math.max(0, fTrack.scrollWidth - document.documentElement.clientWidth);
    featured.style.height = window.innerHeight + fDist + "px";
  } else {
    fDist = 0;
    featured.style.height = "";
  }
  updateFeatured();
}
function updateFeatured() {
  let p = 0;
  if (pinOn && fDist > 0) {
    p = clamp(-featured.getBoundingClientRect().top / fDist, 0, 1);
    fTrack.style.transform = `translate3d(${p * fDist}px,0,0)`;
  } else {
    const max = fViewport.scrollWidth - fViewport.clientWidth;
    p = max > 0 ? clamp(Math.abs(fViewport.scrollLeft) / max, 0, 1) : 0;
  }
  const n = fTrack.children.length;
  fBar.style.transform = `scaleX(${Math.max(p, 1 / n)})`;
  fCount.textContent = ar(Math.min(n, Math.round(p * (n - 1)) + 1)) + " / " + ar(n);
}
fViewport.addEventListener("scroll", () => { if (!pinOn) updateFeatured(); }, { passive: true });

/* ---------- الشريط المتحرك ---------- */
const marquee = $("#marquee");
const originals = [...marquee.children].slice(0, marquee.children.length / 2);
let unit = 1;
function measureMarquee() {
  const kids = marquee.children;
  unit = Math.abs(kids[originals.length].offsetLeft - kids[0].offsetLeft) || 1;
  while (marquee.scrollWidth < unit + window.innerWidth * 1.5) {
    originals.forEach((c) => marquee.appendChild(c.cloneNode(true)));
  }
}
measureMarquee();
let mx = 0;

/* ---------- كل حركات السكرول في مكان واحد ---------- */
const stemFill = $(".stem-fill");
const stemBud = $(".stem-bud");
const topbar = $(".topbar span");
const toTop = $("#toTop");
const parallax = $$("[data-parallax]");
const navLinks = $$('.nav a[href^="#"]:not(.btn)');
const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
let lastY = window.scrollY;
let velocity = 0;

function onScrollFrame() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const p = max > 0 ? clamp(y / max, 0, 1) : 0;
  velocity = y - lastY;
  lastY = y;

  header.classList.toggle("scrolled", y > 20);
  toTop.classList.toggle("show", y > 700);

  // ساق النبتة + الشريط العلوي
  stemFill.style.transform = `scaleY(${p})`;
  stemBud.style.top = p * 100 + "%";
  stemBud.style.setProperty("--rot", clamp(velocity * 1.5, -35, 35) + "deg");
  topbar.style.transform = `scaleX(${p})`;
  const fr = featured.getBoundingClientRect();
  $(".stem").classList.toggle("dim", fr.top < window.innerHeight * 0.5 && fr.bottom > window.innerHeight * 0.5);

  // حركة صورة الواجهة
  if (!reduced && y < window.innerHeight * 1.2) {
    parallax.forEach((el) => (el.style.transform = `translate3d(0, ${y * +el.dataset.parallax}px, 0)`));
  }

  // تحديد القسم الحالي في القائمة
  let current = null;
  sections.forEach((s) => { if (s.getBoundingClientRect().top <= window.innerHeight * 0.35) current = s; });
  navLinks.forEach((a) => a.classList.toggle("active", current && a.getAttribute("href") === "#" + current.id));

  updateFeatured();
}

let ticking = false;
window.addEventListener("scroll", () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { onScrollFrame(); ticking = false; });
}, { passive: true });

// الشريط يتحرك ببطء ويسرع مع سرعة السكرول
if (!reduced) {
  let boost = 0;
  (function loop() {
    boost += (Math.abs(velocity) * 0.6 - boost) * 0.08;
    velocity *= 0.9;
    mx = (mx + 0.5 + boost) % unit;
    marquee.style.transform = `translate3d(${mx}px,0,0)`;
    stemBud.style.setProperty("--rot", clamp(velocity * 1.5, -35, 35) + "deg");
    requestAnimationFrame(loop);
  })();
}

toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));

let resizeT;
window.addEventListener("resize", () => {
  clearTimeout(resizeT);
  resizeT = setTimeout(() => { measureMarquee(); setupFeatured(); onScrollFrame(); }, 150);
});
window.addEventListener("load", () => { measureMarquee(); setupFeatured(); onScrollFrame(); });
setupFeatured();
onScrollFrame();

/* ---------- نموذج التواصل (يفتح واتساب برسالة جاهزة) ---------- */
const form = $("#contactForm");
const note = $("#formNote");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = form.name.value.trim();
  const phone = form.phone.value.trim();
  $$(".field", form).forEach((f) => f.classList.remove("error"));

  if (!name || phone.replace(/\D/g, "").length < 9) {
    if (!name) form.name.closest(".field").classList.add("error");
    if (phone.replace(/\D/g, "").length < 9) form.phone.closest(".field").classList.add("error");
    note.textContent = "اكتب اسمك ورقم جوال صحيح (٩ أرقام على الأقل) ثم اضغط إرسال.";
    note.classList.add("error");
    return;
  }

  const msg =
    "السلام عليكم، أرغب في طلب خدمة من مؤسسة مشاتل الخرج\n" +
    "الاسم: " + name + "\n" +
    "الجوال: " + phone + "\n" +
    "الخدمة: " + form.service.value + "\n" +
    (form.message.value.trim() ? "التفاصيل: " + form.message.value.trim() : "");
  const url = "https://wa.me/" + CONFIG.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent(msg);
  const win = window.open(url, "_blank");
  if (win) win.opener = null;
  else window.location.href = url;

  note.textContent = "تم تجهيز رسالتك في واتساب، اضغط إرسال هناك لإكمال الطلب.";
  note.classList.remove("error");
  form.reset();
});