import json
import os

# Centralized, configurable pricing (USD per 1M tokens).
# Leave empty by default so we never invent unverified pricing figures.
# Override at runtime via env var EVAL_MODEL_PRICING_JSON, e.g.:
#   '{"google:gemini-2.5-flash-lite": {"input": 0.10, "output": 0.40}}'
DEFAULT_MODEL_PRICING_PER_1M: dict[str, dict[str, float]] = {}


def load_pricing_table() -> dict[str, dict[str, float]]:
    table = dict(DEFAULT_MODEL_PRICING_PER_1M)
    raw = os.getenv("EVAL_MODEL_PRICING_JSON", "").strip()
    if not raw:
        return table
    parsed = json.loads(raw)
    if isinstance(parsed, dict):
        for model_name, rates in parsed.items():
            if (
                isinstance(rates, dict)
                and "input" in rates
                and "output" in rates
            ):
                table[model_name] = {
                    "input": float(rates["input"]),
                    "output": float(rates["output"]),
                }
    return table


def estimate_cost_usd(
    model_spec: str | None,
    input_tokens: int,
    output_tokens: int,
    pricing_table: dict[str, dict[str, float]] | None = None,
) -> float | None:
    """Estimate API cost in USD from actual token counts and configured rates.

    Returns None when the model is unknown or no pricing rate is configured.
    """
    if not model_spec or (input_tokens == 0 and output_tokens == 0):
        return None
    table = pricing_table if pricing_table is not None else load_pricing_table()
    # If a comma-separated fallback spec is passed, use the primary model name.
    primary = model_spec.split(",")[0].strip()
    rates = table.get(model_spec) or table.get(primary)
    if not rates:
        return None
    cost = (input_tokens / 1_000_000) * rates["input"] + (
        output_tokens / 1_000_000
    ) * rates["output"]
    return round(cost, 8)
