import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";


const MEMORIES: { url: string; caption: string }[] = [
  { url: "", caption: "our first coffee" },
  { url: "", caption: "that road trip" },
  { url: "", caption: "the silly one" },
  { url: "", caption: "just because" },
];

const NOTES: { text: string; color: string }[] = [
  { text: "you make ordinary days feel like something.", color: "#f2c879" },
  { text: "still my favorite person to talk to about nothing.", color: "#e8909e" },
  { text: "thank you for just... existing, honestly.", color: "#c9a27a" },
  { text: "here's to more silly memories like these.", color: "#9dbf9e" },
];

const TILTS = [-5, 3, -4, 5, -3, 4];

const NOISE_BG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

function useCoarsePointer(): boolean {
  const [coarse, setCoarse] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(pointer: coarse)");
    setCoarse(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setCoarse(e.matches);
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", onChange);
      else mq.removeListener(onChange);
    };
  }, []);
  return coarse;
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-center gap-2 text-[10px] sm:text-xs uppercase tracking-[0.35em] text-[#f2c879]/70">
      <span aria-hidden="true">✦</span>
      <span>{children}</span>
      <span aria-hidden="true">✦</span>
    </div>
  );
}

function TeddyIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="16" cy="14" r="7" fill="#c9a27a" />
      <circle cx="48" cy="14" r="7" fill="#c9a27a" />
      <circle cx="16" cy="14" r="3" fill="#8a6a4a" />
      <circle cx="48" cy="14" r="3" fill="#8a6a4a" />
      <circle cx="32" cy="34" r="22" fill="#c9a27a" />
      <ellipse cx="32" cy="40" rx="10" ry="8" fill="#e6d3b8" />
      <circle cx="24" cy="28" r="2.4" fill="#3a2a1e" />
      <circle cx="40" cy="28" r="2.4" fill="#3a2a1e" />
      <ellipse cx="32" cy="38" rx="3" ry="2.2" fill="#3a2a1e" />
      <path d="M28 44 Q32 47 36 44" stroke="#3a2a1e" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** Small four-point sparkle used for the "wish stars" and the constellation. */
function Sparkle({ className = "", opacity = 1 }: { className?: string; opacity?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={{ opacity }} fill="#f2e6c2" aria-hidden="true">
      <path d="M12 0l1.8 8.2L22 10l-8.2 1.8L12 20l-1.8-8.2L2 10l8.2-1.8z" />
    </svg>
  );
}

/** A thin hand-drawn constellation under the headline — three wish stars, faintly linked. */
function WishConstellation() {
  return (
    <div className="relative h-14 w-40 sm:h-16 sm:w-48">
      <svg viewBox="0 0 200 60" className="absolute inset-0 h-full w-full overflow-visible">
        <polyline
          points="20,44 90,14 172,34"
          fill="none"
          stroke="#f2c879"
          strokeOpacity="0.35"
          strokeWidth="1"
          strokeDasharray="3 5"
          style={{ animation: "dashDrift 6s linear infinite" }}
        />
      </svg>
      <Sparkle className="absolute left-[6%] top-[62%] h-3 w-3" opacity={0.85} />
      <Sparkle className="absolute left-[42%] top-[8%] h-4 w-4 star-twinkle" opacity={0.95} />
      <Sparkle className="absolute left-[82%] top-[48%] h-2.5 w-2.5" opacity={0.7} />
    </div>
  );
}

function FilmFrame({
  memory,
  tilt,
  index,
}: {
  memory: { url: string; caption: string };
  tilt: number;
  index: number;
}) {
  return (
    <div
      className="float-item snap-center flex shrink-0 flex-col items-center gap-2"
      style={{ ["--tilt" as never]: `${tilt}deg`, animationDelay: `${index * 0.3}s` } as React.CSSProperties}
    >
      <div
        className="w-[130px] rounded-[3px] p-[5px] sm:w-[150px]"
        style={{ background: "#0b0a10", border: "1px solid rgba(242,200,121,0.28)" }}
      >
        <div className="flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-[2px] bg-[#161119]">
          {memory.url ? (
            <img
              src={memory.url}
              alt={memory.caption}
              loading="lazy"
              className="h-full w-full object-cover"
              style={{ filter: "sepia(0.22) saturate(1.15) contrast(1.05)" }}
            />
          ) : (
            <span className="px-2 text-center text-[10px] leading-tight text-[#f2e6c2]/30">
              📷
              <br />
              add photo
            </span>
          )}
        </div>
      </div>
      <span className="font-hand text-[15px] text-[#f2e6c2]/75">{memory.caption}</span>
    </div>
  );
}

