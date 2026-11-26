"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useCursorStore, type CursorVariant } from "@/stores/cursor.store";

export function CustomCursor() {
  const { variant, label, setCursor, resetCursor } = useCursorStore();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const springX = useSpring(mouseX, { stiffness: 420, damping: 32, mass: 0.5 });
  const springY = useSpring(mouseY, { stiffness: 420, damping: 32, mass: 0.5 });

  useEffect(() => {
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isTouch || reduced) {
      setEnabled(false);
      return;
    }
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);
    };

    const onOver = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest("[data-cursor], a, button");
      if (!target) {
        resetCursor();
        return;
      }
      const attr = target.getAttribute("data-cursor") as CursorVariant | null;
      if (attr) {
        setCursor(attr, target.getAttribute("data-cursor-label") ?? undefined);
      } else {
        setCursor("hover");
      }
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [mouseX, mouseY, resetCursor, setCursor]);

  if (!enabled || !visible) return null;

  const isExpanded = variant !== "default" && variant !== "hover";
  const size = isExpanded ? 74 : variant === "hover" ? 36 : 14;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[90] flex items-center justify-center rounded-full mix-blend-difference"
      style={{
        x: springX,
        y: springY,
        translateX: "-50%",
        translateY: "-50%",
      }}
      animate={{
        width: size,
        height: size,
        backgroundColor: isExpanded ? "#801CFF" : "#FFFFFF",
      }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
    >
      {label ? (
        <span className="font-mono text-[10px] font-bold tracking-widest text-white">{label}</span>
      ) : null}
    </motion.div>
  );
}
