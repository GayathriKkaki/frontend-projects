import { useMemo, useSyncExternalStore } from "react";

const NAMES = ["text", "muted", "grid", "surface", "border", "series-1", "band-1", "band-2", "band-3", "band-4"] as const;
type Colors = Record<(typeof NAMES)[number], string>;

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/**
 * Chart.js draws on a canvas, which can't use CSS variables, so this reads their
 * values and reads them again when the theme changes. It is null on the server.
 */
export function useThemeColors(): Colors | null {
  const theme = useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme ?? "dark", () => null);
  return useMemo(() => {
    if (theme === null) return null;
    const styles = getComputedStyle(document.documentElement);
    return Object.fromEntries(NAMES.map((name) => [name, styles.getPropertyValue(`--${name}`).trim()])) as Colors;
  }, [theme]);
}
