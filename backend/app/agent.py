import random
import re
from typing import Any, Dict, List


def parse_intent_strategy(prompt: str, total_usdt: float = 10.0, slices: int = 3) -> Dict[str, Any]:
    amount_match = re.search(r"(\d+(?:\.\d+)?)\s*(?:usdt|usdc|\$|dollars?)", prompt, re.IGNORECASE)
    if amount_match:
        total_usdt = float(amount_match.group(1))

    slices_match = re.search(r"(\d+)\s*(?:tranches?|ordres?|fois|slices?)", prompt, re.IGNORECASE)
    if slices_match:
        slices = max(1, min(10, int(slices_match.group(1))))

    raw_weights = [random.uniform(0.88, 1.12) for _ in range(slices)]
    weight_sum = sum(raw_weights)
    tranches: List[Dict[str, Any]] = []

    for idx, w in enumerate(raw_weights, start=1):
        slice_amount = round((w / weight_sum) * total_usdt, 4)
        delay_sec = 0 if idx == 1 else random.randint(15, 65)
        tranches.append({
            "slice_id": idx,
            "amount_usdt": slice_amount,
            "amount_atomic_usdt_bsc": str(int(slice_amount * 10**18)),
            "jitter_delay_seconds": delay_sec,
            "deposit_mode": "CONFIDENTIAL_INTENTS",
            "network_privacy": "NYM_MIXNET_5_HOPS",
        })

    return {
        "original_prompt": prompt,
        "total_usdt": total_usdt,
        "slices_count": slices,
        "anti_mev_strategy": "Randomized TWAP + Nym Mixnet Jitter + NEAR Private Shard Settlement",
        "tranches": tranches,
    }