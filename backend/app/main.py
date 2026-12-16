from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from .nym_transport import NymTransportManager, NymBypassBlockedError
from .near_intents import NearIntentsClient
from .agent import parse_intent_strategy

app = FastAPI(title="ShadowDesk Privacy Backend", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

transport = NymTransportManager(strict_killswitch=True)
near_client = NearIntentsClient(transport=transport)


class StrategyRequest(BaseModel):
    prompt: str
    total_usdt: float = 10.0
    slices: int = 3


class QuoteRequest(BaseModel):
    origin_asset: str
    destination_asset: str
    amount_atomic: str
    refund_address: str
    recipient_address: str
    dry_run: bool = True


@app.get("/api/health")
async def health():
    return {
        "status": "ok",
        "nym_enabled": transport.nym_enabled,
        "nym_proxy_listening": transport.is_nym_proxy_listening(),
        "strict_killswitch": transport.strict_killswitch,
    }


@app.post("/api/network/toggle-nym")
async def toggle_nym(enabled: bool):
    transport.nym_enabled = enabled
    return {
        "nym_enabled": transport.nym_enabled,
        "nym_proxy_listening": transport.is_nym_proxy_listening(),
    }


@app.get("/api/network/routing-report")
async def routing_report():
    return await transport.generate_three_flow_routing_report()


@app.get("/api/intents/bsc-tokens")
async def bsc_tokens():
    try:
        tokens = await near_client.get_bsc_tokens()
        return {"count": len(tokens), "tokens": tokens}
    except NymBypassBlockedError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Erreur NEAR Intents API: {exc}")


@app.post("/api/agent/plan")
async def plan_strategy(req: StrategyRequest):
    return parse_intent_strategy(req.prompt, req.total_usdt, req.slices)


@app.post("/api/intents/quote")
async def create_quote(req: QuoteRequest):
    try:
        return await near_client.request_confidential_quote(
            origin_asset=req.origin_asset,
            destination_asset=req.destination_asset,
            amount_atomic=req.amount_atomic,
            refund_address=req.refund_address,
            recipient_address=req.recipient_address,
            dry_run=req.dry_run,
        )
    except NymBypassBlockedError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Erreur devis NEAR Intents: {exc}")