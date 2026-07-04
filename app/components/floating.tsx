import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

/**
 * Layout (this is the part that changed based on what you described):
 *
 *   [        FEATURED CARD — big, centered, top          ]
 *   [   multi-color title / text / one button, fixed      ]
 *
 *        [card]      [card]      [card]      <- 3 more cards below,
 *      tilted 3D    facing you   tilted 3D      each draggable side
 *       (left)       (center)     (right)        to side with cursor/finger
 *
 * - The featured card stays put — it's the "headline" of the page.
 * - The row of 3 cards below sits in a classic 3D "coverflow" pose (the
 *   outer two angled inward with real rotateY, the middle one facing
 *   forward), and each one can individually be dragged left/right.
 * - Background is a dreamy drifting cloud layer over the night gradient,
 *   plus soft glows and stars, for the "3D interactive site" feel.
 *
 * 👉 Edit FEATURED and ROW_CARDS below to change colors/text/buttons.
 */

const FEATURED = {
  words: [
    { text: "Make", color: "#f2c879" },
    { text: "a", color: "#f2e6c2" },
    { text: "Wish", color: "#e8909e" },
  ],
  text: "This is the big one — add your main message here later. It sits front and center, above everything else.",
  cta: "open →",
};

const ROW_CARDS = [
  { id: "one", color: "#7fa8c9", title: "Wish One", text: "Drag me left or right. Fill me in later.", cta: "make a wish →" },
  { id: "two", color: "#9dbf9e", title: "Wish Two", text: "This one's yours to write too.", cta: "make a wish →" },
  { id: "three", color: "#c9a27a", title: "Wish Three", text: "Add a memory, a note, anything.", cta: "make a wish →" },
];

// how the row cards face at rest — outer two angled inward, center facing forward
const ROW_POSE = [
  { rotateY: 24, z: -40, x: 0 },
  { rotateY: 0, z: 50, x: 0 },
  { rotateY: -24, z: -40, x: 0 },
];

