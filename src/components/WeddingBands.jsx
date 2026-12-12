import React, { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

export default function WeddingBands({ opened }) {
  const frame = useRef(null);
  const canvas = useRef(null);
  const sparkle = useRef(null);
  const target = useRef({ x: 0, y: 0 });
  const visible = useInView(frame);
  const nearby = useInView(frame, { once: true, margin: "300px 0px" });
  const reduced = useReducedMotion();
  const [model, setModel] = useState(null);

  // The still is a render of the same model. It remains in place if WebGL
  // is unavailable, if motion is reduced or if the GPU context is lost.
  useEffect(() => {
    if (!opened || !nearby || reduced) return;
    const surface = canvas.current;
    let mounted = true;
    let scene;
    function release() {
      mounted = false;
      surface.hidden = true;
      surface.removeEventListener("webglcontextlost", release);
      scene?.dispose();
      setModel(null);
    }
    const context = surface.getContext("webgl2", { antialias: true, alpha: true });
    if (!context) return;
    surface.addEventListener("webglcontextlost", release);
    import("./bands").then(({ mountBands }) => {
      if (!mounted) return;
      scene = mountBands(surface, context, sparkle.current);
      setModel(scene);
    }).catch(release);
    return release;
  }, [opened, nearby, reduced]);

  useEffect(() => {
    if (!visible || !model || reduced) return;
    const surface = canvas.current;
    let start, last = -Infinity, x = 0, y = 0, request;
    function render(now) {
      request = requestAnimationFrame(render);
      if (now - last < 30) return;
      start ??= now;
      last = now;
      x += .115 * (target.current.x - x);
      y += .115 * (target.current.y - y);
      model.draw(now - start, x, y);
      surface.hidden = false;
    }
    request = requestAnimationFrame(render);
    return () => cancelAnimationFrame(request);
  }, [visible, model, reduced]);

  function point(event) {
    const box = event.currentTarget.getBoundingClientRect();
    target.current = {
      x: (event.clientX - box.left) / box.width * 2 - 1,
      y: (event.clientY - box.top) / box.height * 2 - 1
    };
  }
  return (
    <div className="wedding-bands" aria-hidden="true" ref={frame}
      onPointerMove={point} onPointerLeave={() => { target.current = { x: 0, y: 0 }; }}>
      <canvas ref={canvas} width="768" height="480" hidden />
      <img src="./assets/gold-bands.webp" alt="" width="768" height="480" />
      <i ref={sparkle} />
    </div>
  );
}
