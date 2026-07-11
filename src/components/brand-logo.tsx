interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  className?: string;
}

const sizes = {
  sm: { vSize: "text-3xl", restSize: "text-base", spacing: "tracking-[0.25em]", gap: "gap-0", taglineSize: "text-[8px]", containerPadding: "p-3" },
  md: { vSize: "text-5xl", restSize: "text-xl", spacing: "tracking-[0.3em]", gap: "gap-0", taglineSize: "text-[10px]", containerPadding: "p-4" },
  lg: { vSize: "text-6xl", restSize: "text-2xl", spacing: "tracking-[0.35em]", gap: "gap-0", taglineSize: "text-xs", containerPadding: "p-5" },
};

export function BrandLogo({ size = "md", showTagline = true, className = "" }: BrandLogoProps) {
  const s = sizes[size];

  return (
    <div
      className={`inline-flex flex-col items-center ${className}`}
      style={{ backgroundColor: "#F8EAEA" }}
    >
      <div className={`${s.containerPadding} flex flex-col items-center`}>
        {/* VIBHASHI */}
        <div className={`flex items-center ${s.gap} leading-none`}>
          {/* Large calligraphic V */}
          <span
            className={`${s.vSize} font-serif italic font-bold leading-none`}
            style={{
              color: "#7A1F3D",
              fontFamily: "'Playfair Display', 'Georgia', serif",
              transform: "translateY(-2px)",
              letterSpacing: "0",
            }}
          >
            V
          </span>
          {/* IBHASHI in thin serif */}
          <span
            className={`${s.restSize} font-serif font-light uppercase ${s.spacing} leading-none`}
            style={{
              color: "#7A1F3D",
              fontFamily: "'Playfair Display', 'Georgia', serif",
              fontWeight: 300,
            }}
          >
            IBHASHI
          </span>
        </div>

        {/* Tagline with lines */}
        {showTagline && (
          <div className="flex items-center gap-2 mt-1.5">
            <div className="h-px" style={{ width: "20px", backgroundColor: "#7A1F3D" }} />
            <span
              className={`${s.taglineSize} uppercase font-light`}
              style={{
                color: "#7A1F3D",
                letterSpacing: "0.25em",
                fontWeight: 300,
                opacity: 0.8,
              }}
            >
              GRACE IN EVERY DRAPE
            </span>
            <div className="h-px" style={{ width: "20px", backgroundColor: "#7A1F3D" }} />
          </div>
        )}
      </div>
    </div>
  );
}
