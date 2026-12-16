// nativeSync.js — native SharedPreferences bridge & platform inspection
import { platformVal } from "../core.js";

/**
 * Synchronizes a single Downl-Team setting to Android SharedPreferences for background & share activities
 */
export function syncSettingToNative(key, val) {
  if (window.Cahy144hzMainBridge?.saveSetting) {
    try {
      window.Cahy144hzMainBridge.saveSetting(key, String(val));
    } catch (e) {
      console.error("syncSettingToNative error", e);
    }
  }
}

/**
 * Iterates through all core setting keys and syncs them to native SharedPreferences
 */
export function syncAllSettingsToNative() {
  const keys = [
    "cahy144hz_lang",
    "cahy144hz_theme",
    "cahy144hz_font",
    "cahy144hz_prefer_server",
    "cahy144hz_download_path",
    "cahy144hz_music_path",
    "cahy144hz_auto_folder",
    "cahy144hz_filename",
    "cahy144hz_filename_custom",
    "cahy144hz_incognito",
    "cahy144hz_auto_download",
    "cahy144hz_wifi_only",
  ];
  keys.forEach((key) => {
    const val = localStorage.getItem(key);
    if (val !== null) {
      syncSettingToNative(key, val);
    }
  });
}

/**
 * Inspects device environment and updates the platform display label in settings
 */
export function initPlatformDisplay() {
  if (!platformVal) return;

  const capPlatform = window.Capacitor?.getPlatform?.();
  if (capPlatform === "ios") {
    platformVal.textContent = "iOS";
  } else if (capPlatform === "android") {
    platformVal.textContent = "Android";
  } else {
    platformVal.textContent = "Web Browser";
  }
}
