// appearance.js — 3-Theme Engine (Neo x Liquid [default], Liquid Glass, Neo-Brutalism) + 15s Video Background
import { initLiquid, refreshLenses } from "../liquid.js";
import { translations } from "../../i18n/index.js";
import { showToast } from "../../utils/index.js";
import { currentLang, darkModeToggle } from "../core.js";
import { syncSettingToNative } from "./nativeSync.js";

const DEFAULT_BG_VIDEO = "assets/bg-loop.mp4";
const BG_VIDEO_MAX_SEC = 15;
const BG_VIDEO_DB_NAME = "donwl_team_media_db";
const BG_VIDEO_STORE = "bg_assets";
const BG_VIDEO_KEY = "custom_bg_video";

let customVideoObjectUrl = null;

function openVideoDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(BG_VIDEO_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(BG_VIDEO_STORE)) {
        db.createObjectStore(BG_VIDEO_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveCustomBgVideo(blob, fileName) {
  const db = await openVideoDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(BG_VIDEO_STORE, "readwrite");
    tx.objectStore(BG_VIDEO_STORE).put({ blob, fileName }, BG_VIDEO_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function loadCustomBgVideo() {
  try {
    const db = await openVideoDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(BG_VIDEO_STORE, "readonly");
      const req = tx.objectStore(BG_VIDEO_STORE).get(BG_VIDEO_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function clearCustomBgVideo() {
  try {
    const db = await openVideoDb();
    await new Promise((resolve) => {
      const tx = db.transaction(BG_VIDEO_STORE, "readwrite");
      tx.objectStore(BG_VIDEO_STORE).delete(BG_VIDEO_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch (_) {}
}

export function normalizeThemeMode(raw) {
  if (raw === "neo" || raw === "off") return "neo";
  if (raw === "liquid") return "liquid";
  return "neo-liquid";
}

function switchInstant(fn) {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  fn();
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      root.classList.remove("theme-switching");
    });
  });
}

export function applyColorAccent() {
  const accent = localStorage.getItem("cahy144hz_accent") || "default";
  if (accent === "default") {
    document.documentElement.removeAttribute("data-accent");
  } else {
    document.documentElement.setAttribute("data-accent", accent);
  }
  document.documentElement.style.removeProperty("--primary");
  document.querySelectorAll(".palette-card[data-accent]").forEach((card) => {
    card.classList.toggle("active", card.dataset.accent === accent);
  });
}

export function applyFont() {
  if (!document.body) return;
  const font = localStorage.getItem("cahy144hz_font") || "display";
  document.body.className = (document.body.className || "").replace(
    /\bfont-\S+/g,
    "",
  );
  document.body.classList.add(`font-${font}`);
}

export function applyAnimSpeed() {
  if (!document.body) return;
  const speed = localStorage.getItem("cahy144hz_anim_speed") || "normal";
  document.body.classList.remove(
    "anim-off",
    "anim-slow",
    "anim-normal",
    "anim-fast",
  );
  document.body.classList.add(`anim-${speed}`);
}

export function applyTextSize() {
  const size = localStorage.getItem("cahy144hz_text_size") || "small";
  const fontSizeMap = { small: "14px", medium: "16px", large: "18px" };
  document.documentElement.style.fontSize = fontSizeMap[size] || "14px";
  document.body.classList.remove("text-small", "text-medium", "text-large");
  document.body.classList.add(`text-${size}`);
}

export function syncBgVideoState() {
  const video = document.getElementById("bgVideoLoop");
  if (!video || !document.body) return;

  const mode = normalizeThemeMode(localStorage.getItem("cahy144hz_glassmorphism"));
  const isVideoAllowed = mode === "neo-liquid" || mode === "liquid";
  const isVideoEnabled = localStorage.getItem("cahy144hz_bg_video_enabled") !== "false";

  document.body.classList.toggle("bg-video-off", !isVideoAllowed || !isVideoEnabled);

  if (isVideoAllowed && isVideoEnabled) {
    video.classList.remove("hidden");
    video.muted = true;
    const p = video.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  } else {
    video.pause();
    video.classList.add("hidden");
  }
}

export function applyGlassmorphism() {
  if (!document.body) return;
  const mode = normalizeThemeMode(localStorage.getItem("cahy144hz_glassmorphism"));
  localStorage.setItem("cahy144hz_glassmorphism", mode);

  document.body.classList.remove(
    "glass-off",
    "glass-subtle",
    "glass-deep",
    "glass-liquid",
    "theme-neo",
    "theme-liquid",
    "theme-neo-liquid",
  );
  document.body.classList.add(`theme-${mode}`);

  if (mode === "liquid") {
    document.body.classList.add("glass-liquid");
    initLiquid();
  } else if (mode === "neo-liquid") {
    document.body.classList.add("glass-deep");
  } else {
    document.body.classList.add("glass-off");
  }

  syncBgVideoState();
}

export function applyUiCorner() {
  if (!document.body) return;
  const corner = localStorage.getItem("cahy144hz_ui_corner") || "modern";
  document.body.classList.remove(
    "corner-sharp",
    "corner-modern",
    "corner-round",
  );
  document.body.classList.add(`corner-${corner}`);
  refreshLenses();
}

function setClassicNav(on) {
  document.body.classList.toggle("nav-classic", on);
  const pasteBtn = document.getElementById("pasteBtn");
  const downloadBtn = document.getElementById("downloadBtn");
  const clearBtn = document.getElementById("clearBtn");
  const fabActions = document.querySelector(".donwl-team-fab-actions");
  if (!pasteBtn || !downloadBtn || !clearBtn || !fabActions) return;
  if (on) {
    clearBtn.before(pasteBtn);
    document.querySelector("#homePage .input-section")?.append(downloadBtn);
  } else {
    fabActions.append(pasteBtn, downloadBtn);
  }
  pasteBtn.classList.toggle("donwl-team-fab-tonal", !on);
  pasteBtn.classList.toggle("input-action-btn", on);
  downloadBtn.classList.toggle("donwl-team-fab-primary", !on);
}

async function initBgVideoControls() {
  const video = document.getElementById("bgVideoLoop");
  const toggle = document.getElementById("bgVideoToggle");
  const uploadBtn = document.getElementById("uploadBgVideoBtn");
  const resetBtn = document.getElementById("resetBgVideoBtn");
  const fileInput = document.getElementById("bgVideoFileInput");
  const statusLabel = document.getElementById("bgVideoStatus");

  if (video) {
    // Enforce 15-second seamless loop
    video.addEventListener("timeupdate", () => {
      if (video.currentTime >= BG_VIDEO_MAX_SEC) {
        video.currentTime = 0;
        if (!video.paused) {
          const p = video.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        }
      }
    });

    const saved = await loadCustomBgVideo();
    if (saved?.blob) {
      if (customVideoObjectUrl) URL.revokeObjectURL(customVideoObjectUrl);
      customVideoObjectUrl = URL.createObjectURL(saved.blob);
      video.src = customVideoObjectUrl;
      if (statusLabel) {
        statusLabel.textContent = saved.fileName || "Video Kustom Aktif";
      }
    } else {
      video.src = DEFAULT_BG_VIDEO;
      if (statusLabel) {
        statusLabel.textContent = "Default (15 detik loop)";
      }
    }
  }

  if (toggle) {
    toggle.checked = localStorage.getItem("cahy144hz_bg_video_enabled") !== "false";
    toggle.addEventListener("change", (e) => {
      localStorage.setItem("cahy144hz_bg_video_enabled", String(e.target.checked));
      syncBgVideoState();
    });
  }

  uploadBtn?.addEventListener("click", () => {
    fileInput?.click();
  });

  fileInput?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file || !video) return;
    try {
      await saveCustomBgVideo(file, file.name);
      if (customVideoObjectUrl) URL.revokeObjectURL(customVideoObjectUrl);
      customVideoObjectUrl = URL.createObjectURL(file);
      video.src = customVideoObjectUrl;
      video.currentTime = 0;
      localStorage.setItem("cahy144hz_bg_video_enabled", "true");
      if (toggle) toggle.checked = true;
      syncBgVideoState();
      if (statusLabel) statusLabel.textContent = file.name;
      const lang = translations[currentLang] || translations.id;
      showToast(lang["toast-bg-video-updated"] || "Video latar kustom diterapkan!");
    } catch (err) {
      showToast(err?.message || "Gagal memuat video");
    } finally {
      fileInput.value = "";
    }
  });

  resetBtn?.addEventListener("click", async () => {
    await clearCustomBgVideo();
    if (customVideoObjectUrl) {
      URL.revokeObjectURL(customVideoObjectUrl);
      customVideoObjectUrl = null;
    }
    if (video) {
      video.src = DEFAULT_BG_VIDEO;
      video.currentTime = 0;
    }
    localStorage.setItem("cahy144hz_bg_video_enabled", "true");
    if (toggle) toggle.checked = true;
    syncBgVideoState();
    if (statusLabel) statusLabel.textContent = "Default (15 detik loop)";
    const lang = translations[currentLang] || translations.id;
    showToast(lang["toast-bg-video-reset"] || "Video latar dikembalikan ke default");
  });
}

export function initAppearance() {
  // 1. Dark/Light Theme initialization
  const savedTheme = localStorage.getItem("cahy144hz_theme") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
  if (darkModeToggle) darkModeToggle.checked = savedTheme === "dark";

  darkModeToggle?.addEventListener("change", (e) => {
    const theme = e.target.checked ? "dark" : "light";
    switchInstant(() => {
      document.documentElement.setAttribute("data-theme", theme);
      localStorage.setItem("cahy144hz_theme", theme);
      syncSettingToNative("cahy144hz_theme", theme);
      applyColorAccent();
    });
    const lang = translations[currentLang] || translations.id;
    showToast(
      e.target.checked
        ? lang["toast-darkmode-on"] || "Mode gelap aktif"
        : lang["toast-darkmode-off"] || "Mode terang aktif",
    );
  });

  // 1b. Color palette cards initialization
  document.querySelectorAll(".palette-card[data-accent]").forEach((card) => {
    card.addEventListener("click", () => {
      const accent = card.dataset.accent || "default";
      localStorage.setItem("cahy144hz_accent", accent);
      syncSettingToNative("cahy144hz_accent", accent);
      switchInstant(() => applyColorAccent());
    });
  });

  // 2. Compact mode initialization
  const compactModeToggle = document.getElementById("compactModeToggle");
  if (compactModeToggle) {
    compactModeToggle.checked =
      localStorage.getItem("cahy144hz_compact_mode") === "true";
    if (compactModeToggle.checked) document.body.classList.add("compact-mode");
    compactModeToggle.addEventListener("change", (e) => {
      localStorage.setItem("cahy144hz_compact_mode", e.target.checked);
      document.body.classList.toggle("compact-mode", e.target.checked);
      const lang = translations[currentLang] || translations.id;
      showToast(
        e.target.checked
          ? lang["toast-compact-on"] || "Mode ringkas aktif"
          : lang["toast-compact-off"] || "Mode ringkas nonaktif",
      );
    });
  }

  // 2b. Classic bottom navbar (default enabled for floating pill nav)
  const classicNavToggle = document.getElementById("classicNavToggle");
  const isClassicNav = localStorage.getItem("cahy144hz_classic_nav") !== "false";
  setClassicNav(isClassicNav);
  if (classicNavToggle) {
    classicNavToggle.checked = isClassicNav;
    classicNavToggle.addEventListener("change", (e) => {
      localStorage.setItem("cahy144hz_classic_nav", e.target.checked);
      setClassicNav(e.target.checked);
    });
  }

  // 3. Apply active visual presets & 15s video background
  applyColorAccent();
  applyFont();
  applyAnimSpeed();
  applyTextSize();
  applyGlassmorphism();
  applyUiCorner();
  initBgVideoControls();
}
