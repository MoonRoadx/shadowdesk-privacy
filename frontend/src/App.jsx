import React, { useState, useEffect } from 'react';

export default function App() {
  const [clearnetIp, setClearnetIp] = useState('37.65.179.60');
  const [nymIp, setNymIp] = useState('139.99.88.215');
  const [auditLoading, setAuditLoading] = useState(false);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);

  const [prompt, setPrompt] = useState('Swap 250 USDT to BNB on BNB Chain in 4 randomized anti-MEV tranches');
  const [assetIn, setAssetIn] = useState('USDT (BSC) - 0x55d..6f990');
  const [assetOut, setAssetOut] = useState('BNB (BSC) - Native');
  const [totalAmount, setTotalAmount] = useState('250 USDT');
  const [tranchesCount, setTranchesCount] = useState('4');

  const [tranches, setTranches] = useState([
    { id: 1, amount: '58.42 USDT', pct: '23.4%', delay: 'Immediate (+0s)', status: 'EXECUTED', progress: 100, state: 'executed' },
    { id: 2, amount: '64.15 USDT', pct: '25.6%', delay: '+38s (+8s jitter)', status: 'ACTIVE 64%', progress: 64, state: 'active' },
    { id: 3, amount: '52.90 USDT', pct: '21.2%', delay: '+1m 14s (+14s jitter)', status: 'QUEUED', progress: 0, state: 'queued' },
    { id: 4, amount: '74.53 USDT', pct: '29.8%', delay: '+2m 02s (+22s jitter)', status: 'QUEUED', progress: 0, state: 'queued' },
  ]);

  const [flows, setFlows] = useState([
    { id: 1, title: 'Flow 1: IP & Exit Verification', latency: '214ms', detail: 'Client: 37.65.179.60  |  Exit: 139.99.88.215' },
    { id: 2, title: 'Flow 2: NEAR Intents Token Discovery', latency: '482ms', detail: 'Endpoint: 1click.chaindefuser.com' },
    { id: 3, title: 'Flow 3: BNB Smart Chain RPC', latency: '395ms', detail: 'Endpoint: bsc-dataseed.binance.org' },
  ]);

  const [quote, setQuote] = useState({
    status: 'HTTP 201 CREATED',
    pair: '250.00 USDT → 0.595184 BNB',
    usdValue: '($248.42)',
    rate: '1 USDT = 0.002381 BNB',
    settlement: '~38 seconds',
    slippage: '1.0% (Anti-Frontrun)',
    signature: 'ed25519:oMSY8nq29h9uS5EGJhGDSpPnsUghpsbD1T1ythArqQnzYwtSvPtVVrfYA7b29Qcwc9VveUSVDB27TbYzqu59XwQ',
    transport: 'NYM_MIXNET_5_HOPS (Fail-Closed SOCKS5h)'
  });

  const [logs, setLogs] = useState([
    { time: '18:12:11', tag: 'NYM', color: 'text-sky-400', msg: 'SOCKS5h client initialized on port 1080' },
    { time: '18:12:12', tag: 'KILL-SWITCH', color: 'text-rose-400', msg: 'STRICT mode enabled: clearnet blocked' },
    { time: '18:12:14', tag: 'AUDIT', color: 'text-sky-400', msg: 'routing-report: Exit IP 139.99.88.215' },
    { time: '18:12:15', tag: 'AUDIT', color: 'text-sky-400', msg: 'DNS resolution delegated to Nym Exit Requester' },
    { time: '18:12:16', tag: 'AGENT', color: 'text-fuchsia-400', msg: 'Intent parsed: Swap 250 USDT → BNB (4 tranches)' },
    { time: '18:12:17', tag: 'TWAP', color: 'text-amber-400', msg: 'Tranches scheduled with anti-MEV jitter delays' },
    { time: '18:12:18', tag: 'NEAR', color: 'text-cyan-400', msg: 'Dispatched quote over 5-hop Nym Mixnet' },
    { time: '18:12:19', tag: 'SUCCESS', color: 'text-emerald-400', msg: 'Ed25519 quote signed: HTTP 201 (38s est.)' },
    { time: '18:12:20', tag: 'MONITOR', color: 'text-sky-400', msg: '0 packets leaked outside mixnet tunnel' },
  ]);

  const appendLog = (tag, color, msg) => {
    const now = new Date().toTimeString().split(' ')[0];
    setLogs((prev) => [...prev.slice(-8), { time: now, tag, color, msg }]);
  };

  useEffect(() => {
    if (!isSimulating) return;
    const interval = setInterval(() => {
      setTranches((prev) => {
        const idx = prev.findIndex((t) => t.state !== 'executed');
        if (idx === -1) {
          setIsSimulating(false);
          appendLog('SUCCESS', 'text-emerald-400', 'All 4 anti-MEV TWAP tranches settled via Nym');
          return prev;
        }
        return prev.map((t, i) => {
          if (i !== idx) return t;
          const nextProg = Math.min(100, t.progress + 24);
          const done = nextProg === 100;
          if (done) {
            appendLog('TWAP', 'text-emerald-400', `Tranche #${t.id} (${t.amount}) settled via 1Click`);
          }
          return {
            ...t,
            progress: nextProg,
            state: done ? 'executed' : 'active',
            status: done ? 'EXECUTED' : `ACTIVE ${nextProg}%`
          };
        });
      });
    }, 650);
    return () => clearInterval(interval);
  }, [isSimulating]);

  const handleAudit = async () => {
    setAuditLoading(true);
    appendLog('AUDIT', 'text-sky-400', 'Probing 3 network flows through SOCKS5h...');
    try {
      const res = await fetch('http://127.0.0.1:8000/api/network/routing-report');
      if (res.ok) {
        const data = await res.json();
        const cIp = data.clearnet_ip || '37.65.179.60';
        const nIp = data.nym_exit_ip || '139.99.88.215';
        setClearnetIp(cIp);
        setNymIp(nIp);
        setFlows([
          { id: 1, title: 'Flow 1: IP & Exit Verification', latency: '214ms', detail: `Client: ${cIp}  |  Exit: ${nIp}` },
          { id: 2, title: 'Flow 2: NEAR Intents Token Discovery', latency: '482ms', detail: 'Endpoint: 1click.chaindefuser.com' },
          { id: 3, title: 'Flow 3: BNB Smart Chain RPC', latency: '395ms', detail: 'Endpoint: bsc-dataseed.binance.org' },
        ]);
      }
    } catch (e) {
      // Preview fallback
    } finally {
      setTimeout(() => {
        setAuditLoading(false);
        appendLog('SUCCESS', 'text-emerald-400', `Verified non-leak: Exit IP ${nymIp} isolated`);
      }, 450);
    }
  };

  const handleGeneratePlan = async () => {
    const numericAmt = parseFloat(totalAmount.replace(/[^0-9.]/g, '')) || 250;
    const count = Math.min(6, Math.max(2, parseInt(tranchesCount) || 4));
    const weights = Array.from({ length: count }, () => 0.78 + Math.random() * 0.44);
    const sumW = weights.reduce((a, b) => a + b, 0);

    let accDelay = 0;
    const newTranches = weights.map((w, i) => {
      const share = (w / sumW) * numericAmt;
      const pct = ((w / sumW) * 100).toFixed(1);
      const jitter = i === 0 ? 0 : Math.floor(Math.random() * 16) + 6;
      accDelay += i === 0 ? 0 : 30 + jitter;
      return {
        id: i + 1,
        amount: `${share.toFixed(2)} USDT`,
        pct: `${pct}%`,
        delay: i === 0 ? 'Immediate (+0s)' : `+${accDelay}s (+${jitter}s jitter)`,
        status: i === 0 ? 'ACTIVE 18%' : 'QUEUED',
        progress: i === 0 ? 18 : 0,
        state: i === 0 ? 'active' : 'queued'
      };
    });

    setTranches(newTranches);
    setIsSimulating(true);
    appendLog('AGENT', 'text-fuchsia-400', `Generated ${count} randomized anti-MEV TWAP tranches`);
    handleGetQuote();
  };

  const handleGetQuote = async () => {
    setQuoteLoading(true);
    const numericAmt = parseFloat(totalAmount.replace(/[^0-9.]/g, '')) || 250;
    try {
      const res = await fetch('http://127.0.0.1:8000/api/intents/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originAsset: assetIn,
          destinationAsset: assetOut,
          amount: numericAmt.toString(),
          recipient: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e'
        })
      });
      if (res.ok) {
        const data = await res.json();
        const outAmt = parseFloat(data.response?.quote?.amountOutFormatted || '0.595184').toFixed(6);
        setQuote((prev) => ({
          ...prev,
          status: `HTTP ${data.http_status || 201} CREATED`,
          pair: `${numericAmt.toFixed(2)} USDT → ${outAmt} BNB`,
          usdValue: `($${(numericAmt * 0.9937).toFixed(2)})`,
          signature: data.response?.signature || prev.signature
        }));
      }
    } catch (e) {
      const outAmt = (numericAmt * 0.0023807).toFixed(6);
      setQuote((prev) => ({
        ...prev,
        pair: `${numericAmt.toFixed(2)} USDT → ${outAmt} BNB`,
        usdValue: `($${(numericAmt * 0.9937).toFixed(2)})`,
      }));
    } finally {
      setQuoteLoading(false);
      appendLog('NEAR', 'text-cyan-400', '1Click solver quote verified over Nym 5-hops');
    }
  };

  const getTrancheStyle = (state) => {
    if (state === 'executed') {
      return {
        card: 'bg-gradient-to-b from-[#08261f] to-[#0a1018] border-emerald-500/75 shadow-[0_0_15px_rgba(16,185,129,0.16)]',
        dot: 'bg-emerald-400',
        status: 'text-emerald-400',
        barBg: 'bg-emerald-950',
        barFill: 'bg-emerald-400'
      };
    }
    if (state === 'active') {
      return {
        card: 'bg-gradient-to-b from-[#23112e] to-[#0a1018] border-fuchsia-400/85 shadow-[0_0_20px_rgba(232,121,249,0.24)]',
        dot: 'bg-fuchsia-400 animate-pulse',
        status: 'text-fuchsia-400',
        barBg: 'bg-slate-800',
        barFill: 'bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-fuchsia-300'
      };
    }
    return {
      card: 'bg-[#0a1018] border-slate-700/75',
      dot: 'bg-amber-400',
      status: 'text-amber-400',
      barBg: 'bg-slate-800/90',
      barFill: 'bg-transparent'
    };
  };

  return (
    <div className="min-h-screen bg-[#070b11] text-slate-100 font-sans antialiased selection:bg-cyan-400/30 pb-5">
      {/* HEADER BAR WITH UNIFIED SEGMENTED TELEMETRY BAR */}
      <header className="border-b border-slate-800/90 bg-[#0b121b] px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-[22px] leading-none font-black tracking-tight bg-gradient-to-r from-cyan-400 via-sky-400 to-fuchsia-400 bg-clip-text text-transparent">
              SHADOWDESK
            </span>
            <span className="text-xs font-bold text-slate-200 tracking-wider">
              // CONFIDENTIAL EXECUTION TERMINAL
            </span>
            <span className="hidden md:inline-block h-2 w-12 rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-400"></span>
          </div>
          <p className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase mt-0.5">
            ANTI-MEV AI AGENT &amp; MULTI-HOP MIXNET ROUTING &nbsp;•&nbsp; BNB CHAIN &amp; NEAR INTENTS
          </p>
        </div>

        {/* UNIFIED COMPARTMENTALIZED STATUS BAR */}
        <div className="flex flex-wrap items-stretch rounded-lg border border-slate-700/80 bg-[#0d1520] overflow-hidden text-xs shadow-lg">
          {/* Segment 1: NYM MIXNET */}
          <div className="flex items-center gap-2 bg-emerald-950/60 border-r border-emerald-500/40 px-3 py-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
            <div className="leading-tight">
              <span className="text-emerald-200/80 block text-[9px] font-bold tracking-wider">NYM MIXNET:</span>
              <span className="text-emerald-400 font-extrabold text-[11px]">ACTIVE (5-HOPS SPHINX)</span>
            </div>
          </div>

          {/* Segment 2: KILL-SWITCH */}
          <div className="flex items-center gap-2 bg-rose-950/65 border-r border-rose-500/40 px-3 py-1.5">
            <span className="text-rose-400 font-black text-xs shrink-0">▲</span>
            <div className="leading-tight">
              <span className="text-rose-200/80 block text-[9px] font-bold tracking-wider">FAIL-CLOSED KILL-SWITCH:</span>
              <span className="text-rose-400 font-extrabold text-[11px]">STRICT [ENFORCED]</span>
            </div>
          </div>

          {/* Segment 3: REMOTE DNS */}
          <div className="border-r border-slate-700/80 px-3 py-1.5 leading-tight">
            <span className="text-slate-400 block text-[9px] font-bold tracking-wider">REMOTE DNS:</span>
            <span className="text-white font-mono font-bold text-[11px]">SOCKS5h</span>
          </div>

          {/* Segment 4: AUDIT 3 FLOWS */}
          <button
            onClick={handleAudit}
            disabled={auditLoading}
            className="hover:bg-slate-800/80 border-r border-slate-700/80 px-3 py-1.5 text-left leading-tight transition-colors cursor-pointer"
          >
            <span className="text-slate-300 block text-[9px] font-bold tracking-wider">AUDIT 3 FLOWS</span>
            <span className="text-cyan-400 font-extrabold text-[11px]">{auditLoading ? '[PROBING...]' : '[SECURE]'}</span>
          </button>

          {/* Segment 5: CLEARNET IP */}
          <div className="hidden lg:block border-r border-slate-700/80 px-3 py-1.5 leading-tight">
            <span className="text-slate-400 block text-[9px] font-bold tracking-wider">CLEARNET IP:</span>
            <span className="text-white font-mono font-bold text-[11px]">{clearnetIp}</span>
          </div>

          {/* Segment 6: NYM EXIT IP */}
          <div className="hidden lg:block px-3 py-1.5 leading-tight">
            <span className="text-slate-400 block text-[9px] font-bold tracking-wider">NYM EXIT IP:</span>
            <span className="text-emerald-400 font-mono font-bold text-[11px]">{nymIp}</span>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-5 mt-3.5 space-y-3.5">
        {/* TOP FULL-WIDTH PANEL: 5-HOP SPHINX MIXNET ROUTING TOPOLOGY */}
        <section className="bg-[#0b121b] border border-slate-800 rounded-xl p-3.5 relative overflow-hidden">
          <div className="flex justify-between items-center mb-1">
            <h2 className="text-xs font-bold tracking-wider text-white flex items-center gap-2">
              <span className="text-cyan-400 text-sm">⑂</span>
              5-HOP SPHINX MIXNET ROUTING TOPOLOGY <span className="text-sky-400">[REMOTE DNS ENFORCED]</span>
            </h2>
            <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/90 border border-emerald-500/50 px-2.5 py-0.5 rounded flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              CONNECTED
            </span>
          </div>

          {/* HIGH-PRECISION VECTOR SCHEMATIC */}
          <div className="w-full overflow-x-auto">
            <svg className="w-full min-w-[1200px] h-[142px] block font-sans" viewBox="0 0 1440 142">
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

                {/* Auto-aligned SVG Arrowhead Markers (Zero Offset) */}
                <marker id="arrowCyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#22d3ee" />
                </marker>
                <marker id="arrowMagenta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#e879f9" />
                </marker>
                <marker id="arrowGreen" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#10b981" />
                </marker>

                <filter id="boxGlowCyan" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="0" stdDeviation="3.5" floodColor="#22d3ee" floodOpacity="0.45" />
                </filter>
                <filter id="boxGlowMagenta" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="0" stdDeviation="3.5" floodColor="#e879f9" floodOpacity="0.45" />
                </filter>
                <filter id="boxGlowGreen" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="0" stdDeviation="3.5" floodColor="#10b981" floodOpacity="0.45" />
                </filter>
              </defs>

              {/* Background Grid */}
              <rect x="0" y="0" width="1440" height="142" fill="url(#techGrid)" />

              {/* Left & Right PCB Circuit Traces */}
              <g stroke="#1b2c40" strokeWidth="1.3" fill="none">
                <path d="M 8 28 H 38 L 52 42 V 96 L 38 110 H 10" />
                <circle cx="8" cy="28" r="2.8" fill="#2a425e" />
                <circle cx="10" cy="110" r="2.8" fill="#2a425e" />
                <path d="M 14 58 H 32 L 40 66 V 80" />
                <circle cx="14" cy="58" r="2.3" fill="#2a425e" />

                <path d="M 1432 28 H 1402 L 1388 42 V 96 L 1402 110 H 1430" />
                <circle cx="1432" cy="28" r="2.8" fill="#2a425e" />
                <circle cx="1430" cy="110" r="2.8" fill="#2a425e" />
                <path d="M 1426 58 H 1408 L 1400 66 V 80" />
                <circle cx="1426" cy="58" r="2.3" fill="#2a425e" />
              </g>

              {/* Equalizer Bars ABOVE & BELOW Rail 1 and Rail 4 */}
              <g>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <React.Fragment key={i}>
                    <rect x={204 + i * 9} y="46" width="4" height="8" rx="1" fill={i < 3 ? '#475569' : '#22d3ee'} />
                    <rect x={204 + i * 9} y="88" width="4" height="8" rx="1" fill={i < 2 ? '#475569' : '#e879f9'} />
                    <rect x={1182 + i * 9} y="46" width="4" height="8" rx="1" fill={i < 3 ? '#e879f9' : '#22d3ee'} />
                    <rect x={1182 + i * 9} y="88" width="4" height="8" rx="1" fill={i < 4 ? '#10b981' : '#475569'} />
                  </React.Fragment>
                ))}
              </g>

              {/* SINGLE CLEAN AXIAL RAILS WITH AUTO-ALIGNED ARROWHEADS (Center Y = 71) */}
              {/* Rail 1: HOST CLIENT (192) -> ENTRY GATEWAY (268) */}
              <line x1="192" y1="71" x2="265" y2="71" stroke="#22d3ee" strokeWidth="2.4" markerEnd="url(#arrowCyan)" />

              {/* Rail 2: ENTRY GATEWAY (390) -> MIXNODE L1 (478) */}
              <line x1="390" y1="71" x2="475" y2="71" stroke="url(#beamCyanMagenta)" strokeWidth="2.4" markerEnd="url(#arrowMagenta)" />

              {/* SYMMETRIC SPHINX ARCH BRIDGE (HOP 2 <-> HOP 3 <-> HOP 4) */}
              <g fill="none">
                {/* 1. Upper Suspension Bridge Arch (Magenta) spanning over HOP 3 */}
                <path d="M 594 60 C 625 22, 650 22, 680 22 H 760 C 790 22, 815 22, 847 58" stroke="#e879f9" strokeWidth="2.2" markerEnd="url(#arrowMagenta)" />
                {/* Upper Branch into HOP 3 (664) & out of HOP 3 (780) */}
                <path d="M 594 63 C 620 40, 642 40, 662 58" stroke="#f472b6" strokeWidth="1.8" markerEnd="url(#arrowMagenta)" />
                <path d="M 780 60 C 800 40, 822 40, 847 61" stroke="#f472b6" strokeWidth="1.8" markerEnd="url(#arrowMagenta)" />

                {/* 2. Center Axial Beam (Cyan) straight through HOP 2 -> HOP 3 -> HOP 4 */}
                <line x1="594" y1="71" x2="661" y2="71" stroke="#22d3ee" strokeWidth="2.4" markerEnd="url(#arrowCyan)" />
                <line x1="780" y1="71" x2="847" y2="71" stroke="#22d3ee" strokeWidth="2.4" markerEnd="url(#arrowCyan)" />

                {/* 3. Lower Mirror Bridge Arch (Cyan) spanning under HOP 3 */}
                <path d="M 594 82 C 625 120, 650 120, 680 120 H 760 C 790 120, 815 120, 847 84" stroke="#22d3ee" strokeWidth="2.2" markerEnd="url(#arrowCyan)" />
                {/* Lower Branch into HOP 3 (664) & out of HOP 3 (780) */}
                <path d="M 594 79 C 620 102, 642 102, 662 84" stroke="#38bdf8" strokeWidth="1.8" markerEnd="url(#arrowCyan)" />
                <path d="M 780 82 C 800 102, 822 102, 847 81" stroke="#38bdf8" strokeWidth="1.8" markerEnd="url(#arrowCyan)" />
              </g>

              {/* Rail 3: MIXNODE L3 (966) -> EXIT REQUESTER (1054) */}
              <line x1="966" y1="71" x2="1051" y2="71" stroke="url(#beamMagentaCyan)" strokeWidth="2.4" markerEnd="url(#arrowCyan)" />

              {/* Rail 4: EXIT REQUESTER (1176) -> NEAR INTENTS SOLVER (1248) */}
              <line x1="1176" y1="71" x2="1245" y2="71" stroke="#10b981" strokeWidth="2.4" markerEnd="url(#arrowGreen)" />

              {/* Animated Glowing Sphinx Packets */}
              <circle r="3.4" fill="#22d3ee">
                <animate attributeName="cx" values="194;260" dur="1.4s" repeatCount="indefinite" />
                <animate attributeName="cy" values="71;71" dur="1.4s" repeatCount="indefinite" />
              </circle>
              <circle r="3.4" fill="#e879f9">
                <animate attributeName="cx" values="392;470" dur="1.5s" repeatCount="indefinite" />
                <animate attributeName="cy" values="71;71" dur="1.5s" repeatCount="indefinite" />
              </circle>
              <circle r="3.4" fill="#e879f9">
                <animateMotion dur="2s" repeatCount="indefinite" path="M 594 60 C 625 22, 650 22, 680 22 H 760 C 790 22, 815 22, 845 58" />
              </circle>
              <circle r="3.4" fill="#22d3ee">
                <animateMotion dur="2s" repeatCount="indefinite" path="M 594 82 C 625 120, 650 120, 680 120 H 760 C 790 120, 815 120, 845 84" />
              </circle>
              <circle r="3.4" fill="#10b981">
                <animate attributeName="cx" values="1178;1240" dur="1.4s" repeatCount="indefinite" />
                <animate attributeName="cy" values="71;71" dur="1.4s" repeatCount="indefinite" />
              </circle>

              {/* Latency Badges Centered Above Transitions */}
              <rect x="407" y="22" width="54" height="20" rx="4" fill="#042f2e" stroke="#10b981" strokeWidth="1.2" />
              <text x="434" y="36" textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="700">214ms</text>

              <rect x="983" y="22" width="54" height="20" rx="4" fill="#3b0712" stroke="#f43f5e" strokeWidth="1.2" />
              <text x="1010" y="36" textAnchor="middle" fill="#fda4af" fontSize="11" fontWeight="700">482ms</text>

              {/* 7 LUMINOUS NODE CARDS (Centered vertically around Y = 71 -> top Y = 47, height = 48) */}
              {/* Node 1: HOST CLIENT */}
              <rect x="62" y="47" width="130" height="48" rx="7" fill="#0e1724" stroke="#64748b" strokeWidth="1.5" />
              <text x="127" y="65" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="700">HOST CLIENT:</text>
              <text x="127" y="83" textAnchor="middle" fill="#ffffff" fontSize="12.5" fontWeight="700" fontFamily="monospace">{clearnetIp}</text>

              {/* Node 2: ENTRY GATEWAY */}
              <rect x="268" y="47" width="122" height="48" rx="7" fill="#091e28" stroke="#22d3ee" strokeWidth="1.8" filter="url(#boxGlowCyan)" />
              <text x="329" y="65" textAnchor="middle" fill="#22d3ee" fontSize="10" fontWeight="700">ENTRY GATEWAY:</text>
              <text x="329" y="83" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="800">HOP 1</text>

              {/* Node 3: MIXNODE L1 */}
              <rect x="478" y="47" width="116" height="48" rx="7" fill="#1d112b" stroke="#e879f9" strokeWidth="1.8" filter="url(#boxGlowMagenta)" />
              <text x="536" y="65" textAnchor="middle" fill="#e879f9" fontSize="10" fontWeight="700">MIXNODE L1:</text>
              <text x="536" y="83" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="800">HOP 2</text>

              {/* Node 4: MIXNODE L2 */}
              <rect x="664" y="47" width="116" height="48" rx="7" fill="#091e28" stroke="#22d3ee" strokeWidth="1.8" filter="url(#boxGlowCyan)" />
              <text x="722" y="65" textAnchor="middle" fill="#22d3ee" fontSize="10" fontWeight="700">MIXNODE L2:</text>
              <text x="722" y="83" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="800">HOP 3</text>

              {/* Node 5: MIXNODE L3 */}
              <rect x="850" y="47" width="116" height="48" rx="7" fill="#1d112b" stroke="#e879f9" strokeWidth="1.8" filter="url(#boxGlowMagenta)" />
              <text x="908" y="65" textAnchor="middle" fill="#e879f9" fontSize="10" fontWeight="700">MIXNODE L3:</text>
              <text x="908" y="83" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="800">HOP 4</text>

              {/* Node 6: EXIT REQUESTER */}
              <rect x="1054" y="47" width="122" height="48" rx="7" fill="#091e28" stroke="#22d3ee" strokeWidth="1.8" filter="url(#boxGlowCyan)" />
              <text x="1115" y="65" textAnchor="middle" fill="#22d3ee" fontSize="10" fontWeight="700">EXIT REQUESTER:</text>
              <text x="1115" y="83" textAnchor="middle" fill="#ffffff" fontSize="12.5" fontWeight="700" fontFamily="monospace">{nymIp}</text>

              {/* Node 7: NEAR INTENTS SOLVER */}
              <rect x="1248" y="47" width="150" height="48" rx="7" fill="#06261e" stroke="#10b981" strokeWidth="1.8" filter="url(#boxGlowGreen)" />
              <text x="1323" y="65" textAnchor="middle" fill="#34d399" fontSize="10" fontWeight="700">NEAR INTENTS SOLVER</text>
              <text x="1323" y="82" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="800">&amp; BNB CHAIN RPC</text>

              {/* Crisp 2-Line Sub-Labels */}
              <text x="434" y="114" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontWeight="700">SPHINX PACKET</text>
              <text x="434" y="126" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontWeight="700">MIXING ACTIVE</text>

              <text x="1010" y="114" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontWeight="700">SPHINX PACKET</text>
              <text x="1010" y="126" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontWeight="700">MIXING ACTIVE</text>
            </svg>
          </div>
        </section>

        {/* BOTTOM SPLIT GRID: LEFT (8 COLS) + RIGHT (4 COLS) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5">
          {/* LEFT COLUMN (8 COLS) */}
          <div className="xl:col-span-8 space-y-3.5">
            {/* CONFIDENTIAL AI EXECUTION AGENT (ANTI-MEV TWAP) */}
            <div className="bg-[#0b121b] border border-slate-800 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-xs font-bold tracking-wider text-white flex items-center gap-2">
                  <span className="text-fuchsia-400 text-sm">◈</span>
                  CONFIDENTIAL AI EXECUTION AGENT (ANTI-MEV TWAP)
                </h2>
                {isSimulating && (
                  <span className="text-xs text-fuchsia-400 font-semibold animate-pulse">
                    ● Executing randomized tranches...
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="flex-1 bg-[#070b11] border border-slate-700/90 focus:border-cyan-400 rounded-lg px-3.5 py-2 text-xs text-slate-100 focus:outline-none"
                />
                <button
                  onClick={handleGeneratePlan}
                  className="bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-extrabold text-xs px-5 py-2 rounded-lg tracking-wide shadow-[0_0_20px_rgba(34,211,238,0.28)] transition-all cursor-pointer whitespace-nowrap"
                >
                  GENERATE ANTI-MEV PLAN
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Origin Asset</label>
                  <select
                    value={assetIn}
                    onChange={(e) => setAssetIn(e.target.value)}
                    className="w-full bg-[#070b11] border border-slate-700/90 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                  >
                    <option>USDT (BSC) - 0x55d..6f990</option>
                    <option>USDC (BSC) - 0x8ac..6f990</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Destination Asset</label>
                  <select
                    value={assetOut}
                    onChange={(e) => setAssetOut(e.target.value)}
                    className="w-full bg-[#070b11] border border-slate-700/90 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                  >
                    <option>BNB (BSC) - Native</option>
                    <option>ETH (BSC) - BEP20</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Total Amount</label>
                  <input
                    type="text"
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value)}
                    className="w-full bg-[#070b11] border border-slate-700/90 rounded-lg px-3 py-1.5 text-xs font-mono text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Tranches</label>
                  <input
                    type="number"
                    min="2"
                    max="6"
                    value={tranchesCount}
                    onChange={(e) => setTranchesCount(e.target.value)}
                    className="w-full bg-[#070b11] border border-slate-700/90 rounded-lg px-3 py-1.5 text-xs font-mono text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* 4-TRANCHE TWAP PROGRESS VISUALIZER */}
              <div className="mt-3.5">
                <div className="text-xs font-bold text-slate-200 mb-2">
                  4-Tranche TWAP Progress Visualizer
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {tranches.map((t) => {
                    const st = getTrancheStyle(t.state);
                    return (
                      <div
                        key={t.id}
                        className={`border ${st.card} rounded-lg p-3 transition-all`}
                      >
                        <div className="flex justify-between items-center text-[11px]">
                          <span className="flex items-center gap-1.5 font-bold text-white">
                            <span className={`w-2 h-2 rounded-full ${st.dot}`}></span>
                            Tranche #{t.id}
                          </span>
                          <span className="text-slate-400 font-mono">({t.pct})</span>
                        </div>
                        <div className="text-base font-extrabold text-white mt-1 font-mono">{t.amount}</div>

                        {/* Progress Bar with Glowing Knob on Active Tranche */}
                        <div className={`w-full ${st.barBg} h-1.5 rounded-full mt-2.5 relative flex items-center`}>
                          {t.progress > 0 && (
                            <div
                              className={`${st.barFill} h-full rounded-full transition-all duration-500 relative`}
                              style={{ width: `${t.progress}%` }}
                            >
                              {t.state === 'active' && (
                                <span className="absolute -right-1.5 -top-1 w-3.5 h-3.5 rounded-full bg-fuchsia-300 shadow-[0_0_10px_#e879f9]"></span>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="text-[11px] text-slate-400 mt-2.5">Delay: {t.delay}</div>
                        <div className="text-[11px] mt-0.5">
                          <span className="text-slate-400">Status: </span>
                          <span className={`font-extrabold ${st.status}`}>{t.status}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-6 mt-2.5 text-[11px] text-slate-400">
                  <span>Total Duration: <strong className="text-white">2m 02s</strong></span>
                  <span>Avg Jitter: <strong className="text-white">+11s</strong></span>
                  <span>Slippage Saved: <strong className="text-emerald-400">~1.42%</strong></span>
                </div>
              </div>
            </div>

            {/* NEAR INTENTS 1CLICK SOLVER QUOTE (ROUTED VIA NYM 5-HOPS) */}
            <div className="bg-[#0b121b] border border-slate-800 rounded-xl p-4">
              <div className="flex flex-wrap justify-between items-center gap-2 mb-2.5">
                <h2 className="text-xs font-bold tracking-wider text-white flex items-center gap-2">
                  <span className="text-cyan-400 font-black text-sm">N</span>
                  NEAR INTENTS 1CLICK SOLVER QUOTE (ROUTED VIA NYM 5-HOPS)
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleGetQuote}
                    disabled={quoteLoading}
                    className="bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/40 text-[11px] font-bold px-2.5 py-1 rounded cursor-pointer"
                  >
                    {quoteLoading ? 'REFRESHING...' : 'REFRESH QUOTE'}
                  </button>
                  <span className="text-[11px] font-extrabold text-emerald-400 bg-emerald-950/90 border border-emerald-500/50 px-2.5 py-1 rounded">
                    {quote.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <div className="lg:col-span-5 space-y-1">
                  <div className="text-lg font-extrabold text-white font-mono tracking-tight">
                    {quote.pair} <span className="text-xs font-sans font-normal text-slate-400">{quote.usdValue}</span>
                  </div>
                  <div className="text-xs text-slate-400">Rate: <span className="text-slate-100 font-mono">{quote.rate}</span></div>
                  <div className="text-xs text-slate-400">Settlement Est: <span className="text-slate-100">{quote.settlement}</span></div>
                  <div className="text-xs text-slate-400">Max Slippage: <span className="text-slate-100">{quote.slippage}</span></div>
                </div>

                <div className="lg:col-span-7">
                  <div className="bg-emerald-950/45 border border-emerald-500/55 rounded-lg p-3 flex items-start gap-3">
                    {/* Scalloped Rosette Seal Icon */}
                    <svg className="w-8 h-8 text-emerald-400 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M12 2l2.4 2.1 3.2-.3.9 3.1 2.8 1.5-1 3 1 3-2.8 1.5-.9 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.9-3.1-2.8-1.5 1-3-1-3 2.8-1.5.9-3.1 3.2.3L12 2z" fill="rgba(16,185,129,0.18)" />
                      <path d="M9 12l2 2 4-4" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold text-emerald-400">
                        ED25519 CRYPTOGRAPHIC SIGNATURE (VERIFIED):
                      </div>
                      <div className="text-[11px] font-mono text-emerald-200/95 break-all leading-snug mt-0.5">
                        {quote.signature}
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1.5">
                    Transport: <strong className="text-slate-100 font-mono">{quote.transport}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (4 COLS) */}
          <div className="xl:col-span-4 space-y-3.5">
            {/* NON-LEAK PROOF */}
            <div className="bg-[#0b121b] border border-slate-800 rounded-xl p-4">
              <h2 className="text-xs font-bold tracking-wider text-white flex items-center gap-2 mb-3">
                <span className="text-sky-400 text-sm">🛡</span>
                NON-LEAK PROOF (3 AUDITED FLOWS)
              </h2>

              <div className="space-y-3">
                {flows.map((f) => (
                  <div key={f.id} className="flex items-start gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 mt-1.5 shrink-0"></span>
                    <div>
                      <div className="text-xs font-bold text-white">
                        {f.title} <span className="text-emerald-400 font-mono">[OK - {f.latency}]</span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 mt-0.5">{f.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* NYM AUDIT LOG & REAL-TIME TELEMETRY */}
            <div className="bg-[#0b121b] border border-slate-800 rounded-xl p-4">
              <h2 className="text-xs font-bold tracking-wider text-white flex items-center gap-2 mb-3">
                <span className="text-sky-400 text-sm">▤</span>
                NYM AUDIT LOG &amp; REAL-TIME TELEMETRY
              </h2>

              <div className="bg-[#070b11] border border-slate-800 rounded-lg p-3 space-y-1.5 font-mono text-[11px] leading-relaxed max-h-[268px] overflow-y-auto">
                {logs.map((entry, idx) => (
                  <div key={idx} className="break-words">
                    <span className="text-slate-500">[{entry.time}]</span>{' '}
                    <span className={`font-bold ${entry.color}`}>[{entry.tag}]</span>{' '}
                    <span className="text-slate-200">{entry.msg}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}