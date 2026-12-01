import { themes } from "./state.js";
import { getWeatherIcon, FALLBACK_ICON, formatWeekday, formatHour, nextHours, lastHours } from "./utils.js";

const bgContainer = document.getElementById("bg-container");
const triggerIcon = document.getElementById("theme-trigger-icon");
const triggerLabel = document.getElementById("time-label");
const menu = document.getElementById("theme-menu");
const options = menu.querySelectorAll("[data-theme]");
const TONE_CLASSES = ["theme-switcher-black", "theme-switcher-white"];
const TONE_SELECTOR = TONE_CLASSES.map((c) => "." + c).join(",");

export const dom = {
  switcher: document.getElementById("theme-switcher"),
  trigger: document.getElementById("theme-trigger"),
  menu: document.getElementById("theme-menu"),
  searchForm: document.getElementById("search-form"),
  searchInput: document.getElementById("input-search"),
  refresh: document.getElementById("theme-refresh"),
  cardBig: document.getElementById("theme-cardbig"),
};

export function preloadBackgrounds() {
  Object.values(themes).forEach(({ bg }) => {
    new Image().src = bg;
  });
}

export function isMenuOpen() {
  return dom.trigger.getAttribute("aria-expanded") === "true";
}

export function setMenuOpen(open) {
  dom.menu.classList.toggle("hidden", !open);
  dom.menu.classList.toggle("flex", open);
  dom.trigger.setAttribute("aria-expanded", String(open));
}

function setTone(el, tone) {
  el.classList.remove(...TONE_CLASSES);
  el.classList.add(tone);
}

function currentTone() {
  return themes[document.documentElement.dataset.theme]?.tone ?? TONE_CLASSES[0];
}

export function applyTheme(theme) {
  const t = themes[theme];
  if (!t) return;

  document.querySelectorAll(TONE_SELECTOR).forEach((el) => setTone(el, t.tone));

  bgContainer.style.backgroundImage = `url("${t.bg}")`;
  document.documentElement.dataset.theme = theme;
  triggerIcon.src = t.bg;
  triggerLabel.textContent = t.label;
  dom.trigger.setAttribute("aria-label", `Theme: ${theme}`);

  options.forEach((opt) => {
    opt.setAttribute("aria-checked", String(opt.dataset.theme === theme));
  });
}

export function initForecastScroll() {
  document.querySelectorAll("[data-scroller]").forEach(initScroller);
}

function initScroller(scroller) {
  let isDown = false;
  let moved = false;
  let startX = 0;
  let startScroll = 0;

  scroller.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    isDown = true;
    moved = false;
    startX = e.clientX;
    startScroll = scroller.scrollLeft;
  });

  scroller.addEventListener("pointermove", (e) => {
    if (!isDown) return;
    const dx = e.clientX - startX;

    if (!moved && Math.abs(dx) > 5) {
      moved = true;
      scroller.style.scrollSnapType = "none";
      scroller.style.scrollBehavior = "auto";
      scroller.style.cursor = "grabbing";
      scroller.setPointerCapture(e.pointerId);
    }
    if (moved) scroller.scrollLeft = startScroll - dx;
  });

  function endDrag(e) {
    if (!isDown) return;
    isDown = false;
    if (!moved) return;
    scroller.style.scrollSnapType = "";
    scroller.style.scrollBehavior = "";
    scroller.style.cursor = "";
    scroller.releasePointerCapture(e.pointerId);
  }
  scroller.addEventListener("pointerup", endDrag);
  scroller.addEventListener("pointercancel", endDrag);
}

//FUNCTION CALL API DATA
function setField(name, value, root = document) {
  root.querySelectorAll(`[data-field="${name}"]`).forEach((el) => (el.textContent = value));
}

function setIcon(name, iconId, alt = "", root = document) {
  root.querySelectorAll(`img[data-field="${name}"]`).forEach((img) => {
    img.onerror = () => {
      img.onerror = null;
      img.src = getWeatherIcon(FALLBACK_ICON);
    };
    img.src = getWeatherIcon(iconId);
    img.alt = alt;
  });
}

export function renderCardBig(w) {
  setField("city", w.city);
  setIcon("icon", w.current.icon, w.current.conditions);
  setField("temp", `${Math.round(w.current.temp)}°`);
  setField("conditions", w.current.conditions);
  setField("humidity", `Humidity: ${Math.round(w.current.humidity)}%`);
  setField("cloudcover", `Cloudiness: ${Math.round(w.current.cloudcover)}%`);
  setField("windspeed", `Windspeed: ${Math.round(w.current.windspeed)}Km/h`);
  setField("precipprob", `Rain: ${Math.round(w.current.precipprob)}%`);
  setField("pressure", `Pressure: ${Math.round(w.current.pressure)}mb`);
  setField("uvindex", `UV Index: ${Math.round(w.current.uvindex)}`);
  setField("error", "");
  setStatus("success");
}

const num = (v) => (Number.isFinite(v) ? Math.round(v) : "--");

export function renderForecastDays(days) {
  renderCards("forecast-days", "tpl-day", days, (card, day, i) => {
    setField("day-name", i === 0 ? "Today" : formatWeekday(day.date), card);
    setIcon("day-icon", day.icon, day.conditions, card);
    setField("day-temp", `${num(day.temp)}°`, card);
    setField("day-conditions", day.conditions ?? "--", card);
    setField("day-rain", `${num(day.rainChance)}%`, card);
  });
}

export function renderWeather(w) {
  renderCardBig(w);
  renderForecastDays(w.days);
  renderNext24(w);
  renderLast24(w, []);
}

function setStatus(status) {
  dom.cardBig.dataset.state = status;
  dom.cardBig.setAttribute("aria-busy", String(status === "loading"));
  dom.refresh.disabled = status === "loading";
}

export function renderLoading() {
  setStatus("loading");
}

export function renderError(message) {
  setField("error", message);
  setStatus("error");
}

function renderCards(listId, tplId, items, fill) {
  const list = document.getElementById(listId);
  const tpl = document.getElementById(tplId);
  if (!list || !tpl) return;

  const frag = document.createDocumentFragment();
  items.forEach((item, i) => {
    const card = tpl.content.firstElementChild.cloneNode(true);
    setTone(card, currentTone());
    fill(card, item, i);
    frag.appendChild(card);
  });

  list.replaceChildren(frag);
  list.scrollLeft = 0;
}

function fillHour(card, h, timeZone) {
  setField("hour-time", formatHour(h.epoch, timeZone), card);
  setIcon("hour-icon", h.icon, h.conditions, card);
  setField("hour-temp", `${num(h.temp)}°`, card);
  setField("hour-conditions", h.conditions ?? "--", card);
  setField("hour-rain", `${num(h.rainChance)}%`, card);
}

export function renderNext24(w) {
  const hours = nextHours(w.days, w.current.epoch);
  renderCards("forecast-next24", "tpl-hour", hours, (card, h) => fillHour(card, h, w.timezone));
}

export function renderLast24(w, yesterdayHours) {
  const hours = lastHours(yesterdayHours, w.days, w.current.epoch);
  renderCards("forecast-last24", "tpl-hour", hours, (card, h) => fillHour(card, h, w.timezone));
}
