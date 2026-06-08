export default function EnvelopePage({ onOpen }) {
  return (
    <div className="envelope-page">
      <div className="envelope-wrapper" onClick={onOpen} title="Buka amplop!">
        <svg
          className="envelope-svg"
          width="320"
          height="240"
          viewBox="0 0 320 240"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Envelope body */}
          <defs>
            <linearGradient id="envBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ff8fa3" />
              <stop offset="50%" stopColor="#ff4d6d" />
              <stop offset="100%" stopColor="#c9184a" />
            </linearGradient>
            <linearGradient id="envFlap" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffb3c1" />
              <stop offset="100%" stopColor="#ff8fa3" />
            </linearGradient>
            <linearGradient id="envSeal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffd93d" />
              <stop offset="100%" stopColor="#ff9f43" />
            </linearGradient>
            <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%">
              <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="rgba(0,0,0,0.4)" />
            </filter>
          </defs>

          {/* Main envelope body */}
          <rect
            x="10" y="70" width="300" height="160"
            rx="12" ry="12"
            fill="url(#envBody)"
            filter="url(#shadow)"
          />

          {/* Inner lighter shade */}
          <rect x="10" y="70" width="300" height="160" rx="12" ry="12"
            fill="rgba(255,255,255,0.08)" />

          {/* Bottom fold lines (V shape from center) */}
          <line x1="10" y1="230" x2="160" y2="155" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
          <line x1="310" y1="230" x2="160" y2="155" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />

          {/* Top flap */}
          <path
            d="M22,70 L160,155 L298,70 Z"
            fill="url(#envFlap)"
            stroke="rgba(255,255,255,0.3)"
            strokeWidth="1"
          />

          {/* Left/right side triangles for 3d effect */}
          <path d="M10,82 L160,155 L10,230" fill="rgba(180,30,70,0.25)" />
          <path d="M310,82 L160,155 L310,230" fill="rgba(180,30,70,0.25)" />

          {/* Wax seal circle */}
          <circle cx="160" cy="165" r="28" fill="url(#envSeal)" filter="url(#shadow)" />
          <circle cx="160" cy="165" r="24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />

          {/* Heart in seal */}
          <path
            d="M160,157 C160,154 157,151 154,151 C151,151 148,154 148,157 C148,162 155,168 160,172 C165,168 172,162 172,157 C172,154 169,151 166,151 C163,151 160,154 160,157 Z"
            fill="rgba(180, 30, 60, 0.9)"
          />

          {/* Decorative stars/sparkles */}
          <text x="35" y="100" fontSize="18" fill="rgba(255,255,255,0.6)">✦</text>
          <text x="268" y="100" fontSize="18" fill="rgba(255,255,255,0.6)">✦</text>
          <text x="28" y="210" fontSize="14" fill="rgba(255,255,255,0.4)">✧</text>
          <text x="278" y="210" fontSize="14" fill="rgba(255,255,255,0.4)">✧</text>

          {/* Subtle hearts on body */}
          <text x="80" y="210" fontSize="12" fill="rgba(255,255,255,0.2)">♥</text>
          <text x="220" y="210" fontSize="12" fill="rgba(255,255,255,0.2)">♥</text>

          {/* Top ribbon/bow decoration */}
          <path d="M140,67 C130,50 120,45 115,50 C110,55 120,65 140,67 Z"
            fill="#ffb3c1" stroke="rgba(255,255,255,0.4)" strokeWidth="0.5" />
          <path d="M180,67 C190,50 200,45 205,50 C210,55 200,65 180,67 Z"
            fill="#ffb3c1" stroke="rgba(255,255,255,0.4)" strokeWidth="0.5" />
          <circle cx="160" cy="67" r="7" fill="#ff4d6d" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
          <text x="157" y="72" fontSize="8" fill="white">♥</text>
        </svg>

        <p className="envelope-hint">💌 Klik untuk membuka... 💌</p>
      </div>
    </div>
  )
}
