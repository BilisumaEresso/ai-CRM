from pydantic_ai.models import Model
from pydantic_ai.models.fallback import FallbackModel


def build_model(model_spec: str) -> Model | str:
    """Build a model or FallbackModel from a comma-separated list of model IDs."""
    names = [name.strip() for name in model_spec.split(",") if name.strip()]
    if len(names) <= 1:
        return names[0] if names else model_spec
    return FallbackModel(names[0], *names[1:])
