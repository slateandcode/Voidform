"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";

type Block = {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
};

/**
 * Hue sources for the Color-blend adjustment.
 * With mix-blend-mode: color, luminosity comes from whatever is under the
 * tile (photo, type, UI) — only hue/sat is replaced. Same idea as a
 * Photoshop Color adjustment layer clipped to a rectangle.
 */
const COLORS = [
  "#ffb08a",
  "#ff9a72",
  "#ff7a59",
  "#6ecbff",
  "#3dfff0",
  "#ffe566",
  "#b8a0ff",
  "#ff6b8a",
  "#6ef5a0",
  "#ff5cb8",
  "#b8ff3d",
  "#4db8ff",
  "#ffc93d",
];

const CELL = 52;
const BLOCK_LIFE = 700;
const MAX_BLOCKS = 80;

export default function ColorBlockTrail() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [mounted, setMounted] = useState(false);
  const idRef = useRef(0);
  const lastCellRef = useRef<string>("");
  const activeCellsRef = useRef<Set<string>>(new Set());
  const reducedMotionRef = useRef(false);
  const timersRef = useRef<Map<number, number>>(new Map());

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;
    const onMq = () => {
      reducedMotionRef.current = mq.matches;
      if (mq.matches) setBlocks([]);
    };
    mq.addEventListener("change", onMq);

    const spawnAt = (clientX: number, clientY: number) => {
      if (reducedMotionRef.current) return;

      const x = Math.floor(clientX / CELL) * CELL;
      const y = Math.floor(clientY / CELL) * CELL;
      const key = `${x},${y}`;

      if (key === lastCellRef.current) return;
      if (activeCellsRef.current.has(key)) return;
      lastCellRef.current = key;
      activeCellsRef.current.add(key);

      const cols = Math.random() > 0.8 ? 2 : 1;
      const rows = Math.random() > 0.9 ? 2 : 1;
      const w = CELL * cols;
      const h = CELL * rows;
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const id = ++idRef.current;

      setBlocks((prev) => {
        const next = [...prev, { id, x, y, w, h, color }];
        return next.length > MAX_BLOCKS
          ? next.slice(next.length - MAX_BLOCKS)
          : next;
      });

      const timer = window.setTimeout(() => {
        activeCellsRef.current.delete(key);
        timersRef.current.delete(id);
        setBlocks((prev) => prev.filter((b) => b.id !== id));
      }, BLOCK_LIFE);
      timersRef.current.set(id, timer);
    };

    let prevX: number | null = null;
    let prevY: number | null = null;

    const onMove = (clientX: number, clientY: number) => {
      if (prevX === null || prevY === null) {
        spawnAt(clientX, clientY);
        prevX = clientX;
        prevY = clientY;
        return;
      }

      const dx = clientX - prevX;
      const dy = clientY - prevY;
      const dist = Math.hypot(dx, dy);
      const steps = Math.max(1, Math.ceil(dist / (CELL * 0.55)));

      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        spawnAt(prevX + dx * t, prevY + dy * t);
      }

      prevX = clientX;
      prevY = clientY;
    };

    const onMouseMove = (e: MouseEvent) => onMove(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) onMove(t.clientX, t.clientY);
    };
    const onLeave = () => {
      lastCellRef.current = "";
      prevX = null;
      prevY = null;
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      mq.removeEventListener("change", onMq);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current.clear();
    };
  }, []);

  if (!mounted) return null;

  /*
   * Portal each tile onto <body> as a direct child.
   * A parent with position/z-index creates a stacking context that makes
   * mix-blend-mode sample an empty backdrop → solid pastel squares.
   * Body-level tiles blend with the real page (photo, type, chrome).
   */
  return createPortal(
    <>
      {blocks.map((b) => (
        <span
          key={b.id}
          className="color-trail-block"
          style={
            {
              left: b.x,
              top: b.y,
              width: b.w,
              height: b.h,
              backgroundColor: b.color,
            } as CSSProperties
          }
        />
      ))}
    </>,
    document.body
  );
}
