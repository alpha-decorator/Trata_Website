// A 2D Arduino-style microcontroller board, drawn as line art.
// Used as a transparent backdrop on the Detect page; it is decoration, not a schematic.
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export default function CircuitBoard({ className = "" }: { className?: string }) {
  const line = "color-mix(in oklab, var(--sub) 60%, transparent)";
  const faint = "color-mix(in oklab, var(--sub) 30%, transparent)";
  const hot = "var(--orange)";

  return (
    <svg viewBox="0 0 1000 700" className={className} aria-hidden fill="none" strokeLinejoin="round">
      {/* PCB outline with the familiar notched edge */}
      <path
        d="M40 30 H880 L900 50 V250 L940 290 V560 L900 600 V650 Q900 670 880 670 H40 Q20 670 20 650 V50 Q20 30 40 30 Z"
        stroke={line}
        strokeWidth="2.5"
      />
      <path d="M52 44 H870 L886 60 V256 L926 296 V552 L886 592 V646 Q886 656 876 656 H44 Q34 656 34 646 V54 Q34 44 44 44 Z" stroke={faint} strokeWidth="1" strokeDasharray="4 6" />

      {/* mounting holes */}
      {[
        [80, 90],
        [80, 610],
        [860, 100],
        [850, 620],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="16" stroke={line} strokeWidth="2" />
          <circle cx={x} cy={y} r="8" stroke={faint} />
        </g>
      ))}

      {/* USB connector and power jack, overhanging the left edge */}
      <rect x="-10" y="110" width="170" height="130" rx="6" stroke={line} strokeWidth="2" />
      <rect x="4" y="130" width="120" height="90" rx="4" stroke={faint} />
      <rect x="-10" y="470" width="150" height="120" rx="10" stroke={line} strokeWidth="2" />
      <circle cx="60" cy="530" r="30" stroke={faint} />
      <circle cx="60" cy="530" r="10" stroke={line} />

      {/* top header: digital pins */}
      <rect x="330" y="50" width="540" height="40" rx="3" stroke={line} strokeWidth="2" />
      {range(18).map((i) => (
        <rect key={`t${i}`} x={340 + i * 29.5} y="61" width="18" height="18" stroke={faint} />
      ))}
      <text x="600" y="112" textAnchor="middle" fontSize="13" fill={faint} fontFamily="var(--font-jetbrains)" letterSpacing="3">
        DIGITAL (PWM~)
      </text>

      {/* bottom headers: power and analog */}
      <rect x="380" y="610" width="230" height="40" rx="3" stroke={line} strokeWidth="2" />
      {range(8).map((i) => (
        <rect key={`p${i}`} x={390 + i * 27.5} y="621" width="18" height="18" stroke={faint} />
      ))}
      <rect x="640" y="610" width="180" height="40" rx="3" stroke={line} strokeWidth="2" />
      {range(6).map((i) => (
        <rect key={`a${i}`} x={650 + i * 27.5} y="621" width="18" height="18" stroke={faint} />
      ))}
      <text x="495" y="600" textAnchor="middle" fontSize="13" fill={faint} fontFamily="var(--font-jetbrains)" letterSpacing="3">POWER</text>
      <text x="730" y="600" textAnchor="middle" fontSize="13" fill={faint} fontFamily="var(--font-jetbrains)" letterSpacing="3">ANALOG IN</text>

      {/* the main microcontroller (DIP-28) */}
      <rect x="430" y="440" width="400" height="90" rx="6" stroke={line} strokeWidth="2.5" />
      <circle cx="455" cy="485" r="9" stroke={faint} />
      {range(14).map((i) => (
        <g key={`d${i}`}>
          <rect x={445 + i * 27.5} y="426" width="12" height="14" stroke={faint} />
          <rect x={445 + i * 27.5} y="530" width="12" height="14" stroke={faint} />
        </g>
      ))}
      <text x="640" y="492" textAnchor="middle" fontSize="18" fill={line} fontFamily="var(--font-jetbrains)" letterSpacing="4">
        TRATA · V1
      </text>

      {/* wireless module with antenna meander */}
      <rect x="470" y="170" width="250" height="190" rx="6" stroke={line} strokeWidth="2" />
      <rect x="490" y="215" width="210" height="125" rx="4" stroke={faint} />
      <path d="M490 195 h30 v-14 h20 v14 h20 v-14 h20 v14 h20 v-14 h20 v14 h20 v-14 h20 v14 h30" stroke={line} strokeWidth="1.5" />
      <text x="595" y="285" textAnchor="middle" fontSize="13" fill={faint} fontFamily="var(--font-jetbrains)" letterSpacing="2">BLE · MCU</text>

      {/* USB-serial chip (QFP) */}
      <rect x="215" y="150" width="96" height="96" rx="4" stroke={line} strokeWidth="2" />
      {range(8).map((i) => (
        <g key={`q${i}`} stroke={faint}>
          <line x1={225 + i * 11} y1="150" x2={225 + i * 11} y2="138" />
          <line x1={225 + i * 11} y1="246" x2={225 + i * 11} y2="258" />
          <line x1="215" y1={160 + i * 11} x2="203" y2={160 + i * 11} />
          <line x1="311" y1={160 + i * 11} x2="323" y2={160 + i * 11} />
        </g>
      ))}

      {/* sensor chips */}
      {[
        [250, 360, "IMU"],
        [250, 450, "HI-G"],
        [760, 330, "GNSS"],
      ].map(([x, y, label]) => (
        <g key={label as string}>
          <rect x={x as number} y={y as number} width="64" height="64" rx="4" stroke={line} strokeWidth="2" />
          <circle cx={(x as number) + 10} cy={(y as number) + 10} r="3" stroke={faint} />
          <text x={(x as number) + 32} y={(y as number) + 38} textAnchor="middle" fontSize="12" fill={faint} fontFamily="var(--font-jetbrains)">
            {label}
          </text>
        </g>
      ))}

      {/* crystal, reset button, LEDs */}
      <rect x="360" y="470" width="44" height="22" rx="11" stroke={line} />
      <circle cx="140" cy="330" r="22" stroke={line} strokeWidth="2" />
      <rect x="114" y="304" width="52" height="52" rx="6" stroke={faint} />
      {["L", "TX", "RX", "ON"].map((l, i) => (
        <g key={l}>
          <rect x={360 + i * 0} y={140 + i * 28} width="22" height="12" rx="2" stroke={i === 3 ? hot : faint} />
          <text x="392" y={150 + i * 28} fontSize="11" fill={faint} fontFamily="var(--font-jetbrains)">{l}</text>
        </g>
      ))}

      {/* ICSP header */}
      <rect x="880" y="380" width="46" height="70" rx="3" stroke={line} />
      {range(3).map((r) =>
        range(2).map((c) => <circle key={`i${r}${c}`} cx={893 + c * 20} cy={393 + r * 22} r="5" stroke={faint} />),
      )}

      {/* traces */}
      <g stroke={faint} strokeWidth="1.5">
        <path d="M323 182 H420 V130 H470" />
        <path d="M323 204 H440 V300 H470" />
        <path d="M314 392 H400 V320 H470" />
        <path d="M314 482 H350" />
        <path d="M720 260 H760 V330" />
        <path d="M824 362 H860 V415 H880" />
        <path d="M555 426 V360" />
        <path d="M720 300 H745 V90" />
        <path d="M160 175 H203" />
        <path d="M160 205 H203" />
        <path d="M140 530 H300 V610 H400" />
      </g>
      {/* live traces: signal travelling from the sensors to the processor */}
      <g stroke={hot} strokeWidth="2" className="trace-flow">
        <path d="M282 450 V420 H380 V400 H470" />
        <path d="M282 424 V440 H330 V560 H445" />
        <path d="M792 394 V420 H830" />
      </g>

      <text x="60" y="400" fontSize="14" fill={faint} fontFamily="var(--font-jetbrains)" letterSpacing="3" transform="rotate(-90 60 400)">
        STAGE 1 · DETECT
      </text>
    </svg>
  );
}
