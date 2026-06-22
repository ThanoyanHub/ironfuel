import React from "react";

// IronFuel brand mark: a dumbbell + lightning bolt inside a rounded badge,
// paired with the wordmark. `light` flips the wordmark color for dark backgrounds.
const Logo = ({ size = 40, showText = true, light = false }) => {
  return (
    <div className="flex items-center gap-3">
      <svg width={size} height={size} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
        <rect width="64" height="64" rx="16" fill="#741A2F" />
        <path d="M14 27h4v10h-4z" fill="#FFC6A8" />
        <path d="M10 30h2v4h-2z" fill="#FFC6A8" />
        <path d="M46 27h4v10h-4z" fill="#FFC6A8" />
        <path d="M52 30h2v4h-2z" fill="#FFC6A8" />
        <rect x="20" y="29" width="24" height="6" rx="2" fill="#FFC6A8" />
        <path d="M30 18 L24 34 L29 34 L26 46 L40 28 L34 28 Z" fill="#FFF8F3" />
      </svg>
      {showText && (
        <div className="leading-none">
          <p className={`font-display text-xl tracking-wide ${light ? "text-peach-50" : "text-maroon-500"}`}>
            IRONFUEL
          </p>
          <p className={`text-[10px] font-semibold tracking-[0.35em] ${light ? "text-peach-300" : "text-maroon-300"}`}>
            NUTRITION
          </p>
        </div>
      )}
    </div>
  );
};

export default Logo;
