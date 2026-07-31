import { motion } from "framer-motion"

export function WorkspaceIllustration() {
  return (
    <motion.div
      className="relative"
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
    >
      <svg
        width="300"
        height="230"
        viewBox="0 0 340 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-auto w-60 sm:w-72"
      >
        <defs>
          <linearGradient id="pf-brand" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8B7DF9" />
            <stop offset="100%" stopColor="#5B4BE0" />
          </linearGradient>
          <radialGradient id="pf-halo" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#6D5DF6" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#6D5DF6" stopOpacity="0" />
          </radialGradient>
          <filter
            id="pf-soft"
            x="-40%"
            y="-40%"
            width="180%"
            height="180%"
          >
            <feDropShadow dx="0" dy="16" stdDeviation="16" floodColor="#241B57" floodOpacity="0.12" />
          </filter>
          <filter
            id="pf-tiny"
            x="-40%"
            y="-40%"
            width="180%"
            height="180%"
          >
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#241B57" floodOpacity="0.1" />
          </filter>
        </defs>

        <ellipse cx="170" cy="134" rx="122" ry="104" fill="url(#pf-halo)" />

        <g transform="rotate(-7 150 130)">
          <rect x="88" y="58" width="112" height="140" rx="16" fill="#ECEAFD" stroke="#DEDBF8" strokeWidth="1.5" />
        </g>
        <g transform="rotate(6 230 130)">
          <rect x="180" y="52" width="112" height="140" rx="16" fill="#F2F1FB" stroke="#E7E7EE" strokeWidth="1.5" />
        </g>

        <g filter="url(#pf-soft)">
          <rect x="116" y="70" width="116" height="148" rx="16" fill="#FFFFFF" stroke="#E7E7EE" strokeWidth="1.5" />
        </g>

        <rect x="134" y="90" width="40" height="7" rx="3.5" fill="url(#pf-brand)" />
        <rect x="134" y="110" width="80" height="5" rx="2.5" fill="#ECECF4" />
        <rect x="134" y="124" width="64" height="5" rx="2.5" fill="#ECECF4" />
        <rect x="134" y="138" width="80" height="5" rx="2.5" fill="#ECECF4" />
        <rect x="134" y="152" width="56" height="5" rx="2.5" fill="#ECECF4" />

        <g filter="url(#pf-tiny)">
          <circle cx="211" cy="182" r="13" fill="url(#pf-brand)" />
        </g>
        <path
          d="M205.5 182l4 4 7.5-8"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        <g filter="url(#pf-tiny)">
          <rect x="58" y="150" width="70" height="30" rx="15" fill="#FFFFFF" stroke="#E7E7EE" strokeWidth="1.5" />
        </g>
        <circle cx="76" cy="165" r="4" fill="#8B7DF9" />
        <circle cx="90" cy="165" r="4" fill="#C9C4F8" />
        <circle cx="104" cy="165" r="4" fill="#E7E7EE" />

        <path
          d="M262 62c2 4.5 3.2 5.8 7.8 7.8c-4.6 2-5.8 3.3-7.8 7.8c-2-4.5-3.2-5.8-7.8-7.8c4.6-2 5.8-3.3 7.8-7.8z"
          fill="url(#pf-brand)"
          opacity="0.9"
        />
        <circle cx="86" cy="52" r="3.5" fill="#C9C4F8" />
      </svg>
    </motion.div>
  )
}
