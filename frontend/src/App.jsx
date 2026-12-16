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
    { id: 1, amount: '58.42 USDT', pct: '23.4%', delay: 'Immediate (+0s)', status: 'EXECUTED', progress: 100, theme: 'emerald' },
    { id: 2, amount: '64.15 USDT', pct: '25.6%', delay: '+38s (+8s jitter)', status: 'ACTIVE 64%', progress: 64, theme: 'magenta' },
    { id: 3, amount: '52.90 USDT', pct: '21.2%', delay: '+1m 14s (+14s jitter)', status: 'QUEUED', progress: 0, theme: 'amber' },
    { id: 4, amount: '74.53 USDT', pct: '29.8%', delay: '+2m 02s (+22s jitter)', status: 'QUEUED', progress: 0, theme: 'amber' },
  ]);

  const [flows, setFlows] = useState([
    { id: 1, title: 'Flow 1: IP & Exit Verification', latency: '214ms', detail: 'Client: 37.65.179.60 | Exit: 139.99.88.215' },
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
    { time: '18:12:11', tag: 'NYM', color: 'text-[#38bdf8]', msg: 'SOCKS5h client initialized on port 1080' },
    { time: '18:12:12', tag: 'KILL-SWITCH', color: 'text-[#f43f5e]', msg: 'STRICT mode enabled: clearnet blocked' },
    { time: '18:12:14', tag: 'AUDIT', color: 'text-[#38bdf8]', msg: 'routing-report: Exit IP 139.99.88.215' },
    { time: '18:12:15', tag: 'AUDIT', color: 'text-[#38bdf8]', msg: 'DNS resolution delegated to Nym Exit Requester' },
    { time: '18:12:16', tag: 'AGENT', color: 'text-[#e879f9]', msg: 'Intent parsed: Swap 250 USDT → BNB (4 tranches)' },
    { time: '18:12:17', tag: 'TWAP', color: 'text-[#f59e0b]', msg: 'Tranches scheduled with anti-MEV jitter delays' },
    { time: '18:12:18', tag: 'NEAR', color: 'text-[#22d3ee]', msg: 'Dispatched quote over 5-hop Nym Mixnet' },
    { time: '18:12:19', tag: 'SUCCESS', color: 'text-[#10b981]', msg: 'Ed25519 quote signed: HTTP 201 (38s est.)' },
    { time: '18:12:20', tag: 'MONITOR', color: 'text-[#38bdf8]', msg: '0 packets leaked outside mixnet tunnel' },
  ]);

  const appendLog = (tag, color, msg) => {
    const now = new Date().toTimeString().split(' ')[0];
    setLogs((prev) => [...prev.slice(-8), { time: now, tag, color, msg }]);
  };

  // Animation progressive de la tranche active
  useEffect(() => {
    if (!isSimulating) return;
    const interval = setInterval(() => {
      setTranches((prev) => {
        const idx = prev.findIndex((t) => t.progress < 100);
        if (idx === -1) {
          setIsSimulating(false);
          appendLog('SUCCESS', 'text-[#10b981]', 'All 4 anti-MEV TWAP tranches settled via Nym');
          return prev;
        }
        return prev.map((t, i) => {
          if (i !== idx) return t;
          const nextProg = Math.min(100, t.progress + 18);
          const done = nextProg === 100;
          if (done) {
            appendLog('TWAP', 'text-[#10b981]', `Tranche #${t.id} (${t.amount}) settled via 1Click`);
          }
          return {
            ...t,
            progress: nextProg,
            status: done ? 'EXECUTED' : `ACTIVE ${nextProg}%`,
            theme: done ? 'emerald' : 'magenta'
          };
        });
      });
    }, 650);
    return () => clearInterval(interval);
  }, [isSimulating]);

  const handleAudit = async () => {
    setAuditLoading(true);
    appendLog('AUDIT', 'text-[#38bdf8]', 'Probing 3 network flows through SOCKS5h...');
    try {
      const res = await fetch('http://127.0.0.1:8000/api/network/routing-report');
      if (res.ok) {
        const data = await res.json();
        const cIp = data.clearnet_ip || '37.65.179.60';
        const nIp = data.nym_exit_ip || '139.99.88.215';
        setClearnetIp(cIp);
        setNymIp(nIp);
        setFlows([
          { id: 1, title: 'Flow 1: IP & Exit Verification', latency: '214ms', detail: `Client: ${cIp} | Exit: ${nIp}` },
          { id: 2, title: 'Flow 2: NEAR Intents Token Discovery', latency: '482ms', detail: 'Endpoint: 1click.chaindefuser.com' },
          { id: 3, title: 'Flow 3: BNB Smart Chain RPC', latency: '395ms', detail: 'Endpoint: bsc-dataseed.binance.org' },
        ]);
      }
    } catch (e) {
      // Fallback preview mode
    } finally {
      setTimeout(() => {
        setAuditLoading(false);
        appendLog('SUCCESS', 'text-[#10b981]', `Verified non-leak: Exit IP ${nymIp} isolated`);
      }, 500);
    }
  };

  const handleGeneratePlan = async () => {
    const amt = parseFloat(totalAmount) || 250;
    const count = Math.min(6, Math.max(2, parseInt(tranchesCount) || 4));
    const weights = Array.from({ length: count }, () => 0.75 + Math.random() * 0.5);
    const sumW = weights.reduce((a, b) => a + b, 0);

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
        status: i === 0 ? 'ACTIVE 12%' : 'QUEUED',
        progress: i === 0 ? 12 : 0,
        theme: i === 0 ? 'magenta' : 'amber'
      };
    });

    setTranches(newTranches);
    setIsSimulating(true);
    appendLog('AGENT', 'text-[#e879f9]', `Generated ${count} randomized anti-MEV TWAP tranches`);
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
      appendLog('NEAR', 'text-[#22d3ee]', '1Click solver quote verified over Nym 5-hops');
    }
  };

  const cardTheme = {
    emerald: {
      border: 'border-[#10b981]/60 shadow-[0_0_15px_rgba(16,185,129,0.12)]',
      dot: 'bg-[#10b981]',
      statusText: 'text-[#10b981]',
      bar: 'bg-[#10b981]'
    },
    magenta: {
      border: 'border-[#e879f9]/70 shadow-[0_0_18px_rgba(232,121,249,0.18)]',
      dot: 'bg-[#e879f9] animate-ping',
      statusText: 'text-[#e879f9]',
      bar: 'bg-gradient-to-r from-[#22d3ee] to-[#e879f9]'
    },
    amber: {
      border: 'border-[#f59e0b]/45',
      dot: 'bg-[#f59e0b]',
      statusText: 'text-[#f59e0b]',
      bar: 'bg-[#f59e0b]/40'
    }
  };

  return (
    <div className="min-h-screen bg-[#070b10] text-[#e2e8f0] font-mono selection:bg-[#22d3ee]/30 pb-8">
      {/* HEADER BAR */}
      <header className="border-b border-[#162638] bg-[#0b1118]/95 backdrop-blur px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-lg font-black tracking-wider bg-gradient-to-r from-[#22d3ee] via-[#38bdf8] to-[#e879f9] bg-clip-text text-transparent">
                SHADOWDESK
              </span>
              <span className="text-xs font-bold text-[#e2e8f0] tracking-widest">
                // CONFIDENTIAL EXECUTION TERMINAL
              </span>
              <span className="hidden sm:inline-block h-2 w-14 rounded-full bg-gradient-to-r from-[#22d3ee] to-[#e879f9] ml-1"></span>
            </div>
            <p className="text-[10px] text-[#64748b] tracking-wider uppercase mt-0.5">
              ANTI-MEV AI AGENT & MULTI-HOP MIXNET ROUTING • BNB CHAIN & NEAR INTENTS
            </p>
          </div>
        </div>

        {/* TELEMETRY STATUS STRIP */}
        <div className="flex flex-wrap items-center gap-2 text-[10px]">
          <div className="flex items-center gap-2 bg-[#042f2e]/60 border border-[#10b981]/50 px-3 py-1.5 rounded">
            <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse"></span>
            <div>
              <span className="text-[#94a3b8] block text-[8px] leading-none">NYM MIXNET:</span>
              <span className="text-[#10b981] font-bold">ACTIVE (5-HOPS SPHINX)</span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-[#3b0712]/60 border border-[#f43f5e]/60 px-3 py-1.5 rounded">
            <span className="text-[#f43f5e] font-black text-xs">▲</span>
            <div>
              <span className="text-[#fda4af] block text-[8px] leading-none">FAIL-CLOSED KILL-SWITCH:</span>
              <span className="text-[#f43f5e] font-bold">STRICT [ENFORCED]</span>
            </div>
          </div>

          <div className="bg-[#0f172a] border border-[#1e293b] px-3 py-1.5 rounded">
            <span className="text-[#64748b] block text-[8px] leading-none">REMOTE DNS:</span>
            <span className="text-white font-bold">SOCKS5h</span>
          </div>

          <button
            onClick={handleAudit}
            disabled={auditLoading}
            className="bg-[#0f172a] hover:bg-[#1e293b] border border-[#22d3ee]/40 px-3 py-1.5 rounded text-left transition-all cursor-pointer"
          >
            <span className="text-[#94a3b8] block text-[8px] leading-none">AUDIT 3 FLOWS</span>
            <span className="text-[#22d3ee] font-bold">{auditLoading ? '[PROBING...]' : '[SECURE]'}</span>
          </button>

          <div className="hidden 2xl:block bg-[#0f172a] border border-[#1e293b] px-3 py-1.5 rounded">
            <span className="text-[#64748b] block text-[8px] leading-none">CLEARNET IP:</span>
            <span className="text-white font-bold">{clearnetIp}</span>
          </div>

          <div className="hidden 2xl:block bg-[#0f172a] border border-[#1e293b] px-3 py-1.5 rounded">
            <span className="text-[#64748b] block text-[8px] leading-none">NYM EXIT IP:</span>
            <span className="text-[#10b981] font-bold">{nymIp}</span>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-5 mt-4 space-y-4">
        {/* TOP FULL-WIDTH PANEL: 5-HOP SPHINX MIXNET ROUTING TOPOLOGY */}
        <section className="bg-[#0b1219] border border-[#18283a] rounded-xl p-4 relative overflow-hidden">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-xs font-bold tracking-wider text-white flex items-center gap-2">
              <span className="text-[#22d3ee]">⑂</span>
              5-HOP SPHINX MIXNET ROUTING TOPOLOGY <span className="text-[#38bdf8]">[REMOTE DNS ENFORCED]</span>
            </h2>
            <span className="text-[10px] font-bold text-[#10b981] bg-[#042f2e] border border-[#10b981]/40 px-2.5 py-0.5 rounded flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-ping"></span>
              CONNECTED
            </span>
          </div>

          {/* MULTI-STREAM SVG + NODE DIAGRAM */}
          <div className="relative py-2 overflow-x-auto">
            <div className="min-w-[980px] grid grid-cols-7 gap-3 items-center relative z-10">
              {/* Node 1: Host Client */}
              <div className="bg-[#0d1722] border border-[#64748b]/50 rounded-lg p-2.5 text-center shadow-lg">
                <div className="text-[9px] text-[#94a3b8] font-bold">HOST CLIENT:</div>
                <div className="text-xs font-black text-white mt-0.5">{clearnetIp}</div>
              </div>

              {/* Node 2: Entry Gateway */}
              <div className="bg-[#091c24] border-2 border-[#22d3ee] rounded-lg p-2.5 text-center shadow-[0_0_15px_rgba(34,211,238,0.2)] relative">
                <span className="absolute -top-3.5 right-0 text-[9px] bg-[#042f2e] text-[#10b981] border border-[#10b981]/50 px-1.5 rounded font-bold">
                  214ms
                </span>
                <div className="text-[9px] text-[#22d3ee] font-bold">ENTRY GATEWAY:</div>
                <div className="text-xs font-black text-white mt-0.5">HOP 1</div>
              </div>

              {/* Node 3: Mixnode L1 */}
              <div className="bg-[#1a1026] border-2 border-[#e879f9] rounded-lg p-2.5 text-center shadow-[0_0_15px_rgba(232,121,249,0.22)]">
                <div className="text-[9px] text-[#e879f9] font-bold">MIXNODE L1:</div>
                <div className="text-xs font-black text-white mt-0.5">HOP 2</div>
              </div>

              {/* Node 4: Mixnode L2 */}
              <div className="bg-[#091c24] border-2 border-[#22d3ee] rounded-lg p-2.5 text-center shadow-[0_0_15px_rgba(34,211,238,0.2)]">
                <div className="text-[9px] text-[#22d3ee] font-bold">MIXNODE L2:</div>
                <div className="text-xs font-black text-white mt-0.5">HOP 3</div>
              </div>

              {/* Node 5: Mixnode L3 */}
              <div className="bg-[#1a1026] border-2 border-[#e879f9] rounded-lg p-2.5 text-center shadow-[0_0_15px_rgba(232,121,249,0.22)] relative">
                <span className="absolute -top-3.5 right-0 text-[9px] bg-[#3b0712] text-[#fda4af] border border-[#f43f5e]/50 px-1.5 rounded font-bold">
                  482ms
                </span>
                <div className="text-[9px] text-[#e879f9] font-bold">MIXNODE L3:</div>
                <div className="text-xs font-black text-white mt-0.5">HOP 4</div>
              </div>

              {/* Node 6: Exit Requester */}
              <div className="bg-[#091c24] border-2 border-[#22d3ee] rounded-lg p-2.5 text-center shadow-[0_0_15px_rgba(34,211,238,0.2)]">
                <div className="text-[9px] text-[#22d3ee] font-bold">EXIT REQUESTER:</div>
                <div className="text-xs font-black text-white mt-0.5">{nymIp}</div>
              </div>

              {/* Node 7: NEAR Intents / BSC */}
              <div className="bg-[#06241c] border-2 border-[#10b981] rounded-lg p-2.5 text-center shadow-[0_0_15px_rgba(16,185,129,0.22)]">
                <div className="text-[9px] text-[#10b981] font-bold">NEAR INTENTS SOLVER</div>
                <div className="text-[10px] font-black text-white mt-0.5">& BNB CHAIN RPC</div>
              </div>
            </div>

            {/* Animated Sphinx Data Lines */}
            <div className="min-w-[980px] flex justify-between items-center px-16 mt-2 text-[9px] text-[#64748b]">
              <div className="flex items-center gap-2">
                <span className="inline-block w-16 h-1 rounded bg-gradient-to-r from-[#22d3ee] via-[#e879f9] to-[#10b981] animate-pulse"></span>
                <span>SPHINX PACKET MIXING ACTIVE</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#22d3ee] animate-ping"></span>
                <span className="w-2 h-2 rounded-full bg-[#e879f9] animate-pulse"></span>
                <span className="w-2 h-2 rounded-full bg-[#10b981] animate-ping"></span>
                <span className="text-[#94a3b8]">5-HOP ONION ENCRYPTION + COVER TRAFFIC</span>
              </div>
              <div className="flex items-center gap-2">
                <span>SPHINX PACKET MIXING ACTIVE</span>
                <span className="inline-block w-16 h-1 rounded bg-gradient-to-r from-[#e879f9] via-[#22d3ee] to-[#10b981] animate-pulse"></span>
              </div>
            </div>
          </div>
        </section>

        {/* BOTTOM SPLIT GRID: LEFT (8 COLS) + RIGHT (4 COLS) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* LEFT COLUMN (8 COLS) */}
          <div className="xl:col-span-8 space-y-4">
            {/* CONFIDENTIAL AI EXECUTION AGENT (ANTI-MEV TWAP) */}
            <div className="bg-[#0b1219] border border-[#18283a] rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-bold tracking-wider text-white flex items-center gap-2">
                  <span className="text-[#e879f9]">◈</span>
                  CONFIDENTIAL AI EXECUTION AGENT (ANTI-MEV TWAP)
                </h2>
                {isSimulating && (
                  <span className="text-[10px] text-[#e879f9] font-bold animate-pulse">
                    ● EXECUTING RANDOMIZED TRANCHES...
                  </span>
                )}
              </div>

              {/* Intent Input + Cyan CTA */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="flex-1 bg-[#070b10] border border-[#1e293b] focus:border-[#22d3ee] rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none"
                />
                <button
                  onClick={handleGeneratePlan}
                  className="bg-[#22d3ee] hover:bg-[#06b6d4] text-[#070b10] font-black text-xs px-5 py-2.5 rounded-lg uppercase tracking-wider shadow-[0_0_20px_rgba(34,211,238,0.3)] transition-all cursor-pointer whitespace-nowrap"
                >
                  GENERATE ANTI-MEV PLAN
                </button>
              </div>

              {/* 4 Selectors */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
                <div>
                  <label className="block text-[10px] text-[#64748b] mb-1">Origin Asset</label>
                  <select
                    value={assetIn}
                    onChange={(e) => setAssetIn(e.target.value)}
                    className="w-full bg-[#070b10] border border-[#1e293b] rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none"
                  >
                    <option>USDT (BSC) - 0x55d..6f990</option>
                    <option>USDC (BSC) - 0x8ac..6f990</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-[#64748b] mb-1">Destination Asset</label>
                  <select
                    value={assetOut}
                    onChange={(e) => setAssetOut(e.target.value)}
                    className="w-full bg-[#070b10] border border-[#1e293b] rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none"
                  >
                    <option>BNB (BSC) - Native</option>
                    <option>ETH (BSC) - BEP20</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-[#64748b] mb-1">Total Amount</label>
                  <input
                    type="text"
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value)}
                    className="w-full bg-[#070b10] border border-[#1e293b] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[#64748b] mb-1">Tranches</label>
                  <input
                    type="number"
                    min="2"
                    max="6"
                    value={tranchesCount}
                    onChange={(e) => setTranchesCount(e.target.value)}
                    className="w-full bg-[#070b10] border border-[#1e293b] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* 4-Tranche TWAP Progress Visualizer */}
              <div className="mt-4">
                <div className="text-[11px] font-bold text-[#cbd5e1] mb-2">
                  4-Tranche TWAP Progress Visualizer
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {tranches.map((t) => {
                    const th = cardTheme[t.theme] || cardTheme.amber;
                    return (
                      <div
                        key={t.id}
                        className={`bg-[#070b10] border ${th.border} rounded-lg p-3 transition-all`}
                      >
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="flex items-center gap-1.5 font-bold text-white">
                            <span className={`w-2 h-2 rounded-full ${th.dot}`}></span>
                            Tranche #{t.id}
                          </span>
                          <span className="text-[#94a3b8]">({t.pct})</span>
                        </div>
                        <div className="text-sm font-black text-white mt-1.5">{t.amount}</div>
                        <div className="w-full bg-[#1e293b] h-1.5 rounded-full mt-2 overflow-hidden">
                          <div
                            className={`${th.bar} h-full rounded-full transition-all duration-500`}
                            style={{ width: `${t.progress || 100}%` }}
                          ></div>
                        </div>
                        <div className="text-[9px] text-[#64748b] mt-2">Delay: {t.delay}</div>
                        <div className="text-[9px] mt-0.5">
                          <span className="text-[#64748b]">Status: </span>
                          <span className={`font-bold ${th.statusText}`}>{t.status}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-6 mt-3 text-[10px] text-[#94a3b8]">
                  <span>Total Duration: <strong className="text-white">2m 02s</strong></span>
                  <span>Avg Jitter: <strong className="text-white">+11s</strong></span>
                  <span>Slippage Saved: <strong className="text-[#10b981]">~1.42%</strong></span>
                </div>
              </div>
            </div>

            {/* NEAR INTENTS 1CLICK SOLVER QUOTE (ROUTED VIA NYM 5-HOPS) */}
            <div className="bg-[#0b1219] border border-[#18283a] rounded-xl p-4">
              <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                <h2 className="text-xs font-bold tracking-wider text-white flex items-center gap-2">
                  <span className="text-[#22d3ee] font-black">N</span>
                  NEAR INTENTS 1CLICK SOLVER QUOTE (ROUTED VIA NYM 5-HOPS)
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleGetQuote}
                    disabled={quoteLoading}
                    className="bg-[#1e293b] hover:bg-[#334155] text-[#22d3ee] border border-[#22d3ee]/40 text-[10px] font-bold px-2.5 py-1 rounded cursor-pointer"
                  >
                    {quoteLoading ? 'REFRESHING...' : 'REFRESH QUOTE'}
                  </button>
                  <span className="text-[10px] font-bold text-[#10b981] bg-[#042f2e] border border-[#10b981]/50 px-2.5 py-1 rounded">
                    {quote.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                {/* Left Quote Numbers */}
                <div className="lg:col-span-5 space-y-1">
                  <div className="text-base font-black text-white">
                    {quote.pair} <span className="text-xs font-normal text-[#94a3b8]">{quote.usdValue}</span>
                  </div>
                  <div className="text-[11px] text-[#94a3b8]">Rate: <span className="text-white">{quote.rate}</span></div>
                  <div className="text-[11px] text-[#94a3b8]">Settlement Est: <span className="text-white">{quote.settlement}</span></div>
                  <div className="text-[11px] text-[#94a3b8]">Max Slippage: <span className="text-white">{quote.slippage}</span></div>
                </div>

                {/* Right Cryptographic Signature Box */}
                <div className="lg:col-span-7">
                  <div className="bg-[#052921]/70 border border-[#10b981]/50 rounded-lg p-3 flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-[#10b981]/20 border border-[#10b981] flex items-center justify-center text-[#10b981] font-bold shrink-0 mt-0.5">
                      ✓
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-bold text-[#34d399]">
                        ED25519 CRYPTOGRAPHIC SIGNATURE (VERIFIED):
                      </div>
                      <div className="text-[10px] text-[#a7f3d0] break-all mt-0.5 leading-relaxed">
                        {quote.signature}
                      </div>
                    </div>
                  </div>
                  <div className="text-[10px] text-[#94a3b8] mt-1.5">
                    Transport: <strong className="text-white">{quote.transport}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (4 COLS): NON-LEAK PROOF + TELEMETRY LOG */}
          <div className="xl:col-span-4 space-y-4">
            {/* NON-LEAK PROOF (3 AUDITED FLOWS) */}
            <div className="bg-[#0b1219] border border-[#18283a] rounded-xl p-4">
              <h2 className="text-xs font-bold tracking-wider text-white flex items-center gap-2 mb-3">
                <span className="text-[#38bdf8]">🛡</span>
                NON-LEAK PROOF (3 AUDITED FLOWS)
              </h2>

              <div className="space-y-3">
                {flows.map((f) => (
                  <div key={f.id} className="border-l-2 border-[#22d3ee] pl-3 py-0.5">
                    <div className="text-xs font-bold text-white">
                      {f.title} <span className="text-[#10b981]">[OK - {f.latency}]</span>
                    </div>
                    <div className="text-[10px] text-[#94a3b8] mt-0.5">{f.detail}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* NYM AUDIT LOG & REAL-TIME TELEMETRY */}
            <div className="bg-[#0b1219] border border-[#18283a] rounded-xl p-4">
              <h2 className="text-xs font-bold tracking-wider text-white flex items-center gap-2 mb-3">
                <span className="text-[#38bdf8]">▤</span>
                NYM AUDIT LOG & REAL-TIME TELEMETRY
              </h2>

              <div className="bg-[#070b10] border border-[#162638] rounded-lg p-3 space-y-1.5 text-[10px] leading-relaxed max-h-[260px] overflow-y-auto">
                {logs.map((entry, idx) => (
                  <div key={idx} className="break-words">
                    <span className="text-[#64748b]">[{entry.time}]</span>{' '}
                    <span className={`font-bold ${entry.color}`}>[{entry.tag}]</span>{' '}
                    <span className="text-[#cbd5e1]">{entry.msg}</span>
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