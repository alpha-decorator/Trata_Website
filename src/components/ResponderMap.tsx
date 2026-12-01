// A stylised street map: the crash pings outward, nearby verified responders light up,
// one accepts, and the ambulance is already on its way. Decoration for the Respond page.
export default function ResponderMap({ className = "" }: { className?: string }) {
  const street = "color-mix(in oklab, var(--fg) 14%, transparent)";
  const avenue = "color-mix(in oklab, var(--fg) 22%, transparent)";
  const cx = 420;
  const cy = 300;

  const responders = [
    { x: 300, y: 210, state: "declined" },
    { x: 560, y: 230, state: "accepted" },
    { x: 330, y: 420, state: "idle" },
    { x: 610, y: 400, state: "idle" },
    { x: 180, y: 320, state: "idle" },
  ];

  return (
    <svg viewBox="0 0 840 600" className={className} aria-hidden fill="none">
      {/* river and park */}
      <path d="M-20 520 C 160 470, 260 560, 420 520 S 700 450, 860 500" stroke="rgba(0,102,204,0.18)" strokeWidth="34" strokeLinecap="round" />
      <rect x="640" y="60" width="150" height="110" rx="14" fill="rgba(46,140,90,0.10)" />

      {/* streets */}
      <g stroke={street} strokeWidth="6" strokeLinecap="round">
        {[60, 150, 240, 360, 450, 640].map((y) => (
          <line key={`h${y}`} x1="0" y1={y} x2="840" y2={y} />
        ))}
        {[80, 230, 330, 520, 700, 790].map((x) => (
          <line key={`v${x}`} x1={x} y1="0" x2={x} y2="600" />
        ))}
      </g>
      <g stroke={avenue} strokeWidth="14" strokeLinecap="round">
        <line x1="0" y1={cy} x2="840" y2={cy} />
        <line x1={cx} y1="0" x2={cx} y2="600" />
        <line x1="0" y1="600" x2="560" y2="0" />
      </g>

      {/* the search widening */}
      {[0, 1.2, 2.4].map((d) => (
        <circle key={d} cx={cx} cy={cy} r="240" stroke="var(--orange)" strokeWidth="2" className="radar" style={{ animationDelay: `${d}s` }} />
      ))}
      <circle cx={cx} cy={cy} r="150" stroke="var(--orange)" strokeOpacity="0.35" strokeDasharray="4 8" />
      <circle cx={cx} cy={cy} r="250" stroke="var(--orange)" strokeOpacity="0.2" strokeDasharray="4 8" />

      {/* accepted responder's route */}
      <path d={`M560 230 V300 H${cx + 14}`} stroke="var(--fg)" strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" />
      {/* ambulance route, from far */}
      <path d={`M790 60 V150 H520 V300 H${cx + 14}`} stroke="var(--red)" strokeWidth="3" strokeDasharray="10 8" strokeLinecap="round" opacity="0.7" />

      {/* responders */}
      {responders.map((r) => (
        <g key={`${r.x}-${r.y}`} transform={`translate(${r.x} ${r.y})`}>
          <circle r="15" fill={r.state === "accepted" ? "var(--fg)" : "var(--surface)"} stroke="var(--fg)" strokeWidth="2" opacity={r.state === "declined" ? 0.35 : 1} />
          <path d="M-7 3 h14 v-4 l-3 -4 h-8 l-3 4 z" fill={r.state === "accepted" ? "var(--surface)" : "var(--fg)"} opacity={r.state === "declined" ? 0.35 : 1} />
          {r.state === "declined" && <path d="M-6 -6 L6 6 M6 -6 L-6 6" stroke="var(--red)" strokeWidth="2.5" transform="translate(16 -16)" />}
          {r.state === "accepted" && <path d="M-5 0 L-1 4 L6 -4" stroke="#2e8c5a" strokeWidth="3" transform="translate(18 -18)" strokeLinecap="round" />}
        </g>
      ))}

      {/* ambulance */}
      <g transform="translate(790 60)">
        <rect x="-18" y="-13" width="36" height="26" rx="5" fill="var(--surface)" stroke="var(--red)" strokeWidth="2" />
        <path d="M-5 0 h10 M0 -5 v10" stroke="var(--red)" strokeWidth="3" />
      </g>

      {/* crash */}
      <g transform={`translate(${cx} ${cy})`}>
        <circle r="22" fill="var(--orange)" />
        <circle r="9" fill="var(--surface)" />
      </g>
    </svg>
  );
}
