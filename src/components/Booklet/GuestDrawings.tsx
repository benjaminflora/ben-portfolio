"use client";

import { useEffect, useMemo, useRef } from "react";
import { tagColor, type GuestDrawing } from "@/lib/guestbook";
import { paintSegment } from "./paint";
import styles from "./GuestDrawings.module.css";

/* Visitor drawings, shown finished, with a name tag hovering next to each
 * person's marks so everyone can spot their own.
 *
 * A page can hold several people's drawings (`layers`). `under` layers are
 * drawn beneath them without a tag (e.g. the page someone added to, on the
 * review page). Fills its parent (a sketchbook page, or the review page). */

interface GuestDrawingsProps {
  layers: GuestDrawing[];
  under?: GuestDrawing[];
}

/** Shared default for `under`, so re-renders don't look like a new page
 * (a fresh [] each render would repaint it). */
const NO_LAYERS: GuestDrawing[] = [];
/** The book eases to a new size when the pens slide in; repaint once it has
 * settled (the canvas just stretches until then), not on every frame. */
const RESIZE_SETTLE_MS = 150;

/** Tag layout, as fractions of the page width like the strokes themselves. */
const PAGE_HEIGHT = 1.32; // --booklet-page-ratio
const EDGE = 0.02;
const GAP = 0.012;
const TAG_HEIGHT = 0.056;

type Tag = { id: string; name: string; color: string; x: number; y: number; flip: boolean };

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** One tag per drawing, at the lower-right end of its ink (or lower-left when
 * that's too near the page's right edge), nudged so tags never overlap. */
function placeTags(layers: GuestDrawing[]): Tag[] {
  const tags = layers.map((layer): Tag => {
    let right = { x: 0.5, y: 0.5, score: -Infinity };
    let left = right;
    for (const stroke of layer.strokes) {
      if (stroke.pen === "eraser") continue;
      for (let i = 0; i < stroke.points.length; i += 3) {
        // Marks can run off the page; the tag stays with what's visible.
        const x = clamp(stroke.points[i], 0, 1);
        const y = clamp(stroke.points[i + 1], 0, PAGE_HEIGHT);
        if (y + x > right.score) right = { x, y, score: y + x };
        if (y - x > left.score) left = { x, y, score: y - x };
      }
    }
    const flip = right.x > 0.7;
    // Flipped tags grow leftwards, so they need room on that side instead.
    const end = flip && left.x > 0.4 ? left : right;
    return {
      id: layer.id,
      name: layer.name,
      color: tagColor(layer.name),
      x: clamp(end.x + (flip ? -GAP : GAP), EDGE, 1 - EDGE),
      y: clamp(end.y + GAP, EDGE, PAGE_HEIGHT - EDGE - TAG_HEIGHT),
      flip,
    };
  });

  // From the bottom up, lift any tag that would sit on one already placed.
  const placed: Tag[] = [];
  for (const tag of [...tags].sort((a, b) => b.y - a.y)) {
    for (const other of placed) {
      if (Math.abs(other.y - tag.y) < TAG_HEIGHT + GAP) {
        tag.y = Math.max(EDGE, other.y - TAG_HEIGHT - GAP);
      }
    }
    placed.push(tag);
  }
  return tags;
}

export function GuestDrawings({ layers, under = NO_LAYERS }: GuestDrawingsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tags = useMemo(() => placeTags(layers), [layers]);

  // Painted once, then again only if the page changes size.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let width = 0;
    let height = 0;

    const paint = () => {
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const drawing of [...under, ...layers]) {
        for (const stroke of drawing.strokes) {
          const count = stroke.points.length / 3;
          // A lone point is a dot; otherwise segments start at point 1.
          for (let i = count === 1 ? 0 : 1; i < count; i++) paintSegment(ctx, stroke, i, width);
        }
      }
    };
    paint();

    let timer = 0;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      if (canvas.offsetWidth === width && canvas.offsetHeight === height) return;
      timer = window.setTimeout(paint, RESIZE_SETTLE_MS);
    });
    observer.observe(canvas);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [layers, under]);

  return (
    <div
      className={styles.drawings}
      aria-label={`Drawing by ${layers.map((l) => l.name).join(", ")}`}
      role="img"
    >
      <canvas ref={canvasRef} className={styles.canvas} />
      {tags.map((tag) => (
        <span
          key={tag.id}
          className={styles.tag}
          data-flip={tag.flip ? "" : undefined}
          style={{
            ["--x" as string]: tag.x,
            ["--y" as string]: tag.y,
            ["--tag-color" as string]: tag.color,
          }}
        >
          {tag.name}
        </span>
      ))}
    </div>
  );
}
