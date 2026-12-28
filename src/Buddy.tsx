export function Buddy({ mood }: { mood: string }) {
  const sad = mood === "sad";
  return (
    <svg className="buddy" viewBox="0 0 360 290" aria-hidden="true">
      <defs>
        {[
          ["shell", "#fff", "#fff", "#bfdfff"],
          ["blue", "#65d6ff", "#328aff", "#1554d8"],
          ["screen", "#244777", "#132f58", "#081d41"],
        ].map(([id, a, b, c]) => (
          <linearGradient key={id} id={id} x2=".25" y2="1">
            <stop stopColor={a} />
            <stop offset=".52" stopColor={b} />
            <stop offset="1" stopColor={c} />
          </linearGradient>
        ))}
      </defs>
      <ellipse cx="180" cy="276" rx="77" ry="8" fill="#528de7" opacity=".22" />
      <g fill="#ffcf36" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round">
        <path d="M38 52q4 19 18 21-14 3-18 21-4-18-18-21 14-2 18-21M310 32q4 24 21 26-17 4-21 26-5-22-21-26 16-2 21-26M295 218q3 14 14 16-11 2-14 16-3-14-14-16 11-2 14-16" />
      </g>
      <g stroke="#2055aa" strokeWidth="3.5" fill="url(#shell)">
        <path d="M180 54V24" strokeWidth="7" />
        <circle cx="180" cy="21" r="14" fill="url(#blue)" />
        <ellipse
          cx="106"
          cy="214"
          rx="17"
          ry="31"
          transform="rotate(35 106 214)"
        />
        <g transform={sad ? "translate(512 0) scale(-1 1)" : ""}>
          {sad ? (
            <ellipse
              cx="258"
              cy="214"
              rx="17"
              ry="31"
              transform="rotate(35 258 214)"
            />
          ) : (
            <>
              <path
                d="M226 191Q258 197 276 166L302 180Q281 238 234 222Z"
                fill="url(#blue)"
              />
              <ellipse
                cx="295"
                cy="165"
                rx="22"
                ry="32"
                transform="rotate(32 295 165)"
              />
            </>
          )}
        </g>
        <path d="M126 175C101 195 127 260 180 260S259 195 234 175Z" />
        <rect x="63" y="95" width="234" height="67" rx="27" fill="url(#blue)" />
        <path d="M180 43C103 43 83 73 83 128S119 193 180 193 277 184 277 128 257 43 180 43Z" />
        <rect
          x="101"
          y="74"
          width="158"
          height="100"
          rx="46"
          fill="url(#screen)"
          stroke="#8dbaf2"
          strokeWidth="5"
        />
      </g>
      <path
        fill="#ff6489"
        d="M180 239l-14-14c-9-12 6-22 14-12 8-10 23 0 14 12Z"
      />
      <g fill="#ff96b8">
        <ellipse cx="130" cy="140" rx="10" ry="5" />
        <ellipse cx="230" cy="140" rx="10" ry="5" />
      </g>
      <g stroke="#79f5ff" strokeWidth="7" strokeLinecap="round" fill="none">
        {mood === "happy" ? (
          <path d="M135 122q10-23 20 0M205 122q10-23 20 0" />
        ) : (
          <path d="M145 111v13M215 111v13" strokeWidth="13" />
        )}
        <path
          d={
            sad
              ? "M170 146q10-12 20 0"
              : mood === "neutral"
                ? "M172 140h16"
                : "M166 136q14 19 28 0"
          }
          strokeWidth="5"
        />
      </g>
      {!sad && (
        <path
          d="M302 113l5-14m11 24 13-10m-5 25 15-3"
          stroke="#328aff"
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
