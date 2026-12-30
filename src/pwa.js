import { useSyncExternalStore } from "react";

const UPDATE_CHECK_INTERVAL = 60 * 60 * 1000;

const standalone =
  window.matchMedia("(display-mode: standalone)").matches ||
  window.navigator.standalone === true;

// iPadOS reports itself as a Mac, the touch points give it away.
const isIos =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

let state = {
  offlineReady: false,
  waitingWorker: null,
  installPrompt: null,
  showIosHint: isIos && !standalone,
};
const listeners = new Set();

const setState = (patch) => {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
};

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const usePwa = () => useSyncExternalStore(subscribe, () => state);

export async function install() {
  const { installPrompt } = state;
  if (!installPrompt) return;
  // A prompt event works only once; the browser sends a new one if it is dismissed.
  setState({ installPrompt: null });
  await installPrompt.prompt();
}

/** Reloads only this tab, so text typed in other open windows is not lost. */
export function applyUpdate() {
  const worker = state.waitingWorker;
  const reload = () => window.location.reload();
  // Another window may have activated the new version already.
  if (worker?.state !== "installed") {
    reload();
    return;
  }
  navigator.serviceWorker.addEventListener("controllerchange", reload, {
    once: true,
  });
  worker.postMessage({ type: "SKIP_WAITING" });
}

async function registerServiceWorker() {
  const container = navigator.serviceWorker;
  container.ready.then(() => setState({ offlineReady: true }));

  const registration = await container.register("/service-worker.js", {
    updateViaCache: "none",
  });

  const announceWaiting = () => {
    // Without a controller this is the first install, not an update.
    if (registration.waiting && container.controller) {
      setState({ waitingWorker: registration.waiting });
    }
  };
  announceWaiting();
  registration.addEventListener("updatefound", () => {
    registration.installing?.addEventListener("statechange", announceWaiting);
  });

  // An installed app can stay open for days, so look for updates on return.
  let lastCheck = Date.now();
  document.addEventListener("visibilitychange", () => {
    const due = Date.now() - lastCheck > UPDATE_CHECK_INTERVAL;
    if (document.visibilityState === "visible" && due) {
      lastCheck = Date.now();
      registration.update().catch(() => {}); // Offline: try again next time.
    }
  });
}

export function initPwa() {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    setState({ installPrompt: event });
  });
  window.addEventListener("appinstalled", () =>
    setState({ installPrompt: null })
  );

  if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      registerServiceWorker().catch((error) =>
        console.error("Offline mode is not available:", error)
      );
    });
  }
}