function FeaturedCard({ onAction }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -30, z: -200 }}
      animate={{ opacity: 1, y: 0, z: 90 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      style={{
        animation: "wishFloat 6s ease-in-out infinite",
        transformStyle: "preserve-3d",
      }}
      className="relative z-20"
    >
      <div
        className="relative w-[86vw] max-w-[440px] sm:w-[480px] sm:max-w-none rounded-[28px] p-6 sm:p-9 text-center overflow-hidden"
        style={{
          background: "linear-gradient(160deg, rgba(20,21,34,0.8), rgba(10,11,20,0.8))",
          border: "1px solid rgba(242,200,121,0.35)",
          boxShadow: "0 35px 80px rgba(0,0,0,0.6), 0 0 60px rgba(242,200,121,0.15), inset 0 1px 0 rgba(255,255,255,0.06)",
          backdropFilter: "blur(10px)",
          transformStyle: "preserve-3d",
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{ background: "radial-gradient(circle at 50% 0%, rgba(242,200,121,0.15), transparent 65%)" }}
        />

        <h1
          className="font-display italic text-3xl sm:text-4xl font-semibold mb-4"
          style={{ transform: "translateZ(40px)" }}
        >
          {FEATURED.words.map((w, i) => (
            <span key={i} style={{ color: w.color }}>
              {w.text}
              {i < FEATURED.words.length - 1 ? " " : ""}
            </span>
          ))}
        </h1>

        <p
          className="text-sm sm:text-base leading-relaxed text-[#e9e6da]/90 font-[Quicksand] max-w-sm mx-auto"
          style={{ transform: "translateZ(30px)" }}
        >
          {FEATURED.text}
        </p>

        <button
          onClick={() => onAction("featured")}
          style={{ transform: "translateZ(56px)" }}
          className="mt-6 px-7 sm:px-8 py-3 rounded-full text-sm sm:text-base font-semibold text-[#0c0d18] bg-gradient-to-r from-[#f2c879] to-[#e8909e] shadow-[0_10px_30px_rgba(242,200,121,0.3)] transition-transform hover:scale-105 active:scale-95 mx-auto block"
        >
          {FEATURED.cta}
        </button>
      </div>
    </motion.div>
  );
}

function RowCard({ card, pose, index, onAction, dragConstraintsRef }) {
  return (
    <motion.div
      drag="x"
      dragConstraints={dragConstraintsRef}
      dragElastic={0.2}
      dragMomentum={false}
      initial={{ opacity: 0, rotateY: pose.rotateY, z: -300, x: pose.x }}
      animate={{ opacity: 1, rotateY: pose.rotateY, z: pose.z, x: pose.x }}
      transition={{ delay: 0.3 + index * 0.15, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      whileDrag={{ scale: 1.08, z: 160, rotateY: 0, cursor: "grabbing" }}
      style={{ touchAction: "none", transformStyle: "preserve-3d" }}
      className="cursor-grab select-none"
    >
      <div
        style={{
          animation: `wishFloat ${5 + index * 0.6}s ease-in-out ${index * 0.4}s infinite`,
          transformStyle: "preserve-3d",
        }}
      >
        <div
          className="relative w-[70vw] max-w-[240px] sm:w-[220px] sm:max-w-none min-h-[190px] sm:min-h-[210px] rounded-[22px] p-4 sm:p-5 flex flex-col justify-between overflow-hidden"
          style={{
            background: "linear-gradient(160deg, rgba(20,21,34,0.75), rgba(10,11,20,0.75))",
            border: `1px solid ${card.color}55`,
            boxShadow: `0 20px 45px rgba(0,0,0,0.5), 0 0 30px ${card.color}22`,
            backdropFilter: "blur(8px)",
            transformStyle: "preserve-3d",
          }}
        >
          <div>
            <div className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] mb-2" style={{ color: card.color }}>
              {card.title}
            </div>
            <p className="text-[12px] sm:text-[13px] leading-relaxed text-[#e9e6da]/85 font-[Quicksand]">
              {card.text}
            </p>
          </div>

          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onAction(card.id)}
            style={{ background: `linear-gradient(90deg, ${card.color}, #f2c879)` }}
            className="mt-4 self-start px-3.5 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold text-[#0c0d18] transition-transform hover:scale-105 active:scale-95"
          >
            {card.cta}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default function FloatingBlocksPage({ onContinue }) {
  const boundsRef = useRef(null);

  const sceneRotX = useMotionValue(0);
  const sceneRotY = useMotionValue(0);
  const sceneRX = useSpring(sceneRotX, { stiffness: 40, damping: 20 });
  const sceneRY = useSpring(sceneRotY, { stiffness: 40, damping: 20 });

  const handleSceneMove = (e) => {
    const { innerWidth, innerHeight } = window;
    const px = e.clientX / innerWidth - 0.5;
    const py = e.clientY / innerHeight - 0.5;
    sceneRotY.set(px * 6);
    sceneRotX.set(-py * 6);
  };

  return (
    <div
      className="relative w-full min-h-screen bg-[#07070d] flex flex-col items-center overflow-hidden font-[Quicksand]"
      onPointerMove={handleSceneMove}
      style={{ perspective: "1600px" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600&family=Quicksand:wght@400;500;600;700&display=swap');
        .font-display { font-family: 'Cormorant Garamond', serif; }

        @keyframes wishFloat {
          0%, 100% { translate: 0 0; }
          50% { translate: 0 -12px; }
        }
        @keyframes twinkleSoft {
          0%, 100% { opacity: 0.2; transform: scale(0.8); }
          50% { opacity: 0.9; transform: scale(1.1); }
        }
        @keyframes blobDrift {
          0%, 100% { transform: translate(-6%, -4%) scale(1); }
          50% { transform: translate(6%, 4%) scale(1.15); }
        }
        @keyframes cloudDrift {
          0% { transform: translateX(-15%); }
          100% { transform: translateX(115%); }
        }
        @media (prefers-reduced-motion: reduce) {
          * { animation: none !important; }
        }
      `}</style>

      {/* ---------- BACKGROUND ---------- */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#12132a] via-[#0a0b16] to-[#050509]" />
      <div className="pointer-events-none absolute -top-1/4 left-1/4 w-[75%] h-[75%] rounded-full bg-[#7fa8c9]/10 blur-[110px]" style={{ animation: "blobDrift 16s ease-in-out infinite" }} />
      <div className="pointer-events-none absolute bottom-0 -right-1/4 w-[65%] h-[65%] rounded-full bg-[#e8909e]/10 blur-[110px]" style={{ animation: "blobDrift 20s ease-in-out infinite reverse" }} />

      {/* drifting clouds */}
      {[
        { top: "12%", scale: 1, opacity: 0.14, duration: 55 },
        { top: "22%", scale: 1.6, opacity: 0.1, duration: 80 },
        { top: "8%", scale: 0.8, opacity: 0.18, duration: 40 },
      ].map((c, i) => (
        <div
          key={i}
          className="pointer-events-none absolute left-0 blur-2xl"
          style={{
            top: c.top,
            width: `${260 * c.scale}px`,
            height: `${70 * c.scale}px`,
            opacity: c.opacity,
            background: "radial-gradient(ellipse at center, #f2e6c2 0%, transparent 70%)",
            animation: `cloudDrift ${c.duration}s linear infinite`,
            animationDelay: `${i * -12}s`,
          }}
        />
      ))}

      {/* stars */}
      {Array.from({ length: 26 }).map((_, i) => (
        <div
          key={`star-${i}`}
          className="pointer-events-none absolute rounded-full bg-[#f2e8c9]"
          style={{
            top: `${Math.random() * 60}%`,
            left: `${Math.random() * 100}%`,
            width: `${Math.random() * 1.6 + 0.6}px`,
            height: `${Math.random() * 1.6 + 0.6}px`,
            animation: `twinkleSoft ${Math.random() * 3 + 2.5}s ease-in-out ${Math.random() * 5}s infinite`,
          }}
        />
      ))}

      {/* ---------- FEATURED CARD ---------- */}
      <div className="relative z-10 pt-10 sm:pt-14 px-4" style={{ transformStyle: "preserve-3d" }}>
        <FeaturedCard onAction={(id) => onContinue && onContinue(id)} />
      </div>

      {/* ---------- 3D CARD ROW ---------- */}
      <motion.div
        ref={boundsRef}
        className="relative z-10 w-full flex-1 flex items-center justify-center gap-6 sm:gap-10 px-4 py-10 sm:py-14 flex-wrap"
        style={{
          rotateX: sceneRX,
          rotateY: sceneRY,
          transformStyle: "preserve-3d",
        }}
      >
        {ROW_CARDS.map((card, i) => (
          <RowCard
            key={card.id}
            card={card}
            pose={ROW_POSE[i]}
            index={i}
            dragConstraintsRef={boundsRef}
            onAction={(id) => onContinue && onContinue(id)}
          />
        ))}
      </motion.div>

      <p className="relative z-10 pb-8 text-xs sm:text-sm text-white/40">tap and drag the cards below 💫</p>
    </div>
  );
}