import { useMemo, useRef, useState } from "react";
import FloatingBlocksPage from "./floating";

/**
 * Design notes:
 * - Palette: near-black indigo night (#0a0b14 → #050509), warm candlelight
 *   gold (#f2c879) and dusty rose (#e8909e), moon-glow blue (#7fa8c9),
 *   cream (#f2e6c2), soft sage (#9dbf9e) and caramel (#c9a27a) round out
 *   the bunting/photo accents.
 * - Type: "Cormorant Garamond" (serif, romantic) for display + message,
 *   "Quicksand" (rounded sans) for labels/buttons — loaded via Google Fonts.
 * - Signature moments: a hand-strung "HAPPY BIRTHDAY" bunting banner that
 *   sways letter by letter, a photo garland clipped to a string with a
 *   little spark that travels along it to tie the photos together, a
 *   sleepy teddy bear tucked beside them, and the night-garden flower
 *   that blooms open on "yes".
 */

// 👉 PASTE YOUR IMAGEKIT.IO PHOTO LINKS HERE (leave "" for a placeholder slot)
const PHOTO_URLS = [
  "", // photo 1
  "", // photo 2
  "", // photo 3
];

const NO_REACTIONS = [
  "no 🙈",
  "wait, no",
  "still no?",
  "hmm, no",
  "try again",
  "nope 😏",
  "not happening",
  "okay fine… no",
];

const BANNER_WORDS = ["HAPPY", "BIRTHDAY"];
const PENNANT_COLORS = ["#f2c879", "#e8909e", "#7fa8c9", "#f2e6c2", "#9dbf9e", "#c9a27a"];
const PHOTO_TILTS = [-6, 4, -4];

