import React from "react";

interface LogoProps {
  className?: string;
  iconClassName?: string;
  showText?: boolean;
  textSizeClass?: string;
  variant?: "default" | "amber" | "monochrome";
}

export function CatalogStackLogo({
  className = "flex items-center gap-2.5",
  iconClassName = "h-9 w-9",
  showText = false,
  textSizeClass = "text-xl font-bold tracking-tight",
  variant = "default",
}: LogoProps) {
  // Brand color variables based on selected variant
  let gradientClass = "from-emerald-500 via-primary to-accent";
  let prefixColor = "text-emerald-500";
  let highlightColor = "#a7f3d0";
  let arrowGradientStop = "#d1fae5";

  if (variant === "amber") {
    gradientClass = "from-amber-600 via-amber-500 to-orange-600";
    prefixColor = "text-amber-500";
    highlightColor = "#fde68a";
    arrowGradientStop = "#fef3c7";
  } else if (variant === "monochrome") {
    gradientClass = "from-zinc-700 via-zinc-800 to-zinc-900";
    prefixColor = "text-zinc-200";
    highlightColor = "#e4e4e7";
    arrowGradientStop = "#f4f4f5";
  }

  const brandPrefix = "Catalog";
  const brandSuffix = "Stack";


  return (
    <div className={className}>
      <div className={`flex items-center justify-center rounded-xl bg-gradient-to-br ${gradientClass} p-1.5 shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 transition-all ${iconClassName}`}>
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full text-white"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="logo-arrow-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor={arrowGradientStop} />
            </linearGradient>
          </defs>
          {/* Custom Shopping Bag handle and outline */}
          <path
            d="M32 40 C32 24, 68 24, 68 40"
            stroke="currentColor"
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />
          {/* Shopping bag base */}
          <path
            d="M20 38 L80 38 L72 88 C72 92, 68 95, 62 95 L38 95 C32 95, 28 92, 28 88 Z"
            fill="currentColor"
            opacity="0.15"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          {/* Sending Paper Airplane symbol */}
          <path
            d="M30 65 L76 40 L52 82 L47 62 Z"
            fill="url(#logo-arrow-grad)"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M76 40 L47 62 L38 52 Z"
            fill={highlightColor}
            opacity="0.9"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {showText && (
        <span className={`${textSizeClass} font-black flex items-center`}>
          <span className={`${prefixColor} font-black`}>{brandPrefix}</span>
          <span className="text-slate-800 dark:text-slate-200 font-bold ml-1">{brandSuffix}</span>
        </span>
      )}
    </div>
  );
}

