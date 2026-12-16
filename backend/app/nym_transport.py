import asyncio
import socket
import time
from typing import Any, Dict, Optional
import httpx

NYM_SOCKS_URL = "socks5h://127.0.0.1:1080"


class NymBypassBlockedError(RuntimeError):
    """Levée lorsque le tunnel Nym est coupé et que le Kill-Switch bloque le trafic clearnet."""


class NymTransportManager:
    def __init__(self, proxy_url: str = NYM_SOCKS_URL, strict_killswitch: bool = True):
        self.proxy_url = proxy_url
        self.strict_killswitch = strict_killswitch
        self.nym_enabled = True

    def is_nym_proxy_listening(self) -> bool:
        try:
            host_port = self.proxy_url.split("://")[1]
            host, port_str = host_port.split(":")
            with socket.create_connection((host, int(port_str)), timeout=1.0):
                return True
        except OSError:
            return False

    def get_client(self, force_clearnet: bool = False, timeout: float = 20.0) -> httpx.AsyncClient:
        if force_clearnet or not self.nym_enabled:
            return httpx.AsyncClient(timeout=timeout)

        if self.strict_killswitch and not self.is_nym_proxy_listening():
            raise NymBypassBlockedError(
                "KILL-SWITCH ACTIF : nym-socks5-client (127.0.0.1:1080) est injoignable. "
                "Requête bloquée pour éviter toute fuite d'IP sur le clearnet."
            )

        return httpx.AsyncClient(proxy=self.proxy_url, timeout=timeout)

    async def probe_flow(
        self,
        flow_name: str,
        method: str,
        url: str,
        json_payload: Optional[Dict[str, Any]] = None,
        use_nym: bool = True,
    ) -> Dict[str, Any]:
        start = time.perf_counter()
        try:
            async with self.get_client(force_clearnet=not use_nym, timeout=25.0) as client:
                if method.upper() == "POST":
                    resp = await client.post(url, json=json_payload)
                else:
                    resp = await client.get(url)
                latency_ms = round((time.perf_counter() - start) * 1000, 2)
                return {
                    "flow": flow_name,
                    "transport": "NYM_MIXNET_5_HOPS" if use_nym else "CLEARNET_DIRECT",
                    "status": "OK" if resp.status_code < 400 else f"HTTP_{resp.status_code}",
                    "latency_ms": latency_ms,
                    "endpoint": url,
                    "raw_preview": resp.text[:160],
                }
        except NymBypassBlockedError as exc:
            return {
                "flow": flow_name,
                "transport": "BLOCKED_BY_KILLSWITCH",
                "status": "PREVENTED_LEAK",
                "latency_ms": 0.0,
                "endpoint": url,
                "error": str(exc),
            }
        except Exception as exc:
            latency_ms = round((time.perf_counter() - start) * 1000, 2)
            return {
                "flow": flow_name,
                "transport": "NYM_MIXNET_5_HOPS" if use_nym else "CLEARNET_DIRECT",
                "status": "ERROR",
                "latency_ms": latency_ms,
                "endpoint": url,
                "error": repr(exc),
            }

    async def generate_three_flow_routing_report(self) -> Dict[str, Any]:
        nym_up = self.is_nym_proxy_listening()

        clearnet_ip, nym_ip, near_flow, bsc_rpc_flow = await asyncio.gather(
            self.probe_flow(
                "Flow 1: IP & Exit Node Verification",
                "GET",
                "https://api.ipify.org?format=json",
                use_nym=False,
            ),
            self.probe_flow(
                "Flow 1: IP & Exit Node Verification",
                "GET",
                "https://api.ipify.org?format=json",
                use_nym=True,
            ),
            self.probe_flow(
                "Flow 2: NEAR Intents 1Click Token Discovery",
                "GET",
                "https://1click.chaindefuser.com/v0/tokens",
                use_nym=True,
            ),
            self.probe_flow(
                "Flow 3: BNB Smart Chain RPC (eth_blockNumber)",
                "POST",
                "https://bsc-dataseed.binance.org/",
                json_payload={"jsonrpc": "2.0", "method": "eth_blockNumber", "params": [], "id": 1},
                use_nym=True,
            ),
        )

        return {
            "nym_client_connected": nym_up,
            "socks5_endpoint": self.proxy_url,
            "dns_leak_protection": "ENABLED (socks5h remote DNS resolution)",
            "bypass_prevention": "STRICT_KILLSWITCH_ACTIVE" if self.strict_killswitch else "DISABLED",
            "clearnet_exceptions": [
                "Local loopback UI <-> Backend API (http://127.0.0.1:8000) never leaves host machine."
            ],
            "flows_audited": [clearnet_ip, nym_ip, near_flow, bsc_rpc_flow],
        }