import { getSavedTheme, saveTheme, getState, setState } from "./state.js";
import { themeFromHour } from "./utils.js";
import { dom, applyTheme, setMenuOpen, isMenuOpen, preloadBackgrounds, initForecastScroll, renderCardBig, renderError, renderLoading } from "./ui.js";
import { fetchWeather, getUserLocation, getPlaceName } from "./api.js";

function selectTheme(theme) {
  applyTheme(theme);
  saveTheme(theme);
}

dom.trigger.addEventListener("click", () => setMenuOpen(!isMenuOpen()));

dom.menu.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-theme]");
  if (!btn) return;
  selectTheme(btn.dataset.theme);
  setMenuOpen(false);
  dom.trigger.focus();
});

document.addEventListener("click", (e) => {
  if (!dom.switcher.contains(e.target)) setMenuOpen(false);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && isMenuOpen()) {
    setMenuOpen(false);
    dom.trigger.focus();
  }
});

/* API Testing with Loc 
fetchWeather("Tangerang")
  .then(console.log)
  .catch((err) => console.error(err.message));*/

let controller = null;

async function loadWeather(location, label = null) {
  if (controller) controller.abort();
  controller = new AbortController();

  setState({ location, label, status: "loading" });
  renderLoading();

  try {
    const weather = await fetchWeather(location, { signal: controller.signal });
    if (label) weather.city = label;
    setState({ weather, status: "success" });
    renderCardBig(weather);
  } catch (err) {
    if (err.name === "AbortError") return;
    setState({ status: "error", error: err.message });
    renderError(err.message);
  }
}

//Search
dom.searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const q = dom.searchInput.value.trim();
  if (q) loadWeather(q);
});

//Refresh
dom.refresh.addEventListener("click", () => {
  const { location, label } = getState();
  if (location) loadWeather(location, label);
});

//Load Location based on current location
async function init() {
  renderLoading();
  try {
    const { lat, lon } = await getUserLocation();
    const label = (await getPlaceName(lat, lon)) ?? "Current location";
    loadWeather(`${lat},${lon}`, label);
  } catch (err) {
    console.warn("Auto-detect gagal:", err.message);
    loadWeather("Jakarta");
  }
}
init();

preloadBackgrounds();
applyTheme(getSavedTheme() ?? themeFromHour());
initForecastScroll();
