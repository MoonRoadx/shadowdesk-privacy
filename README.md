# ShadowDesk - Confidential AI Execution Terminal on BNB Chain

- **Live Interactive Demo (Vercel):** [https://shadowdesk-bnb.vercel.app/](https://shadowdesk-bnb.vercel.app/)
- **Source Repository (GitHub):** [https://github.com/MoonRoadx/shadowdesk-privacy](https://github.com/MoonRoadx/shadowdesk-privacy)


**Dual-Track Hackathon Submission:** **NEAR Intents Track** & **Nym Privacy Track**

ShadowDesk is a local-first confidential execution terminal and anti-MEV AI agent for BNB Smart Chain (BSC). It mitigates network-layer metadata leaks (IP correlation, ISP DNS leaks, RPC profiling) by routing outbound API and RPC traffic exclusively through a 5-hop **Nym Mixnet** (`socks5h://127.0.0.1:1080`) enforced by a fail-closed **Kill-Switch**, while executing cross-chain and BEP-20 swaps via **NEAR Intents (1Click API)** using randomized TWAP order slicing.

## Architecture

```text
+-----------------------------------------------------------------------+
|  ShadowDesk React / Vite Terminal (http://localhost:5173)             |
|  - Live 3-Flow Leak Audit UI   - Anti-MEV TWAP Planner & Quote Desk   |
+-----------------------------------+-----------------------------------+
                                    | Local Loopback Only (127.0.0.1:8000)
+-----------------------------------v-----------------------------------+
|  FastAPI Privacy Orchestrator (Strict Fail-Closed Kill-Switch)        |
|  - NymTransportManager (blocks outbound calls if SOCKS5 is unreachable) |
|  - Randomized TWAP Slicer (jittered delays + split atomic sizes)      |
+-----------------------------------+-----------------------------------+
                                    | socks5h://127.0.0.1:1080 (Remote DNS)
+-----------------------------------v-----------------------------------+
|  Nym Mixnet Client (5-Hop Sphinx Packet Routing + Cover Traffic)      |
+-------------------+-----------------------------------+---------------+
                    |                                   |
        +-----------v-----------+           +-----------v-----------+
        | NEAR Intents 1Click   |           | BNB Smart Chain RPC   |
        | /v0/tokens & /v0/quote|           | eth_blockNumber & Tx  |
        +-----------------------+           +-----------------------+
```

## Track Alignment

- **Nym Privacy Track:** 5-hop Sphinx mixnet routing via `nym-socks5-client`, remote DNS resolution (`socks5h`), strict fail-closed Kill-Switch (`HTTP 503` on proxy drop), and real-time 3-flow non-leak audit (`/api/network/routing-report`).
- **NEAR Intents Track:** Natural-language AI execution planner (`/api/agent/plan`) splitting swaps into randomized TWAP tranches with anti-correlation delays, live BEP-20 token discovery (`/api/intents/bsc-tokens`), and solver-signed 1Click quotes (`/api/intents/quote`) routed over Nym.


## Module Breakdown

![Header Telemetry Bar](docs/assets/header-telemetry.png)

| 5-Hop Sphinx Routing & Latency | Anti-MEV TWAP & NEAR 1Click Quote | Non-Leak Audit & Live Telemetry |
| :---: | :---: | :---: |
| ![Nym Topology](docs/assets/nym-topology.png) | ![NEAR TWAP Quote](docs/assets/near-twap-quote.png) | ![Non-Leak Audit](docs/assets/non-leak-audit.png) |

## Quick Start

1. **Start Nym SOCKS5 Client (WSL):** `cd ~/nym-bin && ./nym-socks5-client run --id shadowdesk-client --port 1080`
2. **Launch Backend & Frontend (Windows):** Run `.\scripts\start_shadowdesk.ps1` and open `http://localhost:5173`.

## Documentation

- [System Architecture & API Reference](docs/ARCHITECTURE.md)
- [Privacy & Threat Model](docs/PRIVACY_AND_THREAT_MODEL.md)
- [Judge Evaluation & 2-Minute Demo Script](docs/SUBMISSION_AND_DEMO_GUIDE.md)
