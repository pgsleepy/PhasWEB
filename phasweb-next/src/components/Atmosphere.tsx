import { useEffect, useRef } from "react";

export function Atmosphere() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = ref.current!;
    let inView = false;
    function sync() {
      layer.classList.toggle("drifting", inView && !document.hidden);
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(layer);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div className="atmosphere" aria-hidden="true" ref={ref}>
      <i />
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}
