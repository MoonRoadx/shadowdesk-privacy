# ShadowDesk — Privacy & Threat Model

| Threat Vector | ShadowDesk Mitigation | Technical Mechanism |
| :--- | :--- | :--- |
| **IP Exposure** | Multi-hop mixnet routing | Outbound HTTP/RPC traffic is encapsulated in 5-hop Sphinx packets via `nym-socks5-client`. |
| **DNS Leaks** | Remote DNS resolution | `socks5h://127.0.0.1:1080` delegates hostname resolution to the Nym Network Requester. |
| **Clearnet Fallback** | Fail-closed Kill-Switch | `NymTransportManager` blocks all outbound sockets (`HTTP 503`) if port `1080` drops. |
| **MEV & Timing Analysis** | Sphinx mixing + TWAP jitter | Nym cover traffic obscures network bursts; TWAP slicing randomizes order sizes and intervals. |