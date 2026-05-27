import { useEffect, useState } from "react";
import { TASKBAR_H } from "./desktopConfig";

const MOBILE_BP = 768;
const TABLET_BP = 1024;

export function useViewport() {
  const [size, setSize] = useState(() => ({
    width: typeof window !== "undefined" ? window.innerWidth : 1280,
    height: typeof window !== "undefined" ? window.innerHeight : 800,
  }));

  useEffect(() => {
    const update = () =>
      setSize({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const isMobile = size.width < MOBILE_BP;
  const isTablet = size.width >= MOBILE_BP && size.width < TABLET_BP;

  const workArea = {
    width: size.width,
    height: Math.max(200, size.height - TASKBAR_H),
  };

  return { ...size, isMobile, isTablet, workArea, taskbarH: TASKBAR_H };
}
