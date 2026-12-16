import os
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List
from .nym_transport import NymTransportManager

ONE_CLICK_BASE_URL = "https://1click.chaindefuser.com"


class NearIntentsClient:
    def __init__(self, transport: NymTransportManager):
        self.transport = transport

    async def get_bsc_tokens(self) -> List[Dict[str, Any]]:
        async with self.transport.get_client(timeout=20.0) as client:
            resp = await client.get(f"{ONE_CLICK_BASE_URL}/v0/tokens")
            resp.raise_for_status()
            tokens = resp.json()
            return [
                t for t in tokens
                if str(t.get("blockchain", "")).lower() in ("bsc", "bnb", "binance")
            ]

    async def request_confidential_quote(
        self,
        origin_asset: str,
        destination_asset: str,
        amount_atomic: str,
        refund_address: str,
        recipient_address: str,
        slippage_tolerance_bps: int = 100,
        dry_run: bool = True,
    ) -> Dict[str, Any]:
        deadline = (datetime.now(timezone.utc) + timedelta(minutes=15)).strftime("%Y-%m-%dT%H:%M:%SZ")
        jwt_token = os.getenv("NEAR_ONECLICK_JWT", "").strip()

        deposit_type = "CONFIDENTIAL_INTENTS" if jwt_token else "ORIGIN_CHAIN"
        headers = {"Authorization": f"Bearer {jwt_token}"} if jwt_token else {}

        payload = {
            "dry": dry_run,
            "swapType": "EXACT_INPUT",
            "slippageTolerance": slippage_tolerance_bps,
            "originAsset": origin_asset,
            "depositType": deposit_type,
            "destinationAsset": destination_asset,
            "amount": amount_atomic,
            "refundTo": refund_address,
            "refundType": "ORIGIN_CHAIN",
            "recipient": recipient_address,
            "recipientType": "DESTINATION_CHAIN",
            "deadline": deadline,
        }

        async with self.transport.get_client(timeout=25.0) as client:
            resp = await client.post(
                f"{ONE_CLICK_BASE_URL}/v0/quote",
                json=payload,
                headers=headers,
            )
            return {
                "http_status": resp.status_code,
                "privacy_transport": "NYM_MIXNET_5_HOPS",
                "request_payload": payload,
                "response": resp.json() if resp.content else {},
            }
