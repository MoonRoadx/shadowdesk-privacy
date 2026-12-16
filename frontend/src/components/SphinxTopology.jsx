import React from 'react';

export default function SphinxTopology({ clearnetIp = '37.65.179.60', nymIp = '139.99.88.215' }) {
  const nodes = [
    { x: 62, w: 130, label: 'HOST CLIENT:', value: clearnetIp, stroke: '#64748b', fill: 'url(#cardSlate)', base: '#060a10', titleColor: '#94a3b8', mono: true, glow: '' },
    { x: 268, w: 122, label: 'ENTRY GATEWAY:', value: 'HOP 1', stroke: '#22d3ee', fill: 'url(#cardCyan)', base: '#05131a', titleColor: '#22d3ee', mono: false, glow: 'url(#glowCyan)' },
    { x: 478, w: 116, label: 'MIXNODE L1:', value: 'HOP 2', stroke: '#e879f9', fill: 'url(#cardMagenta)', base: '#12091c', titleColor: '#e879f9', mono: false, glow: 'url(#glowMagenta)' },
    { x: 664, w: 116, label: 'MIXNODE L2:', value: 'HOP 3', stroke: '#22d3ee', fill: 'url(#cardCyan)', base: '#05131a', titleColor: '#22d3ee', mono: false, glow: 'url(#glowCyan)' },
    { x: 850, w: 116, label: 'MIXNODE L3:', value: 'HOP 4', stroke: '#e879f9', fill: 'url(#cardMagenta)', base: '#12091c', titleColor: '#e879f9', mono: false, glow: 'url(#glowMagenta)' },
    { x: 1054, w: 122, label: 'EXIT REQUESTER:', value: nymIp, stroke: '#22d3ee', fill: 'url(#cardCyan)', base: '#05131a', titleColor: '#22d3ee', mono: true, glow: 'url(#glowCyan)' },
    { x: 1248, w: 150, label: 'NEAR INTENTS SOLVER', value: '& BNB CHAIN RPC', stroke: '#10b981', fill: 'url(#cardGreen)', base: '#031712', titleColor: '#34d399', mono: false, glow: 'url(#glowGreen)', smallVal: true },
  ];

  const upperArch = 'M 594 62 C 625 20, 650 20, 680 20 H 760 C 790 20, 815 20, 847 60';
  const lowerArch = 'M 594 84 C 625 126, 650 126, 680 126 H 760 C 790 126, 815 126, 847 86';

  return (
    <section className="bg-[#0b121b] border border-slate-800 rounded-xl p-3.5 relative overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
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
        <svg className="w-full min-w-[1200px] h-[150px] block font-sans" viewBox="0 0 1440 150">
          <defs>
            <pattern id="techGrid" width="22" height="22" patternUnits="userSpaceOnUse">
              <path d="M 22 0 L 0 0 0 22" fill="none" stroke="#101c2b" strokeWidth="1" />
            </pattern>

            {/* Dégradés 3D pour les boîtes (effet verre/métal biseauté) */}
            <linearGradient id="cardSlate" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0b121d" />
            </linearGradient>
            <linearGradient id="cardCyan" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#103647" />
              <stop offset="100%" stopColor="#071720" />
            </linearGradient>
            <linearGradient id="cardMagenta" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#35194a" />
              <stop offset="100%" stopColor="#150a21" />
            </linearGradient>
            <linearGradient id="cardGreen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0c3d2e" />
              <stop offset="100%" stopColor="#051c16" />
            </linearGradient>

            {/* Dégradés userSpaceOnUse pour lignes horizontales (corrige le bug invisible) */}
            <linearGradient id="beamCyanMagenta" gradientUnits="userSpaceOnUse" x1="390" y1="73" x2="475" y2="73">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#e879f9" />
            </linearGradient>
            <linearGradient id="beamMagentaCyan" gradientUnits="userSpaceOnUse" x1="966" y1="73" x2="1051" y2="73">
              <stop offset="0%" stopColor="#e879f9" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>

            {/* Pointes de flèches auto-alignées */}
            <marker id="arrowCyan" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
              <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="#22d3ee" />
            </marker>
            <marker id="arrowMagenta" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
              <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="#e879f9" />
            </marker>
            <marker id="arrowGreen" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
              <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="#10b981" />
            </marker>

            {/* Ombres portées 3D + halo néon */}
            <filter id="glowCyan" x="-20%" y="-20%" width="140%" height="150%">
              <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#000000" floodOpacity="0.65" />
              <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#22d3ee" floodOpacity="0.38" />
            </filter>
            <filter id="glowMagenta" x="-20%" y="-20%" width="140%" height="150%">
              <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#000000" floodOpacity="0.65" />
              <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#e879f9" floodOpacity="0.38" />
            </filter>
            <filter id="glowGreen" x="-20%" y="-20%" width="140%" height="150%">
              <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#000000" floodOpacity="0.65" />
              <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#10b981" floodOpacity="0.38" />
            </filter>
          </defs>

          {/* Grille technique */}
          <rect x="0" y="0" width="1440" height="150" fill="url(#techGrid)" />

          {/* Traces PCB latérales */}
          <g stroke="#1b2c40" strokeWidth="1.3" fill="none">
            <path d="M 8 28 H 38 L 52 42 V 100 L 38 114 H 10" />
            <circle cx="8" cy="28" r="2.6" fill="#2a425e" />
            <circle cx="10" cy="114" r="2.6" fill="#2a425e" />
            <path d="M 1432 28 H 1402 L 1388 42 V 100 L 1402 114 H 1430" />
            <circle cx="1432" cy="28" r="2.6" fill="#2a425e" />
            <circle cx="1430" cy="114" r="2.6" fill="#2a425e" />
          </g>

          {/* Barres d'égaliseur */}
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

          {/* RAILS AXIAUX 3D (Halo + Tube + Reflet) */}
          <g fill="none">
            {/* Rail 1 */}
            <line x1="192" y1="73" x2="262" y2="73" stroke="#22d3ee" strokeWidth="6" opacity="0.2" />
            <line x1="192" y1="73" x2="265" y2="73" stroke="#22d3ee" strokeWidth="2.4" markerEnd="url(#arrowCyan)" />
            <line x1="192" y1="72.4" x2="258" y2="72.4" stroke="#ffffff" strokeWidth="0.7" opacity="0.55" />

            {/* Rail 2 (Corrigé avec userSpaceOnUse) */}
            <line x1="390" y1="73" x2="472" y2="73" stroke="url(#beamCyanMagenta)" strokeWidth="6" opacity="0.22" />
            <line x1="390" y1="73" x2="475" y2="73" stroke="url(#beamCyanMagenta)" strokeWidth="2.4" markerEnd="url(#arrowMagenta)" />
            <line x1="390" y1="72.4" x2="468" y2="72.4" stroke="#ffffff" strokeWidth="0.7" opacity="0.5" />

            {/* Rail 3 (Corrigé avec userSpaceOnUse) */}
            <line x1="966" y1="73" x2="1048" y2="73" stroke="url(#beamMagentaCyan)" strokeWidth="6" opacity="0.22" />
            <line x1="966" y1="73" x2="1051" y2="73" stroke="url(#beamMagentaCyan)" strokeWidth="2.4" markerEnd="url(#arrowCyan)" />
            <line x1="966" y1="72.4" x2="1044" y2="72.4" stroke="#ffffff" strokeWidth="0.7" opacity="0.5" />

            {/* Rail 4 */}
            <line x1="1176" y1="73" x2="1242" y2="73" stroke="#10b981" strokeWidth="6" opacity="0.2" />
            <line x1="1176" y1="73" x2="1245" y2="73" stroke="#10b981" strokeWidth="2.4" markerEnd="url(#arrowGreen)" />
            <line x1="1176" y1="72.4" x2="1238" y2="72.4" stroke="#ffffff" strokeWidth="0.7" opacity="0.55" />
          </g>

          {/* PONT SPHINX 3D (Ombres + Tubes Néon + Reflets) */}
          <g fill="none">
            {/* Arche supérieure Magenta */}
            <path d={upperArch} stroke="#000000" strokeWidth="5" opacity="0.45" transform="translate(0, 4)" />
            <path d={upperArch} stroke="#e879f9" strokeWidth="6.5" opacity="0.22" />
            <path d={upperArch} stroke="#e879f9" strokeWidth="2.4" markerEnd="url(#arrowMagenta)" />
            <path d={upperArch} stroke="#ffffff" strokeWidth="0.8" opacity="0.55" />

            {/* Bretelles supérieures */}
            <path d="M 594 65 C 620 42, 642 42, 662 60" stroke="#f472b6" strokeWidth="1.8" markerEnd="url(#arrowMagenta)" />
            <path d="M 780 62 C 800 42, 822 42, 847 63" stroke="#f472b6" strokeWidth="1.8" markerEnd="url(#arrowMagenta)" />

            {/* Axe central Cyan */}
            <line x1="594" y1="73" x2="658" y2="73" stroke="#22d3ee" strokeWidth="6" opacity="0.2" />
            <line x1="594" y1="73" x2="661" y2="73" stroke="#22d3ee" strokeWidth="2.4" markerEnd="url(#arrowCyan)" />
            <line x1="780" y1="73" x2="844" y2="73" stroke="#22d3ee" strokeWidth="6" opacity="0.2" />
            <line x1="780" y1="73" x2="847" y2="73" stroke="#22d3ee" strokeWidth="2.4" markerEnd="url(#arrowCyan)" />

            {/* Arche inférieure Cyan */}
            <path d={lowerArch} stroke="#000000" strokeWidth="5" opacity="0.45" transform="translate(0, 4)" />
            <path d={lowerArch} stroke="#22d3ee" strokeWidth="6.5" opacity="0.22" />
            <path d={lowerArch} stroke="#22d3ee" strokeWidth="2.4" markerEnd="url(#arrowCyan)" />
            <path d={lowerArch} stroke="#ffffff" strokeWidth="0.8" opacity="0.55" />

            {/* Bretelles inférieures */}
            <path d="M 594 81 C 620 104, 642 104, 662 86" stroke="#38bdf8" strokeWidth="1.8" markerEnd="url(#arrowCyan)" />
            <path d="M 780 84 C 800 104, 822 104, 847 83" stroke="#38bdf8" strokeWidth="1.8" markerEnd="url(#arrowCyan)" />
          </g>

          {/* Paquets Sphinx animés */}
          <circle r="3.6" fill="#ffffff" stroke="#22d3ee" strokeWidth="1.8">
            <animate attributeName="cx" values="194;260" dur="1.4s" repeatCount="indefinite" />
            <animate attributeName="cy" values="73;73" dur="1.4s" repeatCount="indefinite" />
          </circle>
          <circle r="3.6" fill="#ffffff" stroke="#e879f9" strokeWidth="1.8">
            <animate attributeName="cx" values="392;470" dur="1.5s" repeatCount="indefinite" />
            <animate attributeName="cy" values="73;73" dur="1.5s" repeatCount="indefinite" />
          </circle>
          <circle r="3.8" fill="#ffffff" stroke="#e879f9" strokeWidth="1.8">
            <animateMotion dur="2s" repeatCount="indefinite" path={upperArch} />
          </circle>
          <circle r="3.8" fill="#ffffff" stroke="#22d3ee" strokeWidth="1.8">
            <animateMotion dur="2s" repeatCount="indefinite" path={lowerArch} />
          </circle>
          <circle r="3.6" fill="#ffffff" stroke="#22d3ee" strokeWidth="1.8">
            <animate attributeName="cx" values="968;1045" dur="1.5s" repeatCount="indefinite" />
            <animate attributeName="cy" values="73;73" dur="1.5s" repeatCount="indefinite" />
          </circle>
          <circle r="3.6" fill="#ffffff" stroke="#10b981" strokeWidth="1.8">
            <animate attributeName="cx" values="1178;1240" dur="1.4s" repeatCount="indefinite" />
            <animate attributeName="cy" values="73;73" dur="1.4s" repeatCount="indefinite" />
          </circle>

          {/* Pastilles de latence 3D */}
          <rect x="407" y="23" width="54" height="20" rx="4" fill="#000000" opacity="0.45" />
          <rect x="407" y="21" width="54" height="20" rx="4" fill="#042f2e" stroke="#10b981" strokeWidth="1.2" />
          <text x="434" y="35" textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="700">214ms</text>

          <rect x="983" y="23" width="54" height="20" rx="4" fill="#000000" opacity="0.45" />
          <rect x="983" y="21" width="54" height="20" rx="4" fill="#3b0712" stroke="#f43f5e" strokeWidth="1.2" />
          <text x="1010" y="35" textAnchor="middle" fill="#fda4af" fontSize="11" fontWeight="700">482ms</text>

          {/* 7 CARTES NŒUDS 3D BISEAUTÉES */}
          {nodes.map((n, idx) => (
            <g key={idx} filter={n.glow || undefined}>
              {/* Socle extrudé 3D */}
              <rect x={n.x} y="53" width={n.w} height="48" rx="7" fill={n.base} stroke={n.stroke} strokeWidth="1" opacity="0.7" />
              {/* Face principale vitrée */}
              <rect x={n.x} y="48" width={n.w} height="48" rx="7" fill={n.fill} stroke={n.stroke} strokeWidth="1.8" />
              {/* Arête supérieure lumineuse (Bevel 3D) */}
              <line x1={n.x + 8} y1="49.5" x2={n.x + n.w - 8} y2="49.5" stroke="#ffffff" strokeWidth="1" opacity="0.28" />
              <text x={n.x + n.w / 2} y="66" textAnchor="middle" fill={n.titleColor} fontSize="10" fontWeight="700">
                {n.label}
              </text>
              <text
                x={n.x + n.w / 2}
                y={n.smallVal ? '83' : '84'}
                textAnchor="middle"
                fill="#ffffff"
                fontSize={n.smallVal ? '11.5' : n.mono ? '12.5' : '13'}
                fontWeight="800"
                fontFamily={n.mono ? 'monospace' : 'inherit'}
              >
                {n.value}
              </text>
            </g>
          ))}

          {/* Sous-libellés */}
          <text x="434" y="120" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontWeight="700">SPHINX PACKET</text>
          <text x="434" y="132" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontWeight="700">MIXING ACTIVE</text>

          <text x="1010" y="120" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontWeight="700">SPHINX PACKET</text>
          <text x="1010" y="132" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontWeight="700">MIXING ACTIVE</text>
        </svg>
      </div>
    </section>
  );
}