function StickyNote({ note, tilt, index }: { note: { text: string; color: string }; tilt: number; index: number }) {
  return (
    <div
      className="float-item snap-center shrink-0 sm:shrink"
      style={{ ["--tilt" as never]: `${tilt}deg`, animationDelay: `${index * 0.3}s` } as React.CSSProperties}
    >
      <div
        className="font-hand relative w-[62vw] max-w-[220px] px-4 pb-4 pt-6 text-[17px] leading-snug text-[#241f1a] shadow-[0_14px_26px_rgba(0,0,0,0.45)] sm:w-full"
        style={{
          background: note.color,
          clipPath:
            "polygon(1% 3%, 8% 0%, 22% 2%, 35% 0%, 50% 1.5%, 66% 0%, 80% 2%, 93% 0%, 100% 4%, 99% 96%, 90% 100%, 75% 98%, 60% 100%, 45% 98%, 30% 100%, 15% 98%, 0% 100%)",
        }}
      >
        <span className="absolute -top-2 left-1/2 h-4 w-10 -translate-x-1/2 -rotate-3 rounded-[2px] bg-white/55 shadow-sm" />
        {note.text}
      </div>
    </div>
  );
}

function WishCTA({ onOpen, coarsePointer }: { onOpen: () => void; coarsePointer: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const raf = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, []);

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (coarsePointer) return;
    const node = ref.current;
    if (!node || raf.current) return;
    const rect = node.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    raf.current = requestAnimationFrame(() => {
      setTilt({ x: -py * 7, y: px * 7 });
      raf.current = null;
    });
  };

  const onLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative flex w-full max-w-sm flex-col items-center"
      style={{
        transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: "transform 0.4s cubic-bezier(0.16,1,0.3,1)",
      }}
    >
      {/* breathing halo rings behind the medallion */}
      <div className="pointer-events-none absolute -top-8 h-40 w-40 rounded-full" style={{ background: "radial-gradient(circle, rgba(242,200,121,0.16), transparent 70%)", animation: "haloBreathe 4.5s ease-in-out infinite" }} />
      <div className="pointer-events-none absolute -top-8 h-40 w-40 rounded-full" style={{ border: "1px solid rgba(242,200,121,0.2)", animation: "haloBreathe 4.5s ease-in-out infinite 0.4s" }} />

      <div
        className="relative w-full rounded-[26px] px-6 py-8 text-center sm:px-9 sm:py-10"
        style={{
          background: "linear-gradient(165deg, rgba(24,20,30,0.92), rgba(11,10,16,0.95))",
          border: "1px solid rgba(242,200,121,0.3)",
          boxShadow: "0 30px 70px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)",
          backdropFilter: "blur(10px)",
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 rounded-[26px] opacity-40"
          style={{ background: "radial-gradient(circle at 50% 0%, rgba(242,200,121,0.14), transparent 65%)" }}
        />
        <TeddyIcon className="teddy-bob relative mx-auto mb-3 h-12 w-12 sm:h-14 sm:w-14" />
        <h2 className="font-display relative text-2xl italic text-[#f2e6c2] sm:text-3xl">ready for your wish?</h2>
        <p className="relative mt-2 text-xs text-white/50 sm:text-sm">one tap, and it's yours.</p>
        <button
          onClick={onOpen}
          className="relative mt-6 block w-full rounded-full bg-gradient-to-r from-[#f2c879] to-[#e8909e] px-8 py-3.5 text-sm font-semibold text-[#0c0d18] shadow-[0_10px_30px_rgba(242,200,121,0.35)] transition-transform hover:scale-[1.03] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c879] sm:text-base"
        >
          make a wish →
        </button>
      </div>
    </div>
  );
}

