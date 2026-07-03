"use client";

import { useState } from "react";

export default function BirthdayCard() {
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });

  const moveNoButton = () => {
    const x = Math.random() * 120 - 60;
    const y = Math.random() * 60 - 30;
    setNoPos({ x, y });
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden 
    bg-gradient-to-br from-[#0f0f17] via-[#151522] to-[#0a0a12] text-white">

      {/* 🌸 BACKGROUND BLOBS */}
      <div className="absolute top-[-120px] left-[-120px] w-[350px] h-[350px] bg-pink-500/20 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-120px] right-[-120px] w-[350px] h-[350px] bg-purple-500/20 blur-[120px] rounded-full"></div>

      {/* 🌼 FLOATING */}
      <div className="absolute inset-0 pointer-events-none text-xl sm:text-2xl">
        <div className="absolute top-10 left-10 animate-[floaty_7s_ease-in-out_infinite]">🌸</div>
        <div className="absolute bottom-20 right-10 animate-[floaty_6s_ease-in-out_infinite]">🌼</div>
        <div className="absolute top-1/2 left-1/3 animate-[floaty_8s_ease-in-out_infinite]">💗</div>
      </div>

      {/* MAIN CARD */}
      <div className="w-full max-w-xl">

        <div className="relative rounded-3xl p-6 sm:p-10 
        bg-white/5 backdrop-blur-2xl border border-white/10
        shadow-[0_20px_80px_rgba(0,0,0,0.8)] text-center">

          {/* ✨ glow border effect */}
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-pink-500/10 to-purple-500/10 blur-xl opacity-60"></div>

          {/* CONTENT */}
          <div className="relative z-10">

            {/* 🧸 */}
            <div className="text-5xl sm:text-6xl mb-3 animate-[floaty_6s_ease-in-out_infinite]">
              🧸
            </div>

            {/* TITLE */}
            <h1 className="text-2xl sm:text-3xl font-semibold mb-4 
            bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
              happy birthday 💗
            </h1>

            {/* 💌 MESSAGE (IMPROVED) */}
            <div className="bg-white/5 border border-white/10 rounded-xl 
            p-5 sm:p-7 text-sm sm:text-base leading-relaxed text-gray-300 
            shadow-inner backdrop-blur-md">

              hey… <br /><br />
              i don’t think you even realize how special you are. <br />
              you make things feel lighter, softer… better. <br /><br />
              so today, just… be happy, okay? 🌸💗 <br />
              because you really deserve it.
            </div>

            {/* QUESTION */}
            <p className="text-gray-400 text-xs sm:text-sm mt-6 mb-6">
              want to see what i made for you?
            </p>

            {/* BUTTONS */}
            <div className="relative flex items-center justify-center gap-4 sm:gap-8 h-20">

              {/* YES */}
              <button className="bg-gradient-to-r from-pink-500 to-purple-500 
              px-6 sm:px-8 py-2.5 sm:py-3 rounded-full text-sm sm:text-base
              font-medium shadow-lg transition 
              hover:scale-105 active:scale-95">
                yes 💗
              </button>

              {/* NO */}
              <button
                onMouseEnter={moveNoButton}
                onTouchStart={moveNoButton}
                onClick={moveNoButton}
                style={{ transform: `translate(${noPos.x}px, ${noPos.y}px)` }}
                className="bg-white/10 border border-white/20 
                px-6 sm:px-8 py-2.5 sm:py-3 rounded-full 
                text-gray-300 text-sm sm:text-base
                transition hover:bg-white/20"
              >
                no 🙈
              </button>

            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
