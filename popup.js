const DEFAULT_SETTINGS = {
  enabled: true,
  fontSize: 18,
  lineHeight: 1.6,
  letterSpacing: 0.05,
  theme: "offwhite",
  fontKey: "dyslexie"   // default font, matches first option
};

document.addEventListener("DOMContentLoaded", () => {
  const enabledEl = document.getElementById("enabled");
  const fontSizeEl = document.getElementById("fontSize");
  const lineHeightEl = document.getElementById("lineHeight");
  const letterSpacingEl = document.getElementById("letterSpacing");
  const themeEl = document.getElementById("theme");
  const fontSelectEl = document.getElementById("fontSelect");
  const resetBtn = document.getElementById("reset");
  const applyBtn = document.getElementById("applyBtn");

  function applyToActiveTab(settings) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs.length) return;
      chrome.tabs.sendMessage(tabs[0].id, {
        type: "APPLY_DYSLEXIA_SETTINGS",
        settings
      });
    });
  }

  function loadSettings() {
    chrome.storage.sync.get(DEFAULT_SETTINGS, (settings) => {
      enabledEl.checked = settings.enabled;
      fontSizeEl.value = settings.fontSize;
      lineHeightEl.value = settings.lineHeight;
      letterSpacingEl.value = settings.letterSpacing;
      themeEl.value = settings.theme;
      fontSelectEl.value = settings.fontKey;

      // Apply once when popup opens
      applyToActiveTab(settings);
    });
  }

  function saveSettings() {
    const settings = {
      enabled: enabledEl.checked,
      fontSize: Number(fontSizeEl.value),
      lineHeight: Number(lineHeightEl.value),
      letterSpacing: Number(letterSpacingEl.value),
      theme: themeEl.value,
      fontKey: fontSelectEl.value
    };

    chrome.storage.sync.set(settings, () => {
      applyToActiveTab(settings);
    });
  }

  // Live update on change
  enabledEl.addEventListener("change", saveSettings);
  fontSizeEl.addEventListener("input", saveSettings);
  lineHeightEl.addEventListener("input", saveSettings);
  letterSpacingEl.addEventListener("input", saveSettings);
  themeEl.addEventListener("change", saveSettings);
  fontSelectEl.addEventListener("change", saveSettings);

  // Apply button (extra, if user wants to press something)
  applyBtn.addEventListener("click", saveSettings);

  resetBtn.addEventListener("click", () => {
    enabledEl.checked = DEFAULT_SETTINGS.enabled;
    fontSizeEl.value = DEFAULT_SETTINGS.fontSize;
    lineHeightEl.value = DEFAULT_SETTINGS.lineHeight;
    letterSpacingEl.value = DEFAULT_SETTINGS.letterSpacing;
    themeEl.value = DEFAULT_SETTINGS.theme;
    fontSelectEl.value = DEFAULT_SETTINGS.fontKey;
    saveSettings();
  });

  loadSettings();
});