export default function BirthdayCard() {
  const [dodgeCount, setDodgeCount] = useState(0);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const [revealed, setRevealed] = useState(false); // controls the on-card bloom + petals moment
  const [showBlocks, setShowBlocks] = useState(false); // controls the full-page switch
  const containerRef = useRef<HTMLDivElement>(null);

  const stars = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        id: i,
        top: Math.random() * 100,
        left: Math.random() * 100,
        size: Math.random() * 1.6 + 0.6,
        delay: Math.random() * 6,
        duration: Math.random() * 3 + 2.5,
      })),
    []
  );

  const fireflies = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        id: i,
        top: Math.random() * 90 + 5,
        left: Math.random() * 90 + 5,
        delay: Math.random() * 8,
        duration: Math.random() * 6 + 8,
      })),
    []
  );

  const petals = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 1.2,
        duration: Math.random() * 2 + 3,
        drift: Math.random() * 60 - 30,
        size: Math.random() * 10 + 10,
      })),
    []
  );

  const letters = useMemo(() => {
    let idx = 0;
    return BANNER_WORDS.map((word) =>
      word.split("").map((ch) => {
        const item = { ch, i: idx, color: PENNANT_COLORS[idx % PENNANT_COLORS.length] };
        idx += 1;
        return item;
      })
    );
  }, []);

  const moveNoButton = () => {
    const node = containerRef.current;
    const bounds = node ? node.getBoundingClientRect() : null;
    const maxX = bounds ? Math.min(bounds.width * 0.32, 110) : 90;
    const maxY = 34;
    const x = Math.random() * maxX * 2 - maxX;
    const y = Math.random() * maxY * 2 - maxY;
    setNoPos({ x, y });
    setDodgeCount((c) => Math.min(c + 1, NO_REACTIONS.length - 1));
  };

  // Full-page takeover — rendered instead of the card, not nested inside it.
  if (showBlocks) {
    return <FloatingBlocksPage onContinue={() => { setShowBlocks(false); setRevealed(false); }} />;
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#07070d] px-3 py-8 sm:px-4 sm:py-10 text-white flex items-center justify-center font-[Quicksand]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Quicksand:wght@400;500;600;700&display=swap');

        @keyframes twinkle {
          0%, 100% { opacity: 0.15; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.15); }
        }
        @keyframes drift {
          0% { transform: translate(0, 0); opacity: 0; }
          10% { opacity: 1; }
          50% { transform: translate(18px, -26px); }
          90% { opacity: 1; }
          100% { transform: translate(-10px, -48px); opacity: 0; }
        }
        @keyframes moonGlow {
          0%, 100% { filter: drop-shadow(0 0 14px rgba(242,200,121,0.55)); }
          50% { filter: drop-shadow(0 0 26px rgba(242,200,121,0.85)); }
        }
        @keyframes auroraDrift {
          0%, 100% { transform: translate(-6%, -4%) scale(1); }
          50% { transform: translate(6%, 4%) scale(1.15); }
        }
        @keyframes shootingStar {
          0% { transform: translate(0, 0); opacity: 0; }
          4% { opacity: 1; }
          18% { transform: translate(-220px, 140px); opacity: 0; }
          100% { transform: translate(-220px, 140px); opacity: 0; }
        }
        @keyframes riseIn {
          0% { opacity: 0; transform: translateY(18px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes bloom {
          0% { transform: scale(0.4) rotate(-15deg); opacity: 0; }
          60% { transform: scale(1.08) rotate(4deg); opacity: 1; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes petalFall {
          0% { transform: translateY(-20px) translateX(0) rotate(0deg); opacity: 0; }
          10% { opacity: 1; }
          100% { transform: translateY(420px) translateX(var(--drift)) rotate(360deg); opacity: 0; }
        }
        @keyframes shimmerBorder {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        @keyframes wiggle {
          0%, 100% { transform: translate(var(--tx), var(--ty)) rotate(0deg); }
          25% { transform: translate(var(--tx), var(--ty)) rotate(-6deg); }
          75% { transform: translate(var(--tx), var(--ty)) rotate(6deg); }
        }
        @keyframes pennantSway {
          0%, 100% { transform: rotate(-5deg); }
          50% { transform: rotate(5deg); }
        }
        @keyframes photoFloat {
          0%, 100% { transform: translateY(0) rotate(var(--tilt)); }
          50% { transform: translateY(-6px) rotate(var(--tilt)); }
        }
        @keyframes spark {
          0% { left: 2%; opacity: 0; }
          8% { opacity: 1; }
          48% { opacity: 1; }
          52% { left: 98%; opacity: 1; }
          60% { opacity: 0; }
          100% { left: 98%; opacity: 0; }
        }
        @keyframes teddyBob {
          0%, 100% { transform: translateY(0) rotate(-3deg); }
          50% { transform: translateY(-5px) rotate(3deg); }
        }
        @keyframes sparkleTwinkle {
          0%, 100% { opacity: 0.35; transform: scale(0.85) rotate(0deg); }
          50% { opacity: 1; transform: scale(1.1) rotate(20deg); }
        }
        .no-btn { transition: transform 0.28s cubic-bezier(.34,1.56,.64,1); }
        .no-btn:active { animation: wiggle 0.3s ease; }
        .font-display { font-family: 'Cormorant Garamond', serif; }
        @media (prefers-reduced-motion: reduce) {
          * { animation: none !important; transition: none !important; }
        }
      `}</style>

      {/* ---------- NIGHT SKY BACKGROUND ---------- */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0d0f1f] via-[#0a0b16] to-[#050509]" />

        {/* soft drifting aurora glow for extra background motion */}
        <div
          className="absolute -top-1/4 left-1/3 w-[70%] h-[70%] rounded-full bg-[#7fa8c9]/10 blur-[100px]"
          style={{ animation: "auroraDrift 14s ease-in-out infinite" }}
        />
        <div
          className="absolute bottom-0 -left-1/4 w-[60%] h-[60%] rounded-full bg-[#e8909e]/10 blur-[100px]"
          style={{ animation: "auroraDrift 18s ease-in-out infinite reverse" }}
        />

        {/* stars */}
        {stars.map((s) => (
          <div
            key={s.id}
            className="absolute rounded-full bg-[#f2e8c9]"
            style={{
              top: `${s.top}%`,
              left: `${s.left}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animation: `twinkle ${s.duration}s ease-in-out ${s.delay}s infinite`,
            }}
          />
        ))}

        {/* occasional shooting star */}
        <div
          className="absolute top-[18%] right-[10%] w-16 h-[1.5px] bg-gradient-to-l from-[#f2e6c2] to-transparent"
          style={{ animation: "shootingStar 7s ease-in infinite 3s" }}
        />

        {/* fireflies */}
        {fireflies.map((f) => (
          <div
            key={f.id}
            className="absolute w-1.5 h-1.5 rounded-full bg-[#f2c879] shadow-[0_0_8px_3px_rgba(242,200,121,0.55)]"
            style={{
              top: `${f.top}%`,
              left: `${f.left}%`,
              animation: `drift ${f.duration}s ease-in-out ${f.delay}s infinite`,
            }}
          />
        ))}

        {/* crescent moon */}
        <div
          className="absolute top-6 right-6 sm:top-10 sm:right-14 w-12 h-12 sm:w-16 sm:h-16"
          style={{ animation: "moonGlow 5s ease-in-out infinite" }}
        >
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <path
              d="M62 8C40 8 22 26 22 50s18 42 40 42c8 0 15.5-2.3 21.8-6.3C67.5 90 55 94 41.5 94 15 94 4 68 4 50S15 6 41.5 6C55 6 67.5 10 83.8 14.3 77.5 10.3 70 8 62 8z"
              fill="#f2e6c2"
            />
          </svg>
        </div>

        {/* horizon glow */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[140%] h-40 bg-[#7fa8c9]/10 blur-[80px] rounded-full" />
      </div>

      {/* ---------- MAIN CARD ---------- */}
      <div
        className="relative z-10 w-full max-w-md sm:max-w-lg"
        style={{ animation: "riseIn 0.8s ease-out" }}
      >
        <div className="relative rounded-[28px] p-[1.5px] bg-gradient-to-br from-[#f2c879]/60 via-white/10 to-[#e8909e]/50">
          <div
            className="absolute -inset-6 rounded-[36px] bg-gradient-to-br from-[#f2c879]/10 to-[#e8909e]/10 blur-2xl"
            style={{ animation: "shimmerBorder 4s ease-in-out infinite" }}
          />

          <div className="relative rounded-[26px] bg-[#0c0d18]/90 backdrop-blur-xl px-5 py-8 sm:px-10 sm:py-12 text-center shadow-[0_25px_90px_rgba(0,0,0,0.7)]">
            {/* corner sparkle doodles */}
            <svg viewBox="0 0 24 24" className="absolute top-3 left-3 w-4 h-4 sm:w-5 sm:h-5 text-[#f2c879]/70" style={{ animation: "sparkleTwinkle 3.5s ease-in-out infinite" }} fill="currentColor">
              <path d="M12 0l1.8 8.2L22 10l-8.2 1.8L12 20l-1.8-8.2L2 10l8.2-1.8z" />
            </svg>
            <svg viewBox="0 0 24 24" className="absolute bottom-3 right-3 w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#e8909e]/70" style={{ animation: "sparkleTwinkle 4.2s ease-in-out infinite 1s" }} fill="currentColor">
              <path d="M12 0l1.8 8.2L22 10l-8.2 1.8L12 20l-1.8-8.2L2 10l8.2-1.8z" />
            </svg>

            {/* ---------- HANGING BUNTING BANNER ---------- */}
            <div className="mb-5 sm:mb-6 -mt-1">
              <svg viewBox="0 0 320 20" preserveAspectRatio="none" className="w-full h-3 sm:h-4">
                <path d="M0,3 Q160,22 320,3" stroke="#f2e6c2" strokeOpacity="0.35" strokeWidth="1.5" fill="none" />
              </svg>
              <div className="flex flex-wrap items-start justify-center gap-x-0.5 gap-y-2 -mt-1 px-1">
                {letters.map((word, wi) => (
                  <div key={wi} className="flex items-start" style={{ marginRight: wi < letters.length - 1 ? "10px" : 0 }}>
                    {word.map((letter) => (
                      <div key={letter.i} className="flex flex-col items-center" style={{ marginLeft: "1px", marginRight: "1px" }}>
                        <div className="w-[1.5px] h-2 bg-white/25" />
                        <div
                          className="flex items-center justify-center text-[9px] sm:text-[11px] font-bold text-[#0c0d18]"
                          style={{
                            width: "16px",
                            height: "20px",
                            backgroundColor: letter.color,
                            clipPath: "polygon(0% 0%, 100% 0%, 100% 62%, 50% 100%, 0% 62%)",
                            transformOrigin: "top center",
                            animation: `pennantSway ${2.4 + (letter.i % 3) * 0.3}s ease-in-out ${letter.i * 0.12}s infinite`,
                          }}
                        >
                          {letter.ch}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 mb-5 text-[10px] sm:text-xs uppercase tracking-[0.35em] text-[#f2c879]/80">
              <span>✦</span>
              <span>a little note, just for you</span>
              <span>✦</span>
            </div>

            {/* ---------- PHOTO GARLAND ---------- */}
            <div className="relative mb-6 sm:mb-7">
              <div className="relative">
                <svg viewBox="0 0 320 16" preserveAspectRatio="none" className="w-full h-3">
                  <path d="M0,2 Q160,18 320,2" stroke="#f2e6c2" strokeOpacity="0.3" strokeWidth="1.5" fill="none" />
                </svg>
                {/* traveling spark that "links" the photos together */}
                <div
                  className="absolute top-0 w-1.5 h-1.5 rounded-full bg-[#f2c879] shadow-[0_0_6px_2px_rgba(242,200,121,0.7)]"
                  style={{ animation: "spark 6s ease-in-out infinite" }}
                />
              </div>

              <div className="flex flex-wrap items-start justify-center gap-3 sm:gap-4 mt-1 relative">
                {PHOTO_URLS.map((url, i) => (
                  <div
                    key={i}
                    className="flex flex-col items-center"
                    style={{ "--tilt": `${PHOTO_TILTS[i % PHOTO_TILTS.length]}deg`, animation: `photoFloat ${4 + i * 0.6}s ease-in-out ${i * 0.4}s infinite` } as React.CSSProperties}
                  >
                    <div className="w-3 h-1.5 rounded-b-sm bg-[#c9a27a] mb-0.5" />
                    <div className="bg-[#f2ede0] p-1.5 pb-3 rounded-[3px] shadow-[0_8px_20px_rgba(0,0,0,0.45)]">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-[2px] overflow-hidden bg-[#0c0d18]/10 flex items-center justify-center border border-dashed border-[#0c0d18]/15">
                        {url ? (
                          <img src={url} alt={`memory ${i + 1}`} className="w-full h-full object-cover" loading="lazy" />
                        ) : (
                          <span className="text-[9px] sm:text-[10px] text-[#0c0d18]/40 text-center leading-tight px-1">
                            📷<br />add photo
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {/* teddy bear peeking beside the garland */}
                <div className="flex items-end" style={{ animation: "teddyBob 3.4s ease-in-out infinite" }}>
                  <svg viewBox="0 0 64 64" className="w-10 h-10 sm:w-12 sm:h-12">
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
                </div>
              </div>
            </div>

            {/* flower / bloom */}
            <div
              className="mx-auto mb-4 w-16 h-16 sm:w-20 sm:h-20"
              style={{ animation: revealed ? "bloom 0.9s cubic-bezier(.34,1.56,.64,1)" : "none" }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <ellipse
                    key={deg}
                    cx="50"
                    cy="30"
                    rx="14"
                    ry="22"
                    fill={revealed ? "#e8909e" : "#e8909e99"}
                    transform={`rotate(${deg} 50 50)`}
                  />
                ))}
                <circle cx="50" cy="50" r="10" fill="#f2c879" />
              </svg>
            </div>

            {/* message */}
            <div className="font-display text-[16px] sm:text-lg leading-relaxed text-[#e9e6da]/90 border border-white/10 rounded-2xl bg-white/[0.03] px-4 py-5 sm:px-7 sm:py-8">
              <p>hey…</p>
              <p className="mt-3">
                I don't think you realize how special you are.
              </p>
              <p className="mt-3">
                You make things feel lighter, softer, better.
              </p>
              <p className="mt-3 text-[#f2c879]">
                So today, just be happy — you really deserve it.
              </p>
            </div>

            {!revealed ? (
              <>
                <p className="mt-7 mb-5 text-xs sm:text-sm tracking-wide text-white/50">
                  want to see what I made for you?
                </p>

                <div
                  ref={containerRef}
                  className="relative flex items-center justify-center gap-5 sm:gap-8 h-20"
                >
                  <button
                    onClick={() => {
                      setRevealed(true);
                      // let the bloom + petals play for a beat, then move to the 3D page
                      setTimeout(() => {
                        setShowBlocks(true);
                      }, 1400);
                    }}
                    className="relative px-7 sm:px-9 py-3 rounded-full text-sm sm:text-base font-semibold text-[#0c0d18] bg-gradient-to-r from-[#f2c879] to-[#e8909e] shadow-[0_8px_30px_rgba(242,200,121,0.35)] transition-transform hover:scale-105 active:scale-95"
                  >
                    <span className="flex items-center gap-1.5">yes 💛</span>
                  </button>

                  <button
                    onMouseEnter={moveNoButton}
                    onTouchStart={(e) => {
                      e.preventDefault();
                      moveNoButton();
                    }}
                    onClick={moveNoButton}
                    style={{ left: `${noPos.x}px`, top: `${noPos.y}px`, transform: `translate(${noPos.x}px, ${noPos.y}px)` }}
                    className="no-btn px-7 sm:px-9 py-3 rounded-full text-sm sm:text-base font-medium text-white/70 bg-white/[0.06] border border-white/15 hover:bg-white/10 whitespace-nowrap"
                  >
                    {NO_REACTIONS[dodgeCount]}
                  </button>
                </div>
              </>
            ) : (
              <div className="relative mt-7" style={{ animation: "riseIn 0.6s ease-out" }}>
                <p className="font-display italic text-lg sm:text-xl text-[#f2c879]">
                  knew you'd say yes 💛
                </p>
                <p className="mt-2 text-xs sm:text-sm text-white/50">
                  hope this made you smile, even a little.
                </p>
                {/* TODO: add the actual gift / surprise reveal content here later */}
              </div>
            )}
          </div>
        </div>

        {/* petals falling on reveal */}
        {revealed && (
          <div className="pointer-events-none absolute inset-x-0 -top-4 h-full overflow-visible">
            {petals.map((p) => (
              <div
                key={p.id}
                className="absolute rounded-full bg-gradient-to-br from-[#e8909e] to-[#f2c879]"
                style={{
                  left: `${p.left}%`,
                  width: `${p.size}px`,
                  height: `${p.size * 0.7}px`,
                  transform: `translateX(${p.drift}px)`,
                  animation: `petalFall ${p.duration}s ease-in ${p.delay}s forwards`,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
