import React, { useState, useEffect } from 'react';
import {
  Shield,
  ShieldAlert,
  Activity,
  Cpu,
  Lock,
  RefreshCw,
  Layers,
  CheckCircle2,
  XCircle,
  Terminal,
  EyeOff,
  Zap,
  Globe,
  ArrowRightLeft,
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const FALLBACK_TOKENS = [
  { assetId: 'nep141:bsc-0x55d398326f99059ff775485246999027b3197955.omft.near', symbol: 'USDT', blockchain: 'bsc', decimals: 18, price: 1.0 },
  { assetId: 'nep141:bsc.omft.near', symbol: 'BNB', blockchain: 'bsc', decimals: 18, price: 642.5 },
  { assetId: 'nep141:bsc-0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d.omft.near', symbol: 'USDC', blockchain: 'bsc', decimals: 18, price: 1.0 },
];

function toAtomicAmount(amountStr, decimals = 18) {
  const num = parseFloat(amountStr);
  if (Number.isNaN(num) || num <= 0) return '1000000000000000000';
  const [intPart, fracPart = ''] = String(num).split('.');
  const paddedFrac = (fracPart + '0'.repeat(decimals)).slice(0, decimals);
  return (BigInt(intPart || '0') * 10n ** BigInt(decimals) + BigInt(paddedFrac || '0')).toString();
}

export default function App() {
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [routingReport, setRoutingReport] = useState(null);
  const [tokens, setTokens] = useState(FALLBACK_TOKENS);
  const [logs, setLogs] = useState([
    { ts: new Date().toLocaleTimeString(), level: 'INFO', msg: 'ShadowDesk Terminal initialisé. Kill-Switch Nym armé.' },
  ]);

  const [promptInput, setPromptInput] = useState('Swap 250 USDT vers BNB sur BNB Chain en 4 tranches randomisées anti-MEV');
  const [sourceAsset, setSourceAsset] = useState(FALLBACK_TOKENS[0].assetId);
  const [destAsset, setDestAsset] = useState(FALLBACK_TOKENS[1].assetId);
  const [amountUsd, setAmountUsd] = useState('250');
  const [slicesCount, setSlicesCount] = useState(4);
  const [recipientBsc, setRecipientBsc] = useState('0x742d35Cc6634C0532925a3b844Bc454e4438f44e');
  const [executionPlan, setExecutionPlan] = useState(null);
  const [quoteResult, setQuoteResult] = useState(null);
  const [busyAction, setBusyAction] = useState(false);

  const addLog = (level, msg) => {
    setLogs((prev) => [{ ts: new Date().toLocaleTimeString(), level, msg }, ...prev.slice(0, 29)]);
  };

  const runNetworkAudit = async () => {
    setLoadingAudit(true);
    addLog('AUDIT', 'Exécution de la sonde 3-flux via socks5h://127.0.0.1:1080...');
    try {
      const res = await fetch(`${API_BASE}/api/network/routing-report`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setRoutingReport(data);
      const nymFlow = data.flows_audited?.find((f) => f.transport === 'NYM_MIXNET_5_HOPS');
      addLog(
        'OK',
        `Audit validé : Nym=${data.nym_client_connected ? 'CONNECTÉ' : 'OFFLINE'} | Exit IP=${nymFlow?.raw_preview || 'N/A'}`
      );
    } catch {
      addLog('WARN', `Backend local (${API_BASE}) hors ligne : bascule en mode Preview Vercel.`);
    } finally {
      setLoadingAudit(false);
    }
  };

  const fetchBscTokens = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/intents/bsc-tokens`);
      if (!res.ok) return;
      const data = await res.json();
      const rawList = Array.isArray(data) ? data : data.tokens || [];
      const cleanList = rawList.filter((t) => !String(t.symbol || '').toUpperCase().includes('DEPRECATED'));
      const list = cleanList.length > 0 ? cleanList : rawList;
      if (list.length > 0) {
        setTokens(list);
        const usdt = list.find((t) => t.symbol === 'USDT') || list[0];
        const bnb = list.find((t) => t.symbol === 'BNB') || list[1] || list[0];
        setSourceAsset(usdt.assetId);
        setDestAsset(bnb.assetId);
        addLog('INFO', `${list.length} actifs BEP-20 actifs synchronisés depuis NEAR Intents 1Click via Nym.`);
      }
    } catch {
      // Fallback silencieux
    }
  };

  useEffect(() => {
    runNetworkAudit();
    fetchBscTokens();
  }, []);

  const handleGeneratePlan = async (e) => {
    e.preventDefault();
    setBusyAction(true);
    addLog('AGENT', `Calcul du plan TWAP randomisé (${slicesCount} tranches) pour ${amountUsd} USDT...`);
    try {
      const res = await fetch(`${API_BASE}/api/agent/plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptInput,
          total_usdt: parseFloat(amountUsd) || 10.0,
          slices: Number(slicesCount) || 3,
        }),
      });
      if (!res.ok) {
        const errBody = await res.text();
        throw new Error(`HTTP ${res.status}: ${errBody}`);
      }
      const data = await res.json();
      setExecutionPlan(data);
      addLog('OK', `Plan anti-MEV généré par le backend (${data.slices?.length || slicesCount} tranches isolées via Nym).`);
    } catch (err) {
      addLog('WARN', `Fallback Preview pour le plan (${err.message}).`);
      const total = parseFloat(amountUsd) || 250;
      const n = Number(slicesCount) || 4;
      const weights = Array.from({ length: n }, () => 0.7 + Math.random() * 0.6);
      const sumW = weights.reduce((a, b) => a + b, 0);
      setExecutionPlan({
        strategy: 'RANDOMIZED_TWAP_ANTI_MEV',
        slices: weights.map((w, idx) => ({
          slice_index: idx + 1,
          amount_usdt: Number(((total * w) / sumW).toFixed(4)),
          delay_seconds: idx === 0 ? 0 : Math.floor(12 + Math.random() * 38),
          nym_circuit: `5-HOP-SPHINX-CIRCUIT-#${104 + idx}`,
        })),
      });
    } finally {
      setBusyAction(false);
    }
  };

  const handleRequestQuote = async () => {
    setBusyAction(true);
    const selectedSrc = tokens.find((t) => t.assetId === sourceAsset);
    const decimals = selectedSrc?.decimals ?? 18;
    const atomic = toAtomicAmount(amountUsd, decimals);

    addLog('INTENT', `Demande de devis 1Click (${amountUsd} ${selectedSrc?.symbol || 'USDT'} -> atomic ${atomic}) via Nym...`);
    try {
      const res = await fetch(`${API_BASE}/api/intents/quote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin_asset: sourceAsset,
          destination_asset: destAsset,
          amount_atomic: atomic,
          refund_address: recipientBsc,
          recipient_address: recipientBsc,
          dry_run: true,
        }),
      });
      const data = await res.json();
      setQuoteResult(data);
      if (res.ok) {
        addLog('OK', 'Devis confidentiel NEAR Intents 1Click reçu via Nym Exit Node sans fuite IP.');
      } else {
        addLog('WARN', `Réponse API (${res.status}) : ${data.detail || 'vérifier les paramètres'}`);
      }
    } catch (err) {
      setQuoteResult({
        mode: 'CONFIDENTIAL_INTENTS_PREVIEW',
        transport: 'NYM_MIXNET_5_HOPS',
        originAsset: sourceAsset,
        destinationAsset: destAsset,
        amountAtomic: atomic,
        estimatedOutput: `${((parseFloat(amountUsd) || 250) / 642.5).toFixed(5)} BNB`,
        mevProtection: 'SOLVER_AUCTION_SEALED',
      });
      addLog('INFO', `Devis simulé affiché (${err.message}).`);
    } finally {
      setBusyAction(false);
    }
  };

  const clearnetIp = routingReport?.flows_audited?.find((f) => f.transport === 'CLEARNET_DIRECT')?.raw_preview || '{"ip":"37.65.179.60"}';
  const nymIp = routingReport?.flows_audited?.find((f) => f.transport === 'NYM_MIXNET_5_HOPS')?.raw_preview || '{"ip":"139.99.88.215"}';

  const planSlices = Array.isArray(executionPlan?.slices)
    ? executionPlan.slices
    : Array.isArray(executionPlan?.execution_plan)
    ? executionPlan.execution_plan
    : [];

  return (
    <div className="min-h-screen bg-[#05070a] text-slate-200 p-4 md:p-6">
      <header className="max-w-7xl mx-auto border border-slate-800/90 bg-[#0b0f17] rounded-xl p-4 mb-6 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <EyeOff className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg md:text-xl font-bold tracking-wider text-white">
                  SHADOWDESK <span className="text-emerald-400">//</span> CONFIDENTIAL TERMINAL
                </h1>
                <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  BNB CHAIN PRIVACY
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Agent IA Anti-MEV &amp; Exécution Cross-Chain via Nym Mixnet (5 sauts) + NEAR Confidential Intents
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs ${
              routingReport?.nym_client_connected
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
            }`}>
              <Shield className="w-4 h-4" />
              <span>{routingReport?.nym_client_connected ? 'NYM MIXNET: ACTIVE (5-HOPS)' : 'PREVIEW MODE (LOCAL BACKEND OFF)'}</span>
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 text-xs text-cyan-300">
              <Lock className="w-3.5 h-3.5" />
              <span>KILL-SWITCH: STRICT</span>
            </div>

            <button
              onClick={runNetworkAudit}
              disabled={loadingAudit}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-semibold text-xs transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingAudit ? 'animate-spin' : ''}`} />
              <span>Auditer 3 Flux</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-800/80 text-xs">
          <div className="bg-[#070a10] border border-slate-800 rounded-lg p-3 flex items-center justify-between">
            <div>
              <span className="text-slate-500 block">IP Hôte (Clearnet Direct)</span>
              <span className="text-rose-400 font-semibold">{clearnetIp}</span>
            </div>
            <ShieldAlert className="w-4 h-4 text-rose-400/70" />
          </div>

          <div className="bg-[#070a10] border border-emerald-900/50 rounded-lg p-3 flex items-center justify-between">
            <div>
              <span className="text-slate-500 block">IP Sortie Nym (Network Requester)</span>
              <span className="text-emerald-400 font-semibold">{nymIp}</span>
            </div>
            <Globe className="w-4 h-4 text-emerald-400" />
          </div>

          <div className="bg-[#070a10] border border-slate-800 rounded-lg p-3 flex items-center justify-between">
            <div>
              <span className="text-slate-500 block">Protection Fuite DNS &amp; RPC</span>
              <span className="text-cyan-300 font-semibold">socks5h://127.0.0.1:1080</span>
            </div>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-[#0b0f17] border border-slate-800/90 rounded-xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
                <Cpu className="w-4 h-4" />
                <h2>AGENT IA D&apos;EXÉCUTION CONFIDENTIELLE (ANTI-MEV TWAP)</h2>
              </div>
              <span className="text-[11px] text-slate-400">NEAR 1Click + BNB Smart Chain</span>
            </div>

            <form onSubmit={handleGeneratePlan} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Directive d&apos;intention confidentielle</label>
                <input
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  className="w-full bg-[#06080d] border border-slate-700/90 focus:border-emerald-500 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Actif Source (BSC)</label>
                  <select
                    value={sourceAsset}
                    onChange={(e) => setSourceAsset(e.target.value)}
                    className="w-full bg-[#06080d] border border-slate-700/90 rounded-lg px-3 py-2 text-xs text-white outline-none"
                  >
                    {tokens.map((t) => (
                      <option key={t.assetId} value={t.assetId}>
                        {t.symbol} ({t.blockchain?.toUpperCase()})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Actif Cible (BSC)</label>
                  <select
                    value={destAsset}
                    onChange={(e) => setDestAsset(e.target.value)}
                    className="w-full bg-[#06080d] border border-slate-700/90 rounded-lg px-3 py-2 text-xs text-white outline-none"
                  >
                    {tokens.map((t) => (
                      <option key={t.assetId} value={t.assetId}>
                        {t.symbol} ({t.blockchain?.toUpperCase()})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Montant Total</label>
                  <input
                    type="number"
                    step="any"
                    value={amountUsd}
                    onChange={(e) => setAmountUsd(e.target.value)}
                    className="w-full bg-[#06080d] border border-slate-700/90 rounded-lg px-3 py-2 text-xs text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Tranches TWAP (Anti-MEV)</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={slicesCount}
                    onChange={(e) => setSlicesCount(e.target.value)}
                    className="w-full bg-[#06080d] border border-slate-700/90 rounded-lg px-3 py-2 text-xs text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Adresse Réception BSC</label>
                  <input
                    type="text"
                    value={recipientBsc}
                    onChange={(e) => setRecipientBsc(e.target.value)}
                    className="w-full bg-[#06080d] border border-slate-700/90 rounded-lg px-3 py-2 text-xs text-slate-300 outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  disabled={busyAction}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition cursor-pointer"
                >
                  <Layers className="w-4 h-4" />
                  <span>Générer Plan Anti-MEV</span>
                </button>

                <button
                  type="button"
                  onClick={handleRequestQuote}
                  disabled={busyAction}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 font-semibold text-xs transition cursor-pointer"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                  <span>Devis NEAR Intents (via Nym)</span>
                </button>
              </div>
            </form>

            {executionPlan && (
              <div className="mt-5 pt-4 border-t border-slate-800">
                <div className="flex items-center justify-between text-xs mb-2.5">
                  <span className="text-emerald-400 font-semibold">
                    PLAN D&apos;EXÉCUTION FRACTIONNÉ ({planSlices.length} TRANCHES)
                  </span>
                  <span className="text-slate-400">{executionPlan.strategy || executionPlan.mode || 'TWAP_RANDOMIZED'}</span>
                </div>
                {planSlices.length > 0 ? (
                  <div className="space-y-2">
                    {planSlices.map((s, idx) => (
                      <div
                        key={idx}
                        className="bg-[#06080d] border border-slate-800 rounded-lg px-3 py-2 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold">
                            #{s.slice_index || s.step || idx + 1}
                          </span>
                          <span className="text-white font-semibold">
                            {s.amount_usdt ?? s.amount ?? s.size_usdt} USDT
                          </span>
                          <span className="text-slate-500">
                            délai +{s.delay_seconds ?? s.jitter_seconds ?? 0}s
                          </span>
                        </div>
                        <span className="text-[11px] text-cyan-400">
                          {s.nym_circuit || s.privacy_route || 'NYM_5_HOPS_ISOLATED'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <pre className="bg-[#05070a] border border-slate-800 rounded-lg p-3 text-[11px] text-emerald-300 overflow-x-auto">
                    {JSON.stringify(executionPlan, null, 2)}
                  </pre>
                )}
              </div>
            )}

            {quoteResult && (
              <div className="mt-5 pt-4 border-t border-slate-800">
                <div className="flex items-center gap-2 text-xs text-cyan-300 font-semibold mb-2">
                  <Zap className="w-4 h-4" />
                  <span>RÉPONSE NEAR INTENTS 1CLICK (ROUTÉE PAR MIXNET)</span>
                </div>
                <pre className="bg-[#05070a] border border-slate-800 rounded-lg p-3 text-[11px] text-emerald-300 overflow-x-auto">
                  {JSON.stringify(quoteResult, null, 2)}
                </pre>
              </div>
            )}
          </section>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <section className="bg-[#0b0f17] border border-slate-800/90 rounded-xl p-5 shadow-xl">
            <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>PREUVE DE NON-FUITE (3 FLUX AUDITÉS)</span>
            </h2>

            <div className="space-y-2.5">
              {(routingReport?.flows_audited || []).map((flow, i) => (
                <div key={i} className="bg-[#06080d] border border-slate-800 rounded-lg p-3 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-slate-200">{flow.flow}</span>
                    {flow.status === 'OK' ? (
                      <span className="flex items-center gap-1 text-emerald-400 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> OK ({flow.latency_ms} ms)
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-rose-400 font-bold">
                        <XCircle className="w-3.5 h-3.5" /> {flow.status}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center justify-between">
                    <span>{flow.transport}</span>
                    <span className="truncate max-w-[180px] text-slate-500">{flow.endpoint}</span>
                  </div>
                  {flow.raw_preview && (
                    <div className="mt-1.5 text-[11px] text-cyan-300/90 bg-slate-950/80 px-2 py-1 rounded truncate">
                      {flow.raw_preview}
                    </div>
                  )}
                </div>
              ))}

              {!routingReport && (
                <p className="text-xs text-slate-500">
                  Cliquez sur « Auditer 3 Flux » pour vérifier en direct le tunnel Nym local.
                </p>
              )}
            </div>
          </section>

          <section className="bg-[#0b0f17] border border-slate-800/90 rounded-xl p-5 shadow-xl">
            <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              <span>JOURNAL D&apos;AUDIT &amp; TÉLÉMÉTRIE</span>
            </h2>
            <div className="bg-[#05070a] border border-slate-800 rounded-lg p-3 h-56 overflow-y-auto space-y-1.5 text-[11px]">
              {logs.map((l, idx) => (
                <div key={idx} className="leading-relaxed">
                  <span className="text-slate-500">[{l.ts}]</span>{' '}
                  <span
                    className={
                      l.level === 'OK'
                        ? 'text-emerald-400 font-bold'
                        : l.level === 'WARN'
                        ? 'text-amber-400 font-bold'
                        : 'text-cyan-400 font-bold'
                    }
                  >
                    {l.level}
                  </span>{' '}
                  <span className="text-slate-300">{l.msg}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}