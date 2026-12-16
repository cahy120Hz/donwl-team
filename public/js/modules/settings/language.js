// language.js — localization, dropdown select engine, navigation, reset, and support
import { translations } from "../../i18n/index.js";
import { showToast, previewSound, setUtilsState } from "../../utils/index.js";
import { setUIState, renderHistory } from "../../ui.js";
import { showConfirm } from "../modals.js";
import { onHistoryItemClick, onHistoryDeleteClick } from "../history.js";
import {
  APP_VERSION,
  currentLang,
  setCurrentLang,
  currentLangDisplay,
  openExternalUrl,
  reportBugBtn,
  platformVal,
} from "../core.js";
import { syncSettingToNative } from "./nativeSync.js";
import {
  applyColorAccent,
  applyFont,
  applyAnimSpeed,
  applyTextSize,
  applyGlassmorphism,
  applyUiCorner,
} from "./appearance.js";
import { updateDlStatsDisplay } from "./storage.js";

/**
 * Custom Select Dropdown Engine
 */
export function setupCustomSelect(selectId, storageKey, textId, menuId) {
  const select = document.getElementById(selectId);
  const text = document.getElementById(textId);
  const menu = document.getElementById(menuId);
  if (!select || !text || !menu) return;

  const defaultFallback =
    storageKey === "cahy144hz_prefer_server"
      ? "ask"
      : storageKey === "cahy144hz_font"
        ? "display"
        : storageKey === "cahy144hz_anim_speed"
          ? "normal"
          : storageKey === "cahy144hz_text_size"
            ? "small"
            : storageKey === "cahy144hz_glassmorphism"
              ? "neo-liquid"
              : storageKey === "cahy144hz_ui_corner"
                ? "sharp"
                : storageKey === "cahy144hz_sound_pack"
                  ? "chime"
                  : storageKey === "cahy144hz_concurrent"
                    ? "1"
                    : storageKey === "cahy144hz_overwrite"
                      ? "rename"
                      : storageKey === "cahy144hz_max_retry"
                        ? "3"
                        : storageKey === "cahy144hz_toast_dur"
                            ? "3"
                            : storageKey === "cahy144hz_batch_format"
                              ? "video"
                              : storageKey === "cahy144hz_lock_scope"
                                ? "both"
                                : storageKey === "cahy144hz_lang"
                                  ? currentLang
                                  : "default";
  const currentVal = localStorage.getItem(storageKey) || defaultFallback;

  // Update display on load
  const item =
    menu.querySelector(`[data-value="${currentVal}"]`) ||
    menu.querySelector(".dropdown-item");
  if (item) {
    text.textContent = item.textContent;
  }

  select.addEventListener("click", (e) => {
    e.stopPropagation();

    // Close other dropdowns
    document.querySelectorAll(".dropdown-menu").forEach((m) => {
      if (m !== menu) m.classList.add("hidden");
    });
    document.querySelectorAll(".settings-item").forEach((s) => {
      s.classList.remove("active-dropdown");
    });

    menu.classList.toggle("hidden");

    if (!menu.classList.contains("hidden")) {
      select.closest(".settings-item")?.classList.add("active-dropdown");
      menu.classList.remove("open-up");

      const selectRect = select.getBoundingClientRect();
      const menuRect = menu.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - selectRect.bottom - 16;
      const spaceAbove = selectRect.top - 16;

      // Flip upward only if overflowing bottom AND there is more space above
      if (menuRect.bottom > viewportHeight - 16 && spaceAbove > spaceBelow) {
        menu.classList.add("open-up");
      }

      // Ensure active item is visible in scrollable dropdown
      const activeVal = localStorage.getItem(storageKey) || defaultFallback;
      const activeItem = menu.querySelector(`[data-value="${activeVal}"]`);
      if (activeItem) {
        activeItem.scrollIntoView({ block: "nearest" });
      }
    } else {
      select.closest(".settings-item")?.classList.remove("active-dropdown");
      menu.classList.remove("open-up");
    }
  });

  menu.querySelectorAll(".dropdown-item").forEach((item) => {
    item.addEventListener("click", (e) => {
      e.stopPropagation();
      const val = item.getAttribute("data-value");
      localStorage.setItem(storageKey, val);
      syncSettingToNative(storageKey, val);
      text.textContent = item.textContent;
      menu.classList.add("hidden");
      menu.classList.remove("open-up");
      select.closest(".settings-item")?.classList.remove("active-dropdown");

      if (storageKey === "cahy144hz_accent") applyColorAccent();
      if (storageKey === "cahy144hz_font") applyFont();
      if (storageKey === "cahy144hz_lang") switchLanguage(val);
      if (storageKey === "cahy144hz_anim_speed") applyAnimSpeed();
      if (storageKey === "cahy144hz_text_size") applyTextSize();
      if (storageKey === "cahy144hz_glassmorphism") applyGlassmorphism();
      if (storageKey === "cahy144hz_ui_corner") applyUiCorner();
      if (storageKey === "cahy144hz_sound_pack") previewSound(val);

      if (storageKey === "cahy144hz_filename") {
        const customFilenameBox = document.getElementById("customFilenameBox");
        const customFilenameInput = document.getElementById("customFilenameInput");
        if (val === "custom") {
          customFilenameBox?.classList.remove("hidden");
          if (customFilenameInput) {
            customFilenameInput.value =
              localStorage.getItem("cahy144hz_filename_custom") ||
              "{platform}_{date}_{num}";
            customFilenameInput.focus();
          }
        } else {
          customFilenameBox?.classList.add("hidden");
        }
      }

      const labelText =
        select.closest(".settings-item")?.querySelector(".settings-title span")
          ?.textContent || "Setting";
      showToast(`${labelText}: ${item.textContent.trim()}`);
    });
  });
}

