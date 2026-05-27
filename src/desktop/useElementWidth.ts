import { useEffect, useRef, useState } from "react";

/** Largura interna de um container (útil para PDF responsivo). */
export function useElementWidth<T extends HTMLElement>(padding = 24) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(320);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const measure = () => {
      const next = Math.max(200, el.clientWidth - padding);
      setWidth(next);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [padding]);

  return { ref, width };
}
