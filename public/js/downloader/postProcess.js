// postProcess.js — post-download feedback, media scanning, notifications, and button reset
import {
  Filesystem,
  triggerHaptic,
  playCompletionSound,
  autoClearInputBox,
} from "../utils/index.js";
import { translations } from "../i18n/index.js";
import { currentLang } from "../modules/core.js";

/**
 * Handles all post-download actions: sound, haptics, URI resolution, MediaScanner, notifications, and UI reset
 */
export async function handlePostDownload({
  savedFile,
  successfulDir,
  sourceUrl,
  url,
  effectiveTitle,
  fileName,
  targetFolder,
  btn,
  originalContent,
  progressContainer,
  meta = {},
}) {
  triggerHaptic("success");
  if (!window._cahy144hzPlaylistDownloading) {
    playCompletionSound();
    autoClearInputBox();
  }

  let savedUri = savedFile.uri || savedFile.path;
  if (
    !savedUri.startsWith("file://") &&
    !savedUri.startsWith("_capacitor_file_") &&
    window.Capacitor &&
    Filesystem
  ) {
    try {
      const uriObj = await Filesystem.getUri({
        path: savedFile.path,
        directory: successfulDir,
      });
      if (uriObj?.uri) savedUri = uriObj.uri;
    } catch (_) {}
  }

  try {
    if (savedUri.startsWith("file://")) {
      savedUri = decodeURI(savedUri);
    }
  } catch (_) {}

  window.dispatchEvent(
    new CustomEvent("cahy144hz_file_saved", {
      detail: {
        url: sourceUrl || url,
        sourceUrl: sourceUrl || url,
        path: savedFile.path,
        uri: savedUri,
        title: meta.title || effectiveTitle,
        thumbnail: meta.thumbnail || null,
        type: meta.type || null,
      },
    }),
  );

  const shouldSaveToPhotos =
    localStorage.getItem("cahy144hz_save_to_photos") !== "false";
  if (shouldSaveToPhotos) {
    if (window.Cahy144hzMainBridge?.saveToCameraRoll) {
      try {
        window.Cahy144hzMainBridge.saveToCameraRoll(savedUri || savedFile.path);
      } catch (_) {}
    } else if (window.Cahy144hzMainBridge?.scanMediaFile) {
      try {
        window.Cahy144hzMainBridge.scanMediaFile(savedUri || savedFile.path);
      } catch (_) {}
    }
  }

  const displayFolder = targetFolder.startsWith("/") ? targetFolder : `/${targetFolder}`;

  if (
    !window._cahy144hzPlaylistDownloading &&
    localStorage.getItem("cahy144hz_notifications") !== "false" &&
    window.Cahy144hzMainBridge?.showCompleteNotification
  ) {
    try {
      window.Cahy144hzMainBridge.showCompleteNotification(
        effectiveTitle,
        `${displayFolder}/${fileName}`,
      );
    } catch (_) {}
  }

  setTimeout(() => {
    if (btn && !window._cahy144hzPlaylistDownloading) {
      btn.disabled = false;
      const b = btn.querySelector(".dl-badge");
      if (b) {
        b.textContent =
          translations[currentLang]?.["label-download"] || "Download";
      } else {
        btn.innerHTML = originalContent;
      }
    }
    if (!window._cahy144hzPlaylistDownloading) {
      progressContainer?.classList.add("hidden");
    }
  }, 2500);

  return {
    success: true,
    path: savedFile.path,
    uri: savedUri,
    title: effectiveTitle,
  };
}