export function updateCustomSelectsUI() {
  const lang = translations[currentLang] || translations.en;

  const currentFilename = localStorage.getItem("cahy144hz_filename") || "title";
  const filenameText = document.getElementById("filenameText");
  if (filenameText)
    filenameText.textContent =
      lang[`filename-${currentFilename}`] || currentFilename;

  const customFilenameBox = document.getElementById("customFilenameBox");
  const customFilenameInput = document.getElementById("customFilenameInput");
  if (customFilenameBox && customFilenameInput) {
    if (currentFilename === "custom") {
      customFilenameBox.classList.remove("hidden");
      customFilenameInput.value =
        localStorage.getItem("cahy144hz_filename_custom") ||
        "{platform}_{date}_{num}";
    } else {
      customFilenameBox.classList.add("hidden");
    }
  }

  const currentUA = localStorage.getItem("cahy144hz_user_agent") || "default";
  const userAgentText = document.getElementById("userAgentText");
  if (userAgentText)
    userAgentText.textContent = lang[`ua-${currentUA}`] || currentUA;

  const currentTimeout = localStorage.getItem("cahy144hz_request_timeout") || "30";
  const requestTimeoutText = document.getElementById("requestTimeoutText");
  if (requestTimeoutText)
    requestTimeoutText.textContent =
      lang[`timeout-${currentTimeout}`] || `${currentTimeout}s`;

  const currentServer = localStorage.getItem("cahy144hz_prefer_server") || "ask";
  const preferServerText = document.getElementById("preferServerText");
  if (preferServerText)
    preferServerText.textContent =
      lang[`server-${currentServer}`] || currentServer;

  const currentFont = localStorage.getItem("cahy144hz_font") || "display";
  const fontText = document.getElementById("fontText");
  if (fontText)
    fontText.textContent =
      lang[`font-${currentFont}`] ||
      (currentFont === "default"
        ? lang["font-default"] || "Default"
        : currentFont);

  const currentLimit =
    localStorage.getItem("cahy144hz_history_limit") || "unlimited";
  const historyLimitText = document.getElementById("historyLimitText");
  if (historyLimitText)
    historyLimitText.textContent =
      lang[`history-${currentLimit}`] || currentLimit;

  const currentClearDays =
    localStorage.getItem("cahy144hz_auto_clear_days") || "off";
  const autoClearDaysText = document.getElementById("autoClearDaysText");
  if (autoClearDaysText)
    autoClearDaysText.textContent =
      lang[`days-${currentClearDays}`] || currentClearDays;

  const currentCacheDays =
    localStorage.getItem("cahy144hz_auto_clear_cache_days") || "off";
  const autoClearCacheDaysText = document.getElementById(
    "autoClearCacheDaysText",
  );
  if (autoClearCacheDaysText)
    autoClearCacheDaysText.textContent =
      lang[`days-${currentCacheDays}`] || currentCacheDays;

  const currentLock = localStorage.getItem("cahy144hz_lock_type") || "none";
  const lockTypeText = document.getElementById("lockTypeText");
  if (lockTypeText)
    lockTypeText.textContent = lang[`lock-type-${currentLock}`] || currentLock;

  const currentLockScope = localStorage.getItem("cahy144hz_lock_scope") || "both";
  const lockScopeText = document.getElementById("lockScopeText");
  if (lockScopeText)
    lockScopeText.textContent =
      lang[`lock-scope-${currentLockScope}`] || currentLockScope;

  const currentBatchPhoto =
    localStorage.getItem("cahy144hz_batch_photo_mode") || "all";
  const batchPhotoModeText = document.getElementById("batchPhotoModeText");
  if (batchPhotoModeText)
    batchPhotoModeText.textContent =
      lang[`batch-photo-${currentBatchPhoto}`] || currentBatchPhoto;

  const currentBatchFormat =
    localStorage.getItem("cahy144hz_batch_format") || "video";
  const batchFormatText = document.getElementById("batchFormatText");
  if (batchFormatText)
    batchFormatText.textContent =
      lang[`batch-format-${currentBatchFormat}`] || currentBatchFormat;

  const currentBackup = localStorage.getItem("cahy144hz_auto_backup") || "off";
  const autoBackupText = document.getElementById("autoBackupText");
  if (autoBackupText) {
    if (currentBackup === "off")
      autoBackupText.textContent = lang["backup-off"] || "Off";
    else if (currentBackup === "7")
      autoBackupText.textContent = lang["backup-weekly"] || "Weekly (7 Days)";
    else if (currentBackup === "30")
      autoBackupText.textContent =
        lang["backup-monthly"] || "Monthly (30 Days)";
  }

  const currentAnimSpeed = localStorage.getItem("cahy144hz_anim_speed") || "normal";
  const animSpeedText = document.getElementById("animSpeedText");
  if (animSpeedText)
    animSpeedText.textContent =
      lang[`anim-${currentAnimSpeed}`] || currentAnimSpeed;

  const currentTextSize = localStorage.getItem("cahy144hz_text_size") || "small";
  const textSizeText = document.getElementById("textSizeText");
  if (textSizeText)
    textSizeText.textContent =
      lang[`text-${currentTextSize}`] || currentTextSize;

  const currentConcurrent = localStorage.getItem("cahy144hz_concurrent") || "1";
  const concurrentText = document.getElementById("concurrentText");
  if (concurrentText)
    concurrentText.textContent =
      lang[`concurrent-${currentConcurrent}`] || currentConcurrent;

  const currentOverwrite = localStorage.getItem("cahy144hz_overwrite") || "rename";
  const overwriteText = document.getElementById("overwriteText");
  if (overwriteText)
    overwriteText.textContent =
      lang[`overwrite-${currentOverwrite}`] || currentOverwrite;

  const currentMaxRetry = localStorage.getItem("cahy144hz_max_retry") || "3";
  const maxRetryText = document.getElementById("maxRetryText");
  if (maxRetryText)
    maxRetryText.textContent =
      lang[`retry-${currentMaxRetry}`] || `${currentMaxRetry} Attempts`;


  const currentToastDur = localStorage.getItem("cahy144hz_toast_dur") || "3";
  const toastDurText = document.getElementById("toastDurText");
  if (toastDurText)
    toastDurText.textContent =
      lang[`toast-dur-${currentToastDur}`] || `${currentToastDur}s`;

  const rawGlass = localStorage.getItem("cahy144hz_glassmorphism") || "neo-liquid";
  const currentGlass = rawGlass === "off" ? "neo" : rawGlass === "liquid" ? "liquid" : "neo-liquid";
  const glassText = document.getElementById("glassText");
  if (glassText)
    glassText.textContent = lang[`glass-${currentGlass}`] || currentGlass;

  const currentCorner = localStorage.getItem("cahy144hz_ui_corner") || "sharp";
  const cornerText = document.getElementById("cornerText");
  if (cornerText)
    cornerText.textContent = lang[`corner-${currentCorner}`] || currentCorner;

  const currentSoundPack = localStorage.getItem("cahy144hz_sound_pack") || "chime";
  const soundPackText = document.getElementById("soundPackText");
  if (soundPackText)
    soundPackText.textContent =
      lang[`sound-${currentSoundPack}`] || currentSoundPack;

  updateDlStatsDisplay();
}

