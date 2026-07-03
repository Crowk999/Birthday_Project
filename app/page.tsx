"use client";

import { useEffect, useRef, useState } from "react";
import BirthdayCard from "./components/first_card";

export default function Home() {
const canvasRef = useRef<HTMLCanvasElement | null>(null);
const [showHello, setShowHello] = useState(false);

useEffect(() => {
const canvasEl = canvasRef.current;
if (!canvasEl) return;


const ctx = canvasEl.getContext("2d");
if (!ctx) return;
const drawingCtx = ctx;

const CORE = "240,249,255";
const GLOW = "125,211,252";

let w = window.innerWidth;
let h = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 2);

let stopped = false;

const isMobile = () => w < 640;

function resize() {
  const canvas = canvasRef.current;
  if (!canvas) return;

  w = window.innerWidth;
  h = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = w * dpr;
  canvas.height = h * dpr;

  canvas.style.width = "100%";
  canvas.style.height = "100%";

  drawingCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resize();

function drawDot(x: number, y: number, size: number, opacity: number) {
  const r = size * 4;

  const g = drawingCtx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${CORE},${opacity})`);
  g.addColorStop(0.4, `rgba(${GLOW},${opacity * 0.5})`);
  g.addColorStop(1, `rgba(${GLOW},0)`);

  drawingCtx.fillStyle = g;
  drawingCtx.beginPath();
  drawingCtx.arc(x, y, r, 0, Math.PI * 2);
  drawingCtx.fill();

  drawingCtx.fillStyle = `rgba(${CORE},${Math.min(opacity + 0.3, 1)})`;
  drawingCtx.beginPath();
  drawingCtx.arc(x, y, size, 0, Math.PI * 2);
  drawingCtx.fill();
}

function getPoints(text: string) {
  const tmp = document.createElement("canvas");
  tmp.width = w;
  tmp.height = h;

  const tctx = tmp.getContext("2d");
  if (!tctx) return [];

  // Better mobile scaling (main fix)
  const base = Math.min(w, h);
  const fontSize = isMobile() ? base * 0.28 : base * 0.32;

  tctx.fillStyle = "white";
  tctx.font = `bold ${fontSize}px Arial`;
  tctx.textAlign = "center";
  tctx.textBaseline = "middle";
  tctx.fillText(text, w / 2, h / 2);

  const data = tctx.getImageData(0, 0, w, h).data;

  const gap = isMobile() ? 6 : 5; // 🔥 tighter on mobile
  const pts: { x: number; y: number }[] = [];

  for (let y = 0; y < h; y += gap) {
    for (let x = 0; x < w; x += gap) {
      if (data[(y * w + x) * 4 + 3] > 150) {
        pts.push({ x, y });
      }
    }
  }

  return pts;
}

const COUNT = isMobile() ? 220 : 550; // 🔥 less clutter on mobile

const particles = Array.from({ length: COUNT }).map(() => ({
  x: Math.random() * w,
  y: Math.random() * h,
  tx: Math.random() * w,
  ty: Math.random() * h,
  vx: 0,
  vy: 0,
  size: Math.random() * 1.1 + 0.7, // 🔥 smoother look
}));

const words = ["3", "2", "1", "0"];
let step = 0;

function setTargets(pts: { x: number; y: number }[]) {
  for (let i = 0; i < particles.length; i++) {
    const t = pts[i % pts.length];
    particles[i].tx = t.x;
    particles[i].ty = t.y;
  }
}

setTargets(getPoints(words[step]));

const interval = setInterval(() => {
  step++;

  if (step < words.length) {
    setTargets(getPoints(words[step]));
  }

  if (step === words.length) {
    clearInterval(interval);

    setTimeout(() => {
      stopped = true;
      cancelAnimationFrame(raf);
      setShowHello(true);
    }, 1000); // 🔥 tighter timing
  }
}, isMobile() ? 1800 : 2200);

const rain = Array.from({ length: isMobile() ? 35 : 100 }).map(() => ({
  x: Math.random() * w,
  y: Math.random() * h,
  speed: Math.random() * 1 + 0.3,
  size: Math.random() * 1.3,
  drift: Math.random() * 0.3 - 0.15,
  phase: Math.random() * Math.PI * 2,
}));

let raf = 0;

function loop() {
  if (stopped) return;

  drawingCtx.fillStyle = "rgba(5,7,12,0.35)";
  drawingCtx.fillRect(0, 0, w, h);

  for (const r of rain) {
    r.phase += 0.02;
    const o = (Math.sin(r.phase) + 1) / 2;

    drawDot(r.x, r.y, r.size, o * 0.25);

    r.y += r.speed;
    r.x += r.drift;

    if (r.y > h) {
      r.y = -10;
      r.x = Math.random() * w;
    }
  }

  for (const p of particles) {
    p.vx += (p.tx - p.x) * 0.02;
    p.vy += (p.ty - p.y) * 0.02;

    p.vx *= 0.85;
    p.vy *= 0.85;

    p.x += p.vx;
    p.y += p.vy;

    drawDot(p.x, p.y, p.size, 1);
  }

  raf = requestAnimationFrame(loop);
}

loop();

window.addEventListener("resize", resize);

return () => {
  stopped = true;
  cancelAnimationFrame(raf);
  clearInterval(interval);
  window.removeEventListener("resize", resize);
};


}, []);

return (
  <main className="fixed inset-0 bg-[#05070c] overflow-hidden">

    {/* Canvas layer */}
    {!showHello && (
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full z-0"
      />
    )}

    {/* UI layer */}
    {showHello && (
      <div className="absolute inset-0 flex items-center justify-center z-10 px-4">
        <BirthdayCard />
      </div>
    )}

  </main>
);
}

