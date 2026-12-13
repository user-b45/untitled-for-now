// Minimal options page template: load, edit, save, and a theme switch.
const $ = (id) => document.getElementById(id);

const KEY = "optionsSettings";
const THEME_KEY = "optionsUiPreferences";

const defaults = { enabled: true, secondary: false, label: "", amount: 10 };

// chrome.storage in a real extension; localStorage when the page is opened
// straight from disk during development.
const store = {
  async get(key) {
    if (globalThis.chrome?.storage?.local) return (await chrome.storage.local.get(key))[key];
    try { return JSON.parse(localStorage.getItem(key)); } catch { return undefined; }
  },
  async set(key, value) {
    if (globalThis.chrome?.storage?.local) return chrome.storage.local.set({ [key]: value });
    localStorage.setItem(key, JSON.stringify(value));
  },
};

function render(settings) {
  $("enabled").checked = settings.enabled;
  $("secondary").checked = settings.secondary;
  $("label").value = settings.label;
  $("amount").value = settings.amount;
}

function readForm() {
  return {
    enabled: $("enabled").checked,
    secondary: $("secondary").checked,
    label: $("label").value.trim(),
    amount: Number($("amount").value) || 0,
  };
}

function notify(message) {
  const status = $("status");
  status.textContent = message;
  status.hidden = !message;
}

(async () => {
  render({ ...defaults, ...(await store.get(KEY)) });
  $("theme").value = document.documentElement.dataset.theme;

  $("save").addEventListener("click", async () => {
    await store.set(KEY, readForm());
    notify("Saved");
  });

  $("theme").addEventListener("change", (event) => {
    document.documentElement.dataset.theme = event.target.value;
    localStorage.setItem(THEME_KEY, JSON.stringify({ theme: event.target.value }));
  });
})();
