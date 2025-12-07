(function () {
  const STYLE_ID = "dyslexia-helper-styles";

  // Map logical keys to actual font-family stacks
  const FONT_MAP = {
    system: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    arial: 'Arial, sans-serif',
    helvetica: 'Helvetica, Arial, sans-serif',
    'comic-sans': '"Comic Sans MS", "Comic Sans", cursive',
    verdana: 'Verdana, Geneva, sans-serif',
    'century-gothic': '"Century Gothic", CenturyGothic, AppleGothic, sans-serif',
    tahoma: 'Tahoma, Geneva, sans-serif',
    calibri: 'Calibri, "Segoe UI", sans-serif',
    'open-sans': '"Open Sans", Arial, sans-serif',
    dyslexie: '"Dyslexie", Arial, sans-serif'
  };

  const DEFAULT_SETTINGS = {
    enabled: true,
    fontSize: 18,
    lineHeight: 1.6,
    letterSpacing: 0.05,
    theme: "offwhite",
    fontKey: "dyslexie"
  };

  // Keep the latest settings so speech feature can use them
  let currentSettings = { ...DEFAULT_SETTINGS };

  function getThemeColors(theme) {
    switch (theme) {
      case "cream":
        return { bg: "#f8f1dd", fg: "#222222" };
      case "dark":
        return { bg: "#1e1e1e", fg: "#f3f3f3" };
      case "offwhite":
      default:
        return { bg: "#f5f2e9", fg: "#222222" };
    }
  }

  function removeStyles() {
    const styleEl = document.getElementById(STYLE_ID);
    if (styleEl) {
      styleEl.remove();
    }
  }

  function applyStyles(settings) {
    // remember latest settings
    currentSettings = { ...currentSettings, ...settings };

    removeStyles();

    if (!currentSettings.enabled) return;

    const { bg, fg } = getThemeColors(currentSettings.theme);
    const fontFamily = FONT_MAP[currentSettings.fontKey] || FONT_MAP.system;

    const style = document.createElement("style");
    style.id = STYLE_ID;

    style.textContent = `
      body, p, span, li, a, input, textarea, button {
        font-family: ${fontFamily} !important;
      }

      body {
        background-color: ${bg} !important;
        color: ${fg} !important;
      }

      p, li {
        font-size: ${currentSettings.fontSize}px !important;
        line-height: ${currentSettings.lineHeight} !important;
        letter-spacing: ${currentSettings.letterSpacing}em !important;
        word-spacing: 0.12em !important;
        text-align: left !important;
        max-width: 70ch;
      }

      a {
        text-decoration: underline !important;
      }
    `;

    document.head.appendChild(style);
  }

  // 🔊 Speak selected text when user highlights with mouse
  function handleSelectionSpeak() {
    // Only work when extension is enabled
    if (!currentSettings.enabled) return;
    if (!("speechSynthesis" in window)) return; // browser doesn't support TTS

    const selection = window.getSelection();
    if (!selection) return;

    const text = selection.toString().trim();
    // Ignore tiny / accidental selections
    if (!text || text.length < 2) return;

    // Stop any previous speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9; 
    utterance.pitch = 1.0;
    utterance.lang = "en-IN";

    window.speechSynthesis.speak(utterance);
  }
  chrome.storage.sync.get(DEFAULT_SETTINGS, (settings) => {
    applyStyles(settings);
  });

  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === "APPLY_DYSLEXIA_SETTINGS" && message.settings) {
      applyStyles(message.settings);
    }
  });
  document.addEventListener("mouseup", handleSelectionSpeak);
})();
