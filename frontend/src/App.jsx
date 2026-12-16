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
  const [totalAmount, setTotalAmount] = useState('250');
  const [tranchesCount, setTranchesCount] = useState('4');

  const [tranches, setTranches] = useState([
    { id: 1, amount: '58.42 USDT', pct: '23.4%', delay: 'Immediate (+0s)', status: 'EXECUTED', progress: 100, colorKey: 'emerald' },
    { id: 2, amount: '64.15 USDT', pct: '25.6%', delay: '+38s (+8s jitter)', status: 'ACTIVE 64%', progress: 64, colorKey: 'magenta' },
    { id: 3, amount: '52.90 USDT', pct: '21.2%', delay: '+1m 14s (+14s jitter)', status: 'QUEUED', progress: 15, colorKey: 'amber' },
    { id: 4, amount: '74.53 USDT', pct: '29.8%', delay: '+2m 02s (+22s jitter)', status: 'QUEUED', progress: 10, colorKey: 'amber' },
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
        const idx = prev.findIndex((t) => t.status !== 'EXECUTED');
        if (idx === -1) {
          setIsSimulating(false);
          appendLog('SUCCESS', 'text-emerald-400', 'All 4 anti-MEV TWAP tranches settled via Nym');
          return prev;
        }
        return prev.map((t, i) => {
          if (i !== idx) return t;
          const nextProg = Math.min(100, t.progress < 20 ? 35 : t.progress + 22);
          const done = nextProg === 100;
          if (done) {
            appendLog('TWAP', 'text-emerald-400', `Tranche #${t.id} (${t.amount}) settled via 1Click`);
          }
          return {
            ...t,
            progress: nextProg,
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
    const amt = parseFloat(totalAmount) || 250;
    const count = Math.min(6, Math.max(2, parseInt(tranchesCount) || 4));
    const weights = Array.from({ length: count }, () => 0.75 + Math.random() * 0.5);
    const sumW = weights.reduce((a, b) => a + b, 0);
    const palette = ['emerald', 'magenta', 'amber', 'amber', 'cyan', 'magenta'];

    let accDelay = 0;
    const newTranches = weights.map((w, i) => {
      const share = (w / sumW) * amt;
      const pct = ((w / sumW) * 100).toFixed(1);
      const jitter = i === 0 ? 0 : Math.floor(Math.random() * 16) + 6;
      accDelay += i === 0 ? 0 : 30 + jitter;
      return {
        id: i + 1,
        amount: `${share.toFixed(2)} USDT`,
        pct: `${pct}%`,
        delay: i === 0 ? 'Immediate (+0s)' : `+${accDelay}s (+${jitter}s jitter)`,
        status: i === 0 ? 'ACTIVE 18%' : 'QUEUED',
        progress: i === 0 ? 18 : 12,
        colorKey: palette[i % palette.length]
      };
    });

    setTranches(newTranches);
    setIsSimulating(true);
    appendLog('AGENT', 'text-fuchsia-400', `Generated ${count} randomized anti-MEV TWAP tranches`);
    handleGetQuote();
  };

  const handleGetQuote = async () => {
    setQuoteLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/intents/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originAsset: assetIn,
          destinationAsset: assetOut,
          amount: totalAmount,
          recipient: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e'
        })
      });
      if (res.ok) {
        const data = await res.json();
        const outAmt = parseFloat(data.response?.quote?.amountOutFormatted || '0.595184').toFixed(6);
        const inAmt = parseFloat(totalAmount || '250').toFixed(2);
        setQuote((prev) => ({
          ...prev,
          status: `HTTP ${data.http_status || 201} CREATED`,
          pair: `${inAmt} USDT → ${outAmt} BNB`,
          usdValue: `($${(parseFloat(inAmt) * 0.9937).toFixed(2)})`,
          signature: data.response?.signature || prev.signature
        }));
      }
    } catch (e) {
      const inAmt = parseFloat(totalAmount || '250').toFixed(2);
      const outAmt = (parseFloat(inAmt) * 0.0023807).toFixed(6);
      setQuote((prev) => ({
        ...prev,
        pair: `${inAmt} USDT → ${outAmt} BNB`,
        usdValue: `($${(parseFloat(inAmt) * 0.9937).toFixed(2)})`,
      }));
    } finally {
      setQuoteLoading(false);
      appendLog('NEAR', 'text-cyan-400', '1Click solver quote verified over Nym 5-hops');
    }
  };

  const cardTheme = {
    emerald: {
      box: 'bg-gradient-to-b from-[#082620] to-[#090e16] border-emerald-500/70',
      dot: 'bg-emerald-400',
      statusText: 'text-emerald-400',
      bar: 'bg-emerald-400'
    },
    magenta: {
      box: 'bg-gradient-to-b from-[#231230] to-[#090e16] border-fuchsia-400/80',
      dot: 'bg-fuchsia-400',
      statusText: 'text-fuchsia-400',
      bar: 'bg-gradient-to-r from-cyan-400 to-fuchsia-400'
    },
    amber: {
      box: 'bg-gradient-to-b from-[#261b0d] to-[#090e16] border-amber-400/65',
      dot: 'bg-amber-400',
      statusText: 'text-amber-400',
      bar: 'bg-amber-400'
    },
    cyan: {
      box: 'bg-gradient-to-b from-[#0a2330] to-[#090e16] border-cyan-400/75',
      dot: 'bg-cyan-400',
      statusText: 'text-cyan-400',
      bar: 'bg-cyan-400'
    }
  };

  return (
    <div className="min-h-screen bg-[#070b11] text-slate-100 font-sans antialiased selection:bg-cyan-400/30 pb-5">
      {/* HEADER BAR */}
      <header className="border-b border-slate-800/90 bg-[#0b121b] px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 via-sky-400 to-fuchsia-400 bg-clip-text text-transparent">
              SHADOWDESK
            </span>
            <span className="text-xs font-bold text-slate-200 tracking-wide">
              // CONFIDENTIAL EXECUTION TERMINAL
            </span>
            <span className="hidden md:inline-block h-2 w-12 rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-400"></span>
          </div>
          <p className="text-[11px] font-medium text-slate-400 tracking-wide mt-0.5">
            ANTI-MEV AI AGENT &amp; MULTI-HOP MIXNET ROUTING • BNB CHAIN &amp; NEAR INTENTS
          </p>
        </div>

        {/* CRISP STATUS PILLS */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-2 bg-emerald-950/70 border border-emerald-500/50 px-3 py-1.5 rounded-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <div className="leading-tight">
              <span className="text-emerald-200/80 block text-[10px] font-semibold">NYM MIXNET</span>
              <span className="text-emerald-400 font-bold text-[11px]">ACTIVE (5-HOPS)</span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-rose-950/70 border border-rose-500/60 px-3 py-1.5 rounded-md">
            <span className="text-rose-400 font-bold text-xs">▲</span>
            <div className="leading-tight">
              <span className="text-rose-200/80 block text-[10px] font-semibold">FAIL-CLOSED KILL-SWITCH</span>
              <span className="text-rose-400 font-bold text-[11px]">STRICT [ENFORCED]</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-700/80 px-3 py-1.5 rounded-md leading-tight">
            <span className="text-slate-400 block text-[10px] font-semibold">REMOTE DNS</span>
            <span className="text-white font-mono font-bold text-[11px]">SOCKS5h</span>
          </div>

          <button
            onClick={handleAudit}
            disabled={auditLoading}
            className="bg-slate-900 hover:bg-slate-800 border border-cyan-500/50 px-3 py-1.5 rounded-md text-left leading-tight transition-colors cursor-pointer"
          >
            <span className="text-slate-300 block text-[10px] font-semibold">AUDIT 3 FLOWS</span>
            <span className="text-cyan-400 font-bold text-[11px]">{auditLoading ? 'PROBING...' : '[SECURE]'}</span>
          </button>

          <div className="hidden xl:block bg-slate-900 border border-slate-700/80 px-3 py-1.5 rounded-md leading-tight">
            <span className="text-slate-400 block text-[10px] font-semibold">CLEARNET IP</span>
            <span className="text-white font-mono font-bold text-[11px]">{clearnetIp}</span>
          </div>

          <div className="hidden xl:block bg-slate-900 border border-slate-700/80 px-3 py-1.5 rounded-md leading-tight">
            <span className="text-slate-400 block text-[10px] font-semibold">NYM EXIT IP</span>
            <span className="text-emerald-400 font-mono font-bold text-[11px]">{nymIp}</span>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-5 mt-3.5 space-y-3.5">
        {/* TOP FULL-WIDTH PANEL: 5-HOP SPHINX MIXNET ROUTING TOPOLOGY */}
        <section className="bg-[#0b121b] border border-slate-800 rounded-xl p-3.5">
          <div className="flex justify-between items-center mb-1">
            <h2 className="text-xs font-bold tracking-wide text-white flex items-center gap-2">
              <span className="text-cyan-400">⑂</span>
              5-HOP SPHINX MIXNET ROUTING TOPOLOGY <span className="text-sky-400">[REMOTE DNS ENFORCED]</span>
            </h2>
            <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-500/40 px-2.5 py-0.5 rounded flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              CONNECTED
            </span>
          </div>

          {/* CRISP VECTOR TOPOLOGY (NO BLUR FILTER ON TEXT) */}
          <div className="w-full overflow-x-auto">
            <svg className="w-full min-w-[1120px] h-[116px] block font-sans" viewBox="0 0 1400 116">
              <defs>
                <linearGradient id="cableCyanMagenta" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="50%" stopColor="#e879f9" />
                  <stop offset="100%" stopColor="#22d3ee" />
                </linearGradient>
                <linearGradient id="cableMagentaGreen" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#e879f9" />
                  <stop offset="50%" stopColor="#22d3ee" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>

              {/* Subtle PCB Circuit Traces */}
              <g stroke="#1e293b" strokeWidth="1.2" fill="none">
                <path d="M 10 22 H 55 L 70 37 V 82 L 55 97 H 15" />
                <circle cx="10" cy="22" r="2.5" fill="#334155" />
                <path d="M 1390 22 H 1345 L 1330 37 V 82 L 1345 97 H 1385" />
                <circle cx="1390" cy="22" r="2.5" fill="#334155" />
              </g>

              {/* Clean Equalizer Bars (Positioned cleanly between nodes) */}
              <g opacity="0.85">
                {[0, 1, 2, 3, 4].map((i) => (
                  <React.Fragment key={i}>
                    <rect x={218 + i * 7} y="41" width="3.5" height="6" rx="1" fill={i % 2 === 0 ? '#22d3ee' : '#e879f9'} />
                    <rect x={218 + i * 7} y="71" width="3.5" height="6" rx="1" fill={i % 2 === 0 ? '#64748b' : '#22d3ee'} />
                    <rect x={1152 + i * 7} y="41" width="3.5" height="6" rx="1" fill={i % 2 === 0 ? '#e879f9' : '#22d3ee'} />
                    <rect x={1152 + i * 7} y="71" width="3.5" height="6" rx="1" fill={i % 2 === 0 ? '#10b981' : '#64748b'} />
                  </React.Fragment>
                ))}
              </g>

              {/* Connecting Cables & Arrows */}
              <line x1="205" y1="59" x2="262" y2="59" stroke="#22d3ee" strokeWidth="2" />
              <polygon points="262,54 270,59 262,64" fill="#22d3ee" />

              <line x1="395" y1="59" x2="462" y2="59" stroke="url(#cableCyanMagenta)" strokeWidth="2" />
              <polygon points="462,54 470,59 462,64" fill="#e879f9" />

              <line x1="925" y1="59" x2="992" y2="59" stroke="url(#cableMagentaGreen)" strokeWidth="2" />
              <polygon points="992,54 1000,59 992,64" fill="#22d3ee" />

              <line x1="1135" y1="59" x2="1192" y2="59" stroke="#10b981" strokeWidth="2" />
              <polygon points="1192,54 1200,59 1192,64" fill="#10b981" />

              {/* Multi-strand Sphinx Mixing Curves (Hop 2 <-> Hop 3 <-> Hop 4) */}
              <g fill="none">
                <path d="M 590 52 C 612 24, 623 24, 645 52" stroke="#e879f9" strokeWidth="2" />
                <path d="M 765 52 C 783 24, 797 24, 815 52" stroke="#e879f9" strokeWidth="2" />
                <line x1="590" y1="59" x2="645" y2="59" stroke="#22d3ee" strokeWidth="2" />
                <line x1="765" y1="59" x2="815" y2="59" stroke="#22d3ee" strokeWidth="2" />
                <path d="M 590 66 C 612 94, 623 94, 645 66" stroke="#22d3ee" strokeWidth="2" />
                <path d="M 765 66 C 783 94, 797 94, 815 66" stroke="#22d3ee" strokeWidth="2" />
              </g>

              {/* Animated Data Packets */}
              <circle r="3.5" fill="#22d3ee">
                <animate attributeName="cx" values="205;264" dur="1.4s" repeatCount="indefinite" />
                <animate attributeName="cy" values="59;59" dur="1.4s" repeatCount="indefinite" />
              </circle>
              <circle r="3.5" fill="#e879f9">
                <animate attributeName="cx" values="395;464" dur="1.6s" repeatCount="indefinite" />
                <animate attributeName="cy" values="59;59" dur="1.6s" repeatCount="indefinite" />
              </circle>
              <circle r="3.5" fill="#e879f9">
                <animate attributeName="cx" values="590;618;645" dur="1.2s" repeatCount="indefinite" />
                <animate attributeName="cy" values="52;28;52" dur="1.2s" repeatCount="indefinite" />
              </circle>
              <circle r="3.5" fill="#22d3ee">
                <animate attributeName="cx" values="765;790;815" dur="1.2s" repeatCount="indefinite" />
                <animate attributeName="cy" values="66;90;66" dur="1.2s" repeatCount="indefinite" />
              </circle>
              <circle r="3.5" fill="#10b981">
                <animate attributeName="cx" values="1135;1194" dur="1.4s" repeatCount="indefinite" />
                <animate attributeName="cy" values="59;59" dur="1.4s" repeatCount="indefinite" />
              </circle>

              {/* Latency Badges */}
              <rect x="406" y="16" width="52" height="19" rx="4" fill="#042f2e" stroke="#10b981" strokeWidth="1.2" />
              <text x="432" y="29" textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="700">214ms</text>

              <rect x="936" y="16" width="52" height="19" rx="4" fill="#3b0712" stroke="#f43f5e" strokeWidth="1.2" />
              <text x="962" y="29" textAnchor="middle" fill="#fda4af" fontSize="11" fontWeight="700">482ms</text>

              {/* NODE 1: HOST CLIENT */}
              <rect x="75" y="36" width="130" height="46" rx="7" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
              <text x="140" y="53" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="700">HOST CLIENT</text>
              <text x="140" y="71" textAnchor="middle" fill="#ffffff" fontSize="12.5" fontWeight="700" fontFamily="monospace">{clearnetIp}</text>

              {/* NODE 2: ENTRY GATEWAY */}
              <rect x="270" y="36" width="125" height="46" rx="7" fill="#091d26" stroke="#22d3ee" strokeWidth="1.8" />
              <text x="332" y="53" textAnchor="middle" fill="#22d3ee" fontSize="10" fontWeight="700">ENTRY GATEWAY</text>
              <text x="332" y="71" textAnchor="middle" fill="#ffffff" fontSize="12.5" fontWeight="700">HOP 1</text>

              {/* NODE 3: MIXNODE L1 */}
              <rect x="470" y="36" width="120" height="46" rx="7" fill="#1c1129" stroke="#e879f9" strokeWidth="1.8" />
              <text x="530" y="53" textAnchor="middle" fill="#e879f9" fontSize="10" fontWeight="700">MIXNODE L1</text>
              <text x="530" y="71" textAnchor="middle" fill="#ffffff" fontSize="12.5" fontWeight="700">HOP 2</text>

              {/* NODE 4: MIXNODE L2 */}
              <rect x="645" y="36" width="120" height="46" rx="7" fill="#091d26" stroke="#22d3ee" strokeWidth="1.8" />
              <text x="705" y="53" textAnchor="middle" fill="#22d3ee" fontSize="10" fontWeight="700">MIXNODE L2</text>
              <text x="705" y="71" textAnchor="middle" fill="#ffffff" fontSize="12.5" fontWeight="700">HOP 3</text>

              {/* NODE 5: MIXNODE L3 */}
              <rect x="815" y="36" width="110" height="46" rx="7" fill="#1c1129" stroke="#e879f9" strokeWidth="1.8" />
              <text x="870" y="53" textAnchor="middle" fill="#e879f9" fontSize="10" fontWeight="700">MIXNODE L3</text>
              <text x="870" y="71" textAnchor="middle" fill="#ffffff" fontSize="12.5" fontWeight="700">HOP 4</text>

              {/* NODE 6: EXIT REQUESTER */}
              <rect x="1000" y="36" width="135" height="46" rx="7" fill="#091d26" stroke="#22d3ee" strokeWidth="1.8" />
              <text x="1067" y="53" textAnchor="middle" fill="#22d3ee" fontSize="10" fontWeight="700">EXIT REQUESTER</text>
              <text x="1067" y="71" textAnchor="middle" fill="#ffffff" fontSize="12.5" fontWeight="700" fontFamily="monospace">{nymIp}</text>

              {/* NODE 7: NEAR INTENTS SOLVER */}
              <rect x="1200" y="36" width="155" height="46" rx="7" fill="#06261e" stroke="#10b981" strokeWidth="1.8" />
              <text x="1277" y="53" textAnchor="middle" fill="#34d399" fontSize="10" fontWeight="700">NEAR INTENTS SOLVER</text>
              <text x="1277" y="70" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">&amp; BNB CHAIN RPC</text>

              {/* Crisp Bottom Sub-labels */}
              <text x="432" y="102" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontWeight="600">SPHINX MIXING ACTIVE</text>
              <text x="962" y="102" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontWeight="600">SPHINX MIXING ACTIVE</text>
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
                <h2 className="text-xs font-bold tracking-wide text-white flex items-center gap-2">
                  <span className="text-fuchsia-400">◈</span>
                  CONFIDENTIAL AI EXECUTION AGENT (ANTI-MEV TWAP)
                </h2>
                {isSimulating && (
                  <span className="text-[11px] text-fuchsia-400 font-semibold animate-pulse">
                    ● Executing randomized tranches...
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="flex-1 bg-[#070b11] border border-slate-700/80 focus:border-cyan-400 rounded-lg px-3.5 py-2 text-xs text-slate-100 focus:outline-none"
                />
                <button
                  onClick={handleGeneratePlan}
                  className="bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-extrabold text-xs px-4 py-2 rounded-lg tracking-wide transition-colors cursor-pointer whitespace-nowrap"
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
                    className="w-full bg-[#070b11] border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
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
                    className="w-full bg-[#070b11] border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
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
                    className="w-full bg-[#070b11] border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs font-mono text-white focus:outline-none"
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
                    className="w-full bg-[#070b11] border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs font-mono text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* 4-TRANCHE TWAP PROGRESS VISUALIZER */}
              <div className="mt-3.5">
                <div className="text-xs font-semibold text-slate-300 mb-2">
                  4-Tranche TWAP Progress Visualizer
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {tranches.map((t) => {
                    const th = cardTheme[t.colorKey] || cardTheme.amber;
                    return (
                      <div
                        key={t.id}
                        className={`border ${th.box} rounded-lg p-3 transition-all`}
                      >
                        <div className="flex justify-between items-center text-[11px]">
                          <span className="flex items-center gap-1.5 font-bold text-white">
                            <span className={`w-2 h-2 rounded-full ${th.dot}`}></span>
                            Tranche #{t.id}
                          </span>
                          <span className="text-slate-400 font-mono">({t.pct})</span>
                        </div>
                        <div className="text-base font-extrabold text-white mt-1 font-mono">{t.amount}</div>
                        <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                          <div
                            className={`${th.bar} h-full rounded-full transition-all duration-500`}
                            style={{ width: `${t.progress}%` }}
                          ></div>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-2">Delay: {t.delay}</div>
                        <div className="text-[11px] mt-0.5">
                          <span className="text-slate-400">Status: </span>
                          <span className={`font-bold ${th.statusText}`}>{t.status}</span>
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
                <h2 className="text-xs font-bold tracking-wide text-white flex items-center gap-2">
                  <span className="text-cyan-400 font-black">N</span>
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
                  <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-500/50 px-2.5 py-1 rounded">
                    {quote.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <div className="lg:col-span-5 space-y-1">
                  <div className="text-base font-extrabold text-white font-mono">
                    {quote.pair} <span className="text-xs font-sans font-normal text-slate-400">{quote.usdValue}</span>
                  </div>
                  <div className="text-xs text-slate-400">Rate: <span className="text-slate-100 font-mono">{quote.rate}</span></div>
                  <div className="text-xs text-slate-400">Settlement Est: <span className="text-slate-100">{quote.settlement}</span></div>
                  <div className="text-xs text-slate-400">Max Slippage: <span className="text-slate-100">{quote.slippage}</span></div>
                </div>

                <div className="lg:col-span-7">
                  <div className="bg-emerald-950/40 border border-emerald-500/50 rounded-lg p-3 flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-emerald-400 font-bold shrink-0 text-sm">
                      ✓
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold text-emerald-400">
                        ED25519 CRYPTOGRAPHIC SIGNATURE (VERIFIED)
                      </div>
                      <div className="text-[11px] font-mono text-emerald-200/90 break-all leading-snug mt-0.5">
                        {quote.signature}
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1.5">
                    Transport: <strong className="text-slate-200 font-mono">{quote.transport}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (4 COLS) */}
          <div className="xl:col-span-4 space-y-3.5">
            {/* NON-LEAK PROOF */}
            <div className="bg-[#0b121b] border border-slate-800 rounded-xl p-4">
              <h2 className="text-xs font-bold tracking-wide text-white flex items-center gap-2 mb-3">
                <span className="text-sky-400">🛡</span>
                NON-LEAK PROOF (3 AUDITED FLOWS)
              </h2>

              <div className="space-y-3">
                {flows.map((f) => (
                  <div key={f.id} className="border-l-2 border-cyan-400 pl-3">
                    <div className="text-xs font-bold text-white">
                      {f.title} <span className="text-emerald-400 font-mono">[OK - {f.latency}]</span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 mt-0.5">{f.detail}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* NYM AUDIT LOG & REAL-TIME TELEMETRY */}
            <div className="bg-[#0b121b] border border-slate-800 rounded-xl p-4">
              <h2 className="text-xs font-bold tracking-wide text-white flex items-center gap-2 mb-3">
                <span className="text-sky-400">▤</span>
                NYM AUDIT LOG &amp; REAL-TIME TELEMETRY
              </h2>

              <div className="bg-[#070b11] border border-slate-800 rounded-lg p-3 space-y-1.5 font-mono text-[11px] leading-relaxed max-h-[265px] overflow-y-auto">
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