export function updateLanguageUI() {
  const lang = translations[currentLang] || translations["en"];
  const fallback = translations["en"] || {};
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const val = lang?.[key] ?? fallback[key];
    if (val !== undefined) el.textContent = val;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    const val = lang?.[key] ?? fallback[key];
    if (val !== undefined) el.placeholder = val;
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria");
    const val = lang?.[key] ?? fallback[key];
    if (val !== undefined) el.setAttribute("aria-label", val);
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const key = el.getAttribute("data-i18n-title");
    const val = lang?.[key] ?? fallback[key];
    if (val !== undefined) el.setAttribute("title", val);
  });

  if (currentLangDisplay) {
    const langNames = {
      en: "English",
      ckb: "کوردی",
      id: "Indonesia",
      ja: "日本語",
      ko: "한국어",
      zh: "中文 (简体)",
      ar: "العربية",
      ru: "Русский",
      tl: "Tagalog",
      hi: "हिन्दी",
      es: "Español",
    };
    currentLangDisplay.textContent = langNames[currentLang] || "English";
  }

  document.documentElement.lang = currentLang;
  document.documentElement.setAttribute(
    "dir",
  currentLang === "ar" || currentLang === "ckb" ? "rtl" : "ltr",
  );
  
  updateCustomSelectsUI();
  setUtilsState({ currentLang });
}