export default function FloatingBlocksPage({ onContinue = () => {} }: { onContinue?: (id: string) => void }) {
  const coarsePointer = useCoarsePointer();

  const stars = useMemo(
    () =>
      Array.from({ length: coarsePointer ? 30 : 50 }).map(() => ({
        top: Math.random() * 100,
        left: Math.random() * 100,
        size: Math.random() * 1.4 + 0.5,
        dur: Math.random() * 3 + 2.5,
        delay: Math.random() * 5,
      })),
    [coarsePointer]
  );

  return (
    <div
      className="relative h-screen w-full overflow-y-auto overflow-x-hidden overscroll-contain bg-[#0a0910] font-[Quicksand] text-white"
      style={{ WebkitOverflowScrolling: "touch" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Quicksand:wght@400;500;600;700&family=Caveat:wght@500;600;700&display=swap');
        .font-display { font-family: 'Cormorant Garamond', serif; }
        .font-hand { font-family: 'Caveat', cursive; }

        @keyframes twinkle {
          0%, 100% { opacity: 0.15; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.15); }
        }
        @keyframes moonGlow {
          0%, 100% { filter: drop-shadow(0 0 12px rgba(242,200,121,0.5)); }
          50% { filter: drop-shadow(0 0 22px rgba(242,200,121,0.8)); }
        }
        @keyframes shootingStar {
          0% { transform: translate(0, 0); opacity: 0; }
          4% { opacity: 1; }
          16% { transform: translate(-200px, 120px); opacity: 0; }
          100% { transform: translate(-200px, 120px); opacity: 0; }
        }
        @keyframes teddyBob {
          0%, 100% { transform: translateY(0) rotate(-3deg); }
          50% { transform: translateY(-5px) rotate(3deg); }
        }
        .teddy-bob { animation: teddyBob 3.4s ease-in-out infinite; }

        @keyframes floatTilt {
          0%, 100% { transform: translateY(0) rotate(var(--tilt)); }
          50% { transform: translateY(-6px) rotate(var(--tilt)); }
        }
        .float-item { animation: floatTilt 4.5s ease-in-out infinite; }

        @keyframes starTwinkle {
          0%, 100% { opacity: 0.7; transform: scale(1) rotate(0deg); }
          50% { opacity: 1; transform: scale(1.2) rotate(15deg); }
        }
        .star-twinkle { animation: starTwinkle 3s ease-in-out infinite; }

        @keyframes dashDrift {
          to { stroke-dashoffset: -32; }
        }

        @keyframes haloBreathe {
          0%, 100% { transform: scale(0.9); opacity: 0.5; }
          50% { transform: scale(1.15); opacity: 1; }
        }

        @keyframes heroEnter {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .hero-enter { animation: heroEnter 0.8s cubic-bezier(0.16,1,0.3,1) both; }

        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .no-scrollbar::-webkit-scrollbar { display: none; }

        @media (prefers-reduced-motion: reduce) {
          * { animation: none !important; transition: none !important; }
        }
      `}</style>

      {/* ---------- layered dark background ---------- */}
      <div className="pointer-events-none fixed inset-0">
        {/* multi-stop base — warmer near the bottom where the CTA sits */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 70% at 50% -10%, #1c1524 0%, #0f0c15 45%, #0a0910 75%), linear-gradient(180deg, transparent 60%, #150f14 100%)",
          }}
        />
        {/* film-grain texture for depth instead of a flat gradient */}
        <div className="absolute inset-0" style={{ backgroundImage: NOISE_BG, opacity: 0.05, mixBlendMode: "overlay" }} />

        {/* two purposeful warm washes, not corner-blobs */}
        <div
          className="absolute left-1/2 top-[6%] h-72 w-72 -translate-x-1/2 rounded-full bg-[#f2c879]/10 blur-[90px]"
        />
        <div className="absolute bottom-0 left-1/2 h-64 w-[80%] -translate-x-1/2 rounded-full bg-[#e8909e]/10 blur-[100px]" />

        {/* crescent moon */}
        <div className="absolute right-6 top-8 h-11 w-11 sm:right-10 sm:top-10 sm:h-14 sm:w-14" style={{ animation: "moonGlow 5s ease-in-out infinite" }}>
          <svg viewBox="0 0 100 100" className="h-full w-full">
            <path
              d="M62 8C40 8 22 26 22 50s18 42 40 42c8 0 15.5-2.3 21.8-6.3C67.5 90 55 94 41.5 94 15 94 4 68 4 50S15 6 41.5 6C55 6 67.5 10 83.8 14.3 77.5 10.3 70 8 62 8z"
              fill="#f2e6c2"
            />
          </svg>
        </div>

        {/* shooting star, occasional */}
        <div
          className="absolute left-[70%] top-[20%] h-[1.5px] w-16 bg-gradient-to-l from-[#f2e6c2] to-transparent"
          style={{ animation: "shootingStar 9s ease-in infinite 4s" }}
        />

        {stars.map((s, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-[#f2e8c9]"
            style={{
              top: `${s.top}%`,
              left: `${s.left}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animation: `twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
            }}
          />
        ))}

        {/* vignette to hold focus toward the center */}
        <div
          className="absolute inset-0"
          style={{ background: "radial-gradient(120% 90% at 50% 40%, transparent 55%, rgba(0,0,0,0.55) 100%)" }}
        />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center gap-14 px-4 py-12 sm:gap-16 sm:px-6 sm:py-16">
        {/* hero */}
        <section className="hero-enter flex flex-col items-center gap-3 text-center">
          <TeddyIcon className="teddy-bob h-14 w-14 sm:h-16 sm:w-16" />
          <h1 className="font-display text-4xl italic leading-tight sm:text-5xl">
            <span style={{ color: "#f2c879" }}>a little</span> <span style={{ color: "#e8909e" }}>world</span>
            <br />
            <span className="text-[#f2e6c2]">for you</span>
          </h1>
          <WishConstellation />
          <p className="max-w-xs text-sm text-white/55 sm:max-w-sm sm:text-base">
            a few memories, a few notes, and one thing waiting at the end.
          </p>
        </section>

        {/* memories — hung filmstrip */}
        <section className="hero-enter w-full" style={{ animationDelay: "0.1s" }}>
          <SectionLabel>memories</SectionLabel>
          <div className="overflow-hidden rounded-[10px]" style={{ background: "#181119" }}>
            <div
              className="h-3"
              style={{
                backgroundImage: "radial-gradient(circle, #0a0910 38%, transparent 39%)",
                backgroundSize: "16px 16px",
                backgroundPosition: "4px 4px",
              }}
            />
            <div className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 py-5">
              {MEMORIES.map((m, i) => (
                <FilmFrame key={i} memory={m} tilt={TILTS[i % TILTS.length]} index={i} />
              ))}
            </div>
            <div
              className="h-3"
              style={{
                backgroundImage: "radial-gradient(circle, #0a0910 38%, transparent 39%)",
                backgroundSize: "16px 16px",
                backgroundPosition: "4px 4px",
              }}
            />
          </div>
        </section>

        {/* notes */}
        <section className="hero-enter w-full" style={{ animationDelay: "0.2s" }}>
          <SectionLabel>little notes</SectionLabel>
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0">
            {NOTES.map((n, i) => (
              <StickyNote key={i} note={n} tilt={TILTS[(i + 2) % TILTS.length]} index={i} />
            ))}
          </div>
        </section>

        {/* the one way forward */}
        <section className="hero-enter flex w-full flex-col items-center pt-2" style={{ animationDelay: "0.3s" }}>
          <WishCTA coarsePointer={coarsePointer} onOpen={() => onContinue("wish")} />
        </section>

        <p className="pb-4 text-center text-xs text-white/30">scroll up for the memories, whenever you want them back 💫</p>
      </div>
    </div>
  );
}