import { useEffect, useRef } from "react";

/** Calls `callback` when the returned ref's element scrolls into view. */
export function useOnVisible(callback: () => void, enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) callback();
      },
      { rootMargin: "400px" } // start loading before the user reaches the bottom
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [callback, enabled]);

  return ref;
}

