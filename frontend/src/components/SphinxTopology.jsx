import React from 'react';

export default function SphinxTopology({ clearnetIp = '37.65.179.60', nymIp = '139.99.88.215' }) {
  return (
    <section className="bg-[#0b121b] border border-slate-800 rounded-xl p-3.5 relative overflow-hidden">
      <div className="flex justify-between items-center mb-1.5">
        <h2 className="text-xs font-bold tracking-wider text-white flex items-center gap-2">
          <span className="text-cyan-400 text-sm">⑂</span>
          5-HOP SPHINX MIXNET ROUTING TOPOLOGY <span className="text-sky-400">[REMOTE DNS ENFORCED]</span>
        </h2>
        <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/90 border border-emerald-500/50 px-2.5 py-0.5 rounded flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          CONNECTED
        </span>
      </div>

      <div className="w-full overflow-x-auto">
        <svg className="w-full min-w-[1200px] h-[146px] block font-sans" viewBox="0 0 1440 146">
          <defs>
            <pattern id="techGrid" width="22" height="22" patternUnits="userSpaceOnUse">
              <path d="M 22 0 L 0 0 0 22" fill="none" stroke="#101c2b" strokeWidth="1" />
            </pattern>
            <linearGradient id="beamCyanMagenta" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#e879f9" />
            </linearGradient>
            <linearGradient id="beamMagentaCyan" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#e879f9" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>

            {/* Pointes de flèches auto-alignées sur l'axe exact de chaque trait/courbe */}
            <marker id="arrowCyan" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
              <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="#22d3ee" />
            </marker>
            <marker id="arrowMagenta" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
              <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="#e879f9" />
            </marker>
            <marker id="arrowGreen" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
              <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="#10b981" />
            </marker>

            <filter id="glowCyan" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="3.2" floodColor="#22d3ee" floodOpacity="0.4" />
            </filter>
            <filter id="glowMagenta" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="3.2" floodColor="#e879f9" floodOpacity="0.4" />
            </filter>
            <filter id="glowGreen" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="3.2" floodColor="#10b981" floodOpacity="0.4" />
            </filter>
          </defs>

          {/* Grille technique de fond */}
          <rect x="0" y="0" width="1440" height="146" fill="url(#techGrid)" />

          {/* Traces PCB latérales */}
          <g stroke="#1b2c40" strokeWidth="1.3" fill="none">
            <path d="M 8 28 H 38 L 52 42 V 100 L 38 114 H 10" />
            <circle cx="8" cy="28" r="2.6" fill="#2a425e" />
            <circle cx="10" cy="114" r="2.6" fill="#2a425e" />
            <path d="M 1432 28 H 1402 L 1388 42 V 100 L 1402 114 H 1430" />
            <circle cx="1432" cy="28" r="2.6" fill="#2a425e" />
            <circle cx="1430" cy="114" r="2.6" fill="#2a425e" />
          </g>

          {/* Barres d'égaliseur (au-dessus et en dessous des rails 1 et 4) */}
          <g>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <React.Fragment key={i}>
                <rect x={204 + i * 9} y="47" width="4" height="8" rx="1" fill={i < 3 ? '#475569' : '#22d3ee'} />
                <rect x={204 + i * 9} y="91" width="4" height="8" rx="1" fill={i < 2 ? '#475569' : '#e879f9'} />
                <rect x={1182 + i * 9} y="47" width="4" height="8" rx="1" fill={i < 3 ? '#e879f9' : '#22d3ee'} />
                <rect x={1182 + i * 9} y="91" width="4" height="8" rx="1" fill={i < 4 ? '#10b981' : '#475569'} />
              </React.Fragment>
            ))}
          </g>

          {/* RAILS AXIAUX UNIQUES (Axe central Y = 73) */}
          <line x1="192" y1="73" x2="265" y2="73" stroke="#22d3ee" strokeWidth="2.4" markerEnd="url(#arrowCyan)" />
          <line x1="390" y1="73" x2="475" y2="73" stroke="url(#beamCyanMagenta)" strokeWidth="2.4" markerEnd="url(#arrowMagenta)" />

          {/* PONT SPHINX SYMÉTRIQUE (HOP 2 <-> HOP 3 <-> HOP 4) */}
          <g fill="none">
            {/* Arche supérieure principale (Magenta) enjambant HOP 3 */}
            <path
              d="M 594 62 C 625 20, 650 20, 680 20 H 760 C 790 20, 815 20, 847 60"
              stroke="#e879f9"
              strokeWidth="2.4"
              markerEnd="url(#arrowMagenta)"
            />
            {/* Bretelles supérieures vers/depuis HOP 3 */}
            <path d="M 594 65 C 620 42, 642 42, 662 60" stroke="#f472b6" strokeWidth="1.7" markerEnd="url(#arrowMagenta)" />
            <path d="M 780 62 C 800 42, 822 42, 847 63" stroke="#f472b6" strokeWidth="1.7" markerEnd="url(#arrowMagenta)" />

            {/* Faisceau axial central (Cyan) */}
            <line x1="594" y1="73" x2="661" y2="73" stroke="#22d3ee" strokeWidth="2.4" markerEnd="url(#arrowCyan)" />
            <line x1="780" y1="73" x2="847" y2="73" stroke="#22d3ee" strokeWidth="2.4" markerEnd="url(#arrowCyan)" />

            {/* Arche inférieure miroir (Cyan) passant sous HOP 3 */}
            <path
              d="M 594 84 C 625 126, 650 126, 680 126 H 760 C 790 126, 815 126, 847 86"
              stroke="#22d3ee"
              strokeWidth="2.4"
              markerEnd="url(#arrowCyan)"
            />
            {/* Bretelles inférieures vers/depuis HOP 3 */}
            <path d="M 594 81 C 620 104, 642 104, 662 86" stroke="#38bdf8" strokeWidth="1.7" markerEnd="url(#arrowCyan)" />
            <path d="M 780 84 C 800 104, 822 104, 847 83" stroke="#38bdf8" strokeWidth="1.7" markerEnd="url(#arrowCyan)" />
          </g>

          <line x1="966" y1="73" x2="1051" y2="73" stroke="url(#beamMagentaCyan)" strokeWidth="2.4" markerEnd="url(#arrowCyan)" />
          <line x1="1176" y1="73" x2="1245" y2="73" stroke="#10b981" strokeWidth="2.4" markerEnd="url(#arrowGreen)" />

          {/* Paquets Sphinx animés suivant exactement les rails et arches */}
          <circle r="3.4" fill="#22d3ee">
            <animate attributeName="cx" values="194;260" dur="1.4s" repeatCount="indefinite" />
            <animate attributeName="cy" values="73;73" dur="1.4s" repeatCount="indefinite" />
          </circle>
          <circle r="3.4" fill="#e879f9">
            <animate attributeName="cx" values="392;470" dur="1.5s" repeatCount="indefinite" />
            <animate attributeName="cy" values="73;73" dur="1.5s" repeatCount="indefinite" />
          </circle>
          <circle r="3.5" fill="#e879f9">
            <animateMotion dur="2s" repeatCount="indefinite" path="M 594 62 C 625 20, 650 20, 680 20 H 760 C 790 20, 815 20, 845 60" />
          </circle>
          <circle r="3.5" fill="#22d3ee">
            <animateMotion dur="2s" repeatCount="indefinite" path="M 594 84 C 625 126, 650 126, 680 126 H 760 C 790 126, 815 126, 845 86" />
          </circle>
          <circle r="3.4" fill="#10b981">
            <animate attributeName="cx" values="1178;1240" dur="1.4s" repeatCount="indefinite" />
            <animate attributeName="cy" values="73;73" dur="1.4s" repeatCount="indefinite" />
          </circle>

          {/* Pastilles de latence mesurée */}
          <rect x="407" y="22" width="54" height="20" rx="4" fill="#042f2e" stroke="#10b981" strokeWidth="1.2" />
          <text x="434" y="36" textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="700">214ms</text>

          <rect x="983" y="22" width="54" height="20" rx="4" fill="#3b0712" stroke="#f43f5e" strokeWidth="1.2" />
          <text x="1010" y="36" textAnchor="middle" fill="#fda4af" fontSize="11" fontWeight="700">482ms</text>

          {/* 7 NŒUDS CENTRÉS SUR Y = 73 (top = 49, height = 48) */}
          <rect x="62" y="49" width="130" height="48" rx="7" fill="#0e1724" stroke="#64748b" strokeWidth="1.5" />
          <text x="127" y="67" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="700">HOST CLIENT:</text>
          <text x="127" y="85" textAnchor="middle" fill="#ffffff" fontSize="12.5" fontWeight="700" fontFamily="monospace">{clearnetIp}</text>

          <rect x="268" y="49" width="122" height="48" rx="7" fill="#091e28" stroke="#22d3ee" strokeWidth="1.8" filter="url(#glowCyan)" />
          <text x="329" y="67" textAnchor="middle" fill="#22d3ee" fontSize="10" fontWeight="700">ENTRY GATEWAY:</text>
          <text x="329" y="85" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="800">HOP 1</text>

          <rect x="478" y="49" width="116" height="48" rx="7" fill="#1d112b" stroke="#e879f9" strokeWidth="1.8" filter="url(#glowMagenta)" />
          <text x="536" y="67" textAnchor="middle" fill="#e879f9" fontSize="10" fontWeight="700">MIXNODE L1:</text>
          <text x="536" y="85" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="800">HOP 2</text>

          <rect x="664" y="49" width="116" height="48" rx="7" fill="#091e28" stroke="#22d3ee" strokeWidth="1.8" filter="url(#glowCyan)" />
          <text x="722" y="67" textAnchor="middle" fill="#22d3ee" fontSize="10" fontWeight="700">MIXNODE L2:</text>
          <text x="722" y="85" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="800">HOP 3</text>

          <rect x="850" y="49" width="116" height="48" rx="7" fill="#1d112b" stroke="#e879f9" strokeWidth="1.8" filter="url(#glowMagenta)" />
          <text x="908" y="67" textAnchor="middle" fill="#e879f9" fontSize="10" fontWeight="700">MIXNODE L3:</text>
          <text x="908" y="85" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="800">HOP 4</text>

          <rect x="1054" y="49" width="122" height="48" rx="7" fill="#091e28" stroke="#22d3ee" strokeWidth="1.8" filter="url(#glowCyan)" />
          <text x="1115" y="67" textAnchor="middle" fill="#22d3ee" fontSize="10" fontWeight="700">EXIT REQUESTER:</text>
          <text x="1115" y="85" textAnchor="middle" fill="#ffffff" fontSize="12.5" fontWeight="700" fontFamily="monospace">{nymIp}</text>

          <rect x="1248" y="49" width="150" height="48" rx="7" fill="#06261e" stroke="#10b981" strokeWidth="1.8" filter="url(#glowGreen)" />
          <text x="1323" y="67" textAnchor="middle" fill="#34d399" fontSize="10" fontWeight="700">NEAR INTENTS SOLVER</text>
          <text x="1323" y="84" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="800">&amp; BNB CHAIN RPC</text>

          {/* Sous-libellés */}
          <text x="434" y="118" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontWeight="700">SPHINX PACKET</text>
          <text x="434" y="130" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontWeight="700">MIXING ACTIVE</text>

          <text x="1010" y="118" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontWeight="700">SPHINX PACKET</text>
          <text x="1010" y="130" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontWeight="700">MIXING ACTIVE</text>
        </svg>
      </div>
    </section>
  );
}