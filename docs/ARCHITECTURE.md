# ShadowDesk — System Architecture & API Specification

## 1. End-to-End Execution Pipeline

```text
[ User Browser: React + Vite Terminal (localhost:5173 / Vercel) ]
       | HTTP/JSON (Local Loopback 127.0.0.1:8000 ONLY)
       v
[ FastAPI Privacy Orchestrator (backend/app/main.py) ]
       |-- NymTransportManager (Strict Fail-Closed Kill-Switch)
       |-- AntiMevAgent (Randomized TWAP Order Slicer)
       |-- NearIntentsClient (1Click Quote & Token Discovery)
       | SOCKS5h Proxy (socks5h://127.0.0.1:1080 — Remote DNS)
       v
[ Nym Mixnet Client (nym-socks5-client — 5-Hop Sphinx Routing) ]
       +---> [https://1click.chaindefuser.com](https://1click.chaindefuser.com) (NEAR Intents Solvers)
       +---> [https://bsc-dataseed.binance.org](https://bsc-dataseed.binance.org) (BNB Smart Chain RPC)
```

## 2. Backend API Reference

| Method | Endpoint | Purpose | Transport |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Returns active proxy status and kill-switch state | Local |
| `POST` | `/api/network/toggle-nym` | Enables or disables strict kill-switch enforcement | Local |
| `GET` | `/api/network/routing-report` | Runs live 3-flow leak audit (IP, NEAR 1Click, BSC RPC) | Clearnet vs Nym |
| `GET` | `/api/intents/bsc-tokens` | Fetches supported BSC tokens from NEAR 1Click | Nym 5-Hop |
| `POST` | `/api/agent/plan` | Generates randomized anti-MEV TWAP execution schedule | Local |
| `POST` | `/api/intents/quote` | Requests cryptographically signed 1Click swap quote | Nym 5-Hop |