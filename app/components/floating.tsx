import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

/**
 * FloatingBlocksPage — "a little world for you"
 *
 *   [ teddy ]  [ headline ]  [ subtitle ]
 *   ---------- memories -----------------   <- swipeable polaroids
 *   ---------- little notes -------------   <- swipeable sticky notes
 *   ---------- one glowing button -------   <- the only way forward
 *
 * Complete redesign from the coverflow-cards version:
 *  - dark, warm palette (charcoal + gold/rose/clay) — no blue accent
 *  - photos are a plain scroll-snap strip, not custom drag code, so
 *    it's naturally smooth and bug-free on mobile
 *  - notes use a handwritten display font for a personal feel
 *  - a single CTA card replaces the three wish-cards; it gets a subtle
 *    pointer-driven tilt on desktop only (coarse pointers skip it)
 *  - page itself is the scroll container (h-screen + overflow-y-auto)
 *    so it works the same way whether this is mounted standalone or
 *    swapped in for another full-page view
 *
 * 👉 Drop your ImageKit.io URLs into MEMORIES below (leave "" for a
 *    placeholder slot). Edit NOTES for the little messages.
 */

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

function PolaroidPhoto({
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
      className="float-item snap-center shrink-0"
      style={{ ["--tilt" as never]: `${tilt}deg`, animationDelay: `${index * 0.3}s` } as React.CSSProperties}
    >
      <div className="w-[62vw] max-w-[190px] rounded-[4px] bg-[#f2ede0] p-2 pb-5 shadow-[0_14px_30px_rgba(0,0,0,0.5)] sm:w-[190px]">
        <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-[2px] border border-dashed border-[#0c0d18]/15 bg-[#0c0d18]/10">
          {memory.url ? (
            <img src={memory.url} alt={memory.caption} loading="lazy" className="h-full w-full object-cover" />
          ) : (
            <span className="px-2 text-center text-[10px] leading-tight text-[#0c0d18]/40">
              📷
              <br />
              add photo
            </span>
          )}
        </div>
        <p className="font-display mt-2 truncate text-center text-[13px] italic text-[#0c0d18]/70">{memory.caption}</p>
      </div>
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
        className="font-hand relative w-[64vw] max-w-[220px] rounded-[6px] px-4 pb-4 pt-6 text-[17px] leading-snug text-[#241f1a] sm:w-full"
        style={{ background: note.color }}
      >
        <span className="absolute -top-2 left-1/2 h-4 w-10 -translate-x-1/2 -rotate-3 rounded-[2px] bg-white/50" />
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
      setTilt({ x: -py * 8, y: px * 8 });
      raf.current = null;
    });
  };

  const onLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative w-full max-w-sm rounded-[28px] p-[1.5px]"
      style={{
        background: "linear-gradient(135deg, #f2c879, #e8909e, #c9a27a)",
        transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: "transform 0.4s cubic-bezier(0.16,1,0.3,1)",
      }}
    >
      <div className="cta-glow pointer-events-none absolute -inset-6 rounded-[36px] bg-gradient-to-br from-[#f2c879]/20 to-[#e8909e]/20 blur-2xl" />
      <div className="relative rounded-[26px] bg-[#14111a]/95 px-6 py-8 text-center backdrop-blur-xl sm:px-9 sm:py-10">
        <TeddyIcon className="teddy-bob mx-auto mb-3 h-12 w-12 sm:h-14 sm:w-14" />
        <h2 className="font-display text-2xl italic text-[#f2e6c2] sm:text-3xl">ready for your wish?</h2>
        <p className="mt-2 text-xs text-white/50 sm:text-sm">one tap, and it's yours.</p>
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
      Array.from({ length: coarsePointer ? 16 : 26 }).map(() => ({
        top: Math.random() * 70,
        left: Math.random() * 100,
        size: Math.random() * 1.5 + 0.6,
        dur: Math.random() * 3 + 2.5,
        delay: Math.random() * 5,
      })),
    [coarsePointer]
  );

  return (
    <div
      className="relative h-screen w-full overflow-y-auto overflow-x-hidden overscroll-contain bg-[#0b0a10] font-[Quicksand] text-white"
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
        @keyframes auroraDrift {
          0%, 100% { transform: translate(-6%, -4%) scale(1); }
          50% { transform: translate(6%, 4%) scale(1.15); }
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

        @keyframes ctaGlow {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        .cta-glow { animation: ctaGlow 4s ease-in-out infinite; }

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

      {/* fixed dark background — stays put while the page scrolls */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#151019] via-[#0d0b12] to-[#07060a]" />
        <div
          className="absolute -top-1/4 left-1/4 h-[70%] w-[70%] rounded-full bg-[#c9a27a]/10 blur-[100px]"
          style={{ animation: "auroraDrift 16s ease-in-out infinite" }}
        />
        <div
          className="absolute -right-1/4 bottom-0 h-[60%] w-[60%] rounded-full bg-[#e8909e]/10 blur-[100px]"
          style={{ animation: "auroraDrift 20s ease-in-out infinite reverse" }}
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
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center gap-14 px-4 py-12 sm:gap-16 sm:px-6 sm:py-16">
        {/* hero */}
        <section className="hero-enter flex flex-col items-center gap-4 text-center">
          <TeddyIcon className="teddy-bob h-14 w-14 sm:h-16 sm:w-16" />
          <h1 className="font-display text-4xl italic leading-tight sm:text-5xl">
            <span style={{ color: "#f2c879" }}>a little</span> <span style={{ color: "#e8909e" }}>world</span>
            <br />
            <span className="text-[#f2e6c2]">for you</span>
          </h1>
          <p className="max-w-xs text-sm text-white/55 sm:max-w-sm sm:text-base">
            a few memories, a few notes, and one thing waiting at the end.
          </p>
        </section>

        {/* memories */}
        <section className="hero-enter w-full" style={{ animationDelay: "0.1s" }}>
          <SectionLabel>memories</SectionLabel>
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2">
            {MEMORIES.map((m, i) => (
              <PolaroidPhoto key={i} memory={m} tilt={TILTS[i % TILTS.length]} index={i} />
            ))}
          </div>
        </section>

        {/* notes */}
        <section className="hero-enter w-full" style={{ animationDelay: "0.2s" }}>
          <SectionLabel>little notes</SectionLabel>
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0">
            {NOTES.map((n, i) => (
              <StickyNote key={i} note={n} tilt={TILTS[(i + 2) % TILTS.length]} index={i} />
            ))}
          </div>
        </section>

        {/* the one way forward */}
        <section className="hero-enter flex w-full flex-col items-center" style={{ animationDelay: "0.3s" }}>
          <WishCTA coarsePointer={coarsePointer} onOpen={() => onContinue("wish")} />
        </section>

        <p className="pb-4 text-center text-xs text-white/30">scroll up for the memories, whenever you want them back 💫</p>
      </div>
    </div>
  );
}