export function switchLanguage(lang) {
  setCurrentLang(lang);
  localStorage.setItem("cahy144hz_lang", lang);
  syncSettingToNative("cahy144hz_lang", lang);
  setUIState({ currentLang });
  setUtilsState({ currentLang });
  updateLanguageUI();
  renderHistory(onHistoryItemClick, onHistoryDeleteClick);
  window.dispatchEvent(
    new CustomEvent("cahy144hz_language_changed", { detail: { lang } }),
  );

  let msg = "Language updated";
  if (currentLang === "id") msg = "Bahasa diperbarui";
  else if (currentLang === "ckb") msg = "زمان بەسەرکەوتوویی گۆڕا";
  else if (currentLang === "ja") msg = "言語を更新しました";
  else if (currentLang === "ko") msg = "언어가 변경되었습니다";
  else if (currentLang === "zh") msg = "语言已更新";
  else if (currentLang === "ar") msg = "تم تحديث اللغة";
  else if (currentLang === "ru") msg = "Язык обновлен";
  else if (currentLang === "tl") msg = "Na-update ang wika";
  else if (currentLang === "hi") msg = "भाषा अपडेट हो गई";
  else if (currentLang === "es") msg = "Idioma actualizado";
  showToast(msg);
}

/**
 * Initializes dropdowns, navigation slide handlers, reset button, and bug reporting
 */
