import { useEffect, useState, useSyncExternalStore } from "react";

type InstallEvent = Event & { prompt(): Promise<unknown> };

function subscribeOnline(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/** Saves the page for offline use, and offers to install it as an app. */
export function useOfflineApp() {
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  const [ready, setReady] = useState(false);
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);

  useEffect(() => {
    const keepInstall = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallEvent);
    };
    const installed = () => setInstallEvent(null);
    window.addEventListener("beforeinstallprompt", keepInstall);
    window.addEventListener("appinstalled", installed);

    const workers = "serviceWorker" in navigator ? navigator.serviceWorker : null;
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === "saved") setReady(true);
    };
    workers?.addEventListener("message", onMessage);
    workers
      ?.register("/notes-sw.js", { scope: "/notes", updateViaCache: "none" })
      .then(() => workers.ready)
      .then((registration) => {
        const urls = performance
          .getEntriesByType("resource")
          .map(({ name }) => name)
          .filter((url) => url.includes("/_next/static/"));
        // Offline, everything needed is already saved.
        if (navigator.onLine) registration.active?.postMessage({ type: "save", urls });
        else setReady(true);
      })
      .catch((error) => console.error("Offline use isn't available:", error));

    return () => {
      window.removeEventListener("beforeinstallprompt", keepInstall);
      window.removeEventListener("appinstalled", installed);
      workers?.removeEventListener("message", onMessage);
    };
  }, []);

  return {
    online,
    ready,
    install: installEvent
      ? async () => {
          await installEvent.prompt();
          setInstallEvent(null);
        }
      : null,
  };
}