export function initLanguageAndNavigation() {
  // 1. Initialize Dropdowns
  setupCustomSelect("languageSelect", "cahy144hz_lang", "currentLangDisplay", "languageMenu");
  setupCustomSelect("filenameSelect", "cahy144hz_filename", "filenameText", "filenameMenu");
  setupCustomSelect("fontSelect", "cahy144hz_font", "fontText", "fontMenu");
  setupCustomSelect("historyLimitSelect", "cahy144hz_history_limit", "historyLimitText", "historyLimitMenu");
  setupCustomSelect("autoClearDaysSelect", "cahy144hz_auto_clear_days", "autoClearDaysText", "autoClearDaysMenu");
  setupCustomSelect("autoClearCacheDaysSelect", "cahy144hz_auto_clear_cache_days", "autoClearCacheDaysText", "autoClearCacheDaysMenu");
  setupCustomSelect("preferServerSelect", "cahy144hz_prefer_server", "preferServerText", "preferServerMenu");
  setupCustomSelect("batchPhotoModeSelect", "cahy144hz_batch_photo_mode", "batchPhotoModeText", "batchPhotoModeMenu");
  setupCustomSelect("batchFormatSelect", "cahy144hz_batch_format", "batchFormatText", "batchFormatMenu");
  setupCustomSelect("userAgentSelect", "cahy144hz_user_agent", "userAgentText", "userAgentMenu");
  setupCustomSelect("requestTimeoutSelect", "cahy144hz_request_timeout", "requestTimeoutText", "requestTimeoutMenu");
  setupCustomSelect("animSpeedSelect", "cahy144hz_anim_speed", "animSpeedText", "animSpeedMenu");
  setupCustomSelect("textSizeSelect", "cahy144hz_text_size", "textSizeText", "textSizeMenu");
  setupCustomSelect("glassSelect", "cahy144hz_glassmorphism", "glassText", "glassMenu");
  setupCustomSelect("cornerSelect", "cahy144hz_ui_corner", "cornerText", "cornerMenu");
  setupCustomSelect("soundPackSelect", "cahy144hz_sound_pack", "soundPackText", "soundPackMenu");
  setupCustomSelect("concurrentSelect", "cahy144hz_concurrent", "concurrentText", "concurrentMenu");
  setupCustomSelect("lockScopeSelect", "cahy144hz_lock_scope", "lockScopeText", "lockScopeMenu");
  setupCustomSelect("overwriteSelect", "cahy144hz_overwrite", "overwriteText", "overwriteMenu");
  setupCustomSelect("maxRetrySelect", "cahy144hz_max_retry", "maxRetryText", "maxRetryMenu");
  setupCustomSelect("toastDurSelect", "cahy144hz_toast_dur", "toastDurText", "toastDurMenu");

  const customFilenameInput = document.getElementById("customFilenameInput");
  if (customFilenameInput) {
    customFilenameInput.addEventListener("input", (e) => {
      const val = e.target.value.trim();
      localStorage.setItem("cahy144hz_filename_custom", val);
      syncSettingToNative("cahy144hz_filename_custom", val);
    });
  }

  // 2. Sub-page Navigation
  document.addEventListener("click", (e) => {
    const menuItem = e.target.closest(".settings-menu-item, [data-target]");
    if (menuItem) {
      const targetId = menuItem.getAttribute("data-target");
      if (targetId) {
        document
          .querySelectorAll(".settings-sub-page")
          .forEach((p) => p.classList.add("hidden"));
        const mainMenu = document.getElementById("settingsMainMenu");
        if (mainMenu) mainMenu.classList.add("hidden");
        const targetPage = document.getElementById(targetId);
        if (targetPage) targetPage.classList.remove("hidden");
      }
      return;
    }

    const backBtn = e.target.closest(".back-btn-settings");
    if (backBtn) {
      const backTarget = backBtn.getAttribute("data-back-target");
      document
        .querySelectorAll(".settings-sub-page")
        .forEach((p) => p.classList.add("hidden"));
      if (backTarget) {
        const targetPage = document.getElementById(backTarget);
        if (targetPage) targetPage.classList.remove("hidden");
      } else {
        const mainMenu = document.getElementById("settingsMainMenu");
        if (mainMenu) mainMenu.classList.remove("hidden");
      }
    }
  });

  // 3. Reset Settings Button
  const resetSettingsBtn = document.getElementById("resetSettingsBtn");
  if (resetSettingsBtn) {
    resetSettingsBtn.addEventListener("click", () => {
      const lang = translations[currentLang] || translations.en;
      showConfirm(
        lang["label-reset-settings"] || "Reset Settings",
        lang["confirm-reset-settings"] ||
          "Reset all settings to their defaults? This will not delete your history or downloaded files.",
        () => {
          const preserve = ["cahy144hz_history", "cahy144hz_dl_count", "cahy144hz_incognito"];
          const preserved = {};
          preserve.forEach((k) => {
            const v = localStorage.getItem(k);
            if (v !== null) preserved[k] = v;
          });
          Object.keys(localStorage)
            .filter(
              (k) => k.startsWith("cahy144hz_") && !k.startsWith("cahy144hz_counter_"),
            )
            .forEach((k) => localStorage.removeItem(k));
          Object.entries(preserved).forEach(([k, v]) =>
            localStorage.setItem(k, v),
          );
          showToast(lang["toast-reset-settings"] || "Settings reset to default");
          setTimeout(() => location.reload(), 800);
        },
      );
    });
  }

  // 4. Report Bug & Request Feature (WhatsApp or GitHub Issue)
  const openFeedbackDialog = ({ title, desc, ghTitle, ghBody, waText }) => {
    const lang = translations[currentLang] || translations.en;
    const confirmOverlay = document.getElementById("confirmOverlay");
    const okConfirmBtn = document.getElementById("okConfirmBtn");
    const cancelConfirmBtn = document.getElementById("cancelConfirmBtn");

    showConfirm(
      title,
      desc,
      () => {
        const ghUrl = `https://github.com/cahydeveloper/donwl-team/issues/new?title=${encodeURIComponent(ghTitle)}&body=${encodeURIComponent(ghBody)}`;
        showToast(lang["label-opening-github"] || "Opening GitHub Issues...");
        openExternalUrl(ghUrl);
      },
      () => {
        const text = encodeURIComponent(waText);
        const whatsappUrl = `whatsapp://send?phone=6285194858996&text=${text}`;
        const whatsappWebUrl = `https://wa.me/6285194858996?text=${text}`;
        showToast(lang["label-opening-wa"] || "Opening WhatsApp...");
        if (window.Capacitor?.isNativePlatform?.()) {
          openExternalUrl(whatsappUrl);
        } else {
          openExternalUrl(whatsappWebUrl);
        }
      },
    );

    if (okConfirmBtn) {
      okConfirmBtn.textContent = lang["btn-github-issue"] || "GitHub Issue";
      okConfirmBtn.classList.add("neutral-btn");
    }
    if (cancelConfirmBtn) {
      cancelConfirmBtn.textContent = lang["btn-whatsapp"] || "WhatsApp";
      cancelConfirmBtn.classList.add("neutral-btn");
    }
    if (confirmOverlay) {
      confirmOverlay._onDismissOutside = () => {
        confirmOverlay.classList.add("hidden");
        confirmOverlay.style.display = "none";
        confirmOverlay._onDismissOutside = null;
      };
    }
  };

  reportBugBtn?.addEventListener("click", () => {
    const lang = translations[currentLang] || translations.en;
    const deviceInfo = `Model: ${navigator.userAgent}\nPlatform: ${platformVal?.textContent || "Unknown"}\nVersion: ${APP_VERSION}`;
    openFeedbackDialog({
      title: lang["label-reportbug"] || "Report a Bug",
      desc:
        lang["report-bug-desc"] ||
        "Choose where you want to send your bug report:",
      ghTitle: "[Bug]: ",
      ghBody: `### Bug Description\n\n[Describe the issue here]\n\n### Device Info\n\`\`\`\n${deviceInfo}\n\`\`\``,
      waText: `Hi cahy144hz, I found a bug in Downl-Team App:\n\n[BUG DESCRIPTION HERE]\n\n---\nDevice Info:\n${deviceInfo}`,
    });
  });

  document
    .getElementById("requestFeatureBtn")
    ?.addEventListener("click", () => {
      const lang = translations[currentLang] || translations.en;
      openFeedbackDialog({
        title: lang["label-requestfeature"] || "Request Feature",
        desc:
          lang["request-feature-desc"] ||
          "Choose where you want to send your feature request:",
        ghTitle: "[Feature]: ",
        ghBody: `### Feature Request\n\n[Describe the feature or platform you want to add]\n\n### Version\n${APP_VERSION} (${platformVal?.textContent || "Unknown"})`,
        waText: `Hi cahy144hz, I would like to request a feature for Downl-Team App (${APP_VERSION}):\n\n[FEATURE IDEA HERE]`,
      });
    });

  // 5. WhatsApp Channel Button
  const waChannelAboutBtn = document.getElementById("waChannelAboutBtn");
  waChannelAboutBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    openExternalUrl("https://whatsapp.com/channel/0029VbDXoqs6mYPSVp4UcT2A");
  });

  // 6. Close dropdowns when clicking outside
  document.addEventListener("click", () => {
    document
      .querySelectorAll(".dropdown-menu")
      .forEach((m) => m.classList.add("hidden"));
    document
      .querySelectorAll(".settings-item.active-dropdown")
      .forEach((s) => s.classList.remove("active-dropdown"));
  });
}
