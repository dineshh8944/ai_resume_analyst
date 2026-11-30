"""AI routing module supporting Groq, Google Gemini, and OpenAI.
Tries configured providers with automatic fallbacks for maximum reliability.
"""
import logging
from openai import AsyncOpenAI
from .config import get_settings

log = logging.getLogger("resume-ai")


def _real(key: str) -> bool:
    k = (key or "").strip().lower()
    return bool(k) and "your" not in k and "here" not in k


def providers() -> list[dict]:
    s = get_settings()
    out = []

    # Priority 1: Groq (ultra fast response times)
    groq_k = s.groq_api_key.strip()
    if _real(groq_k):
        primary_model = s.groq_model or "openai/gpt-oss-120b"
        client = AsyncOpenAI(api_key=groq_k, base_url="https://api.groq.com/openai/v1", timeout=60)
        out.append({"id": "groq", "name": "Groq", "model": primary_model, "fallbacks": ["openai/gpt-oss-20b"], "client": client, "api_key": groq_k})

    # Priority 2: Gemini (OpenAI-compatible v1beta endpoint)
    gemini_k = s.gemini_api_key.strip()
    if _real(gemini_k):
        primary_model = s.gemini_model or "gemini-4-hydrogen"
        client = AsyncOpenAI(api_key=gemini_k, base_url="https://generativelanguage.googleapis.com/v1beta/openai/", timeout=60)
        out.append({"id": "gemini", "name": "Gemini", "model": primary_model, "fallbacks": ["gemini-4-argon"], "client": client, "api_key": gemini_k})

    # Priority 3: OpenAI
    openai_k = s.openai_api_key.strip()
    if _real(openai_k):
        primary_model = s.openai_model or "gpt-4o-mini"
        client = AsyncOpenAI(api_key=openai_k, timeout=60)
        out.append({"id": "openai", "name": "OpenAI", "model": primary_model, "fallbacks": ["gpt-4o", "gpt-3.5-turbo"], "client": client, "api_key": openai_k})

    return out


def provider_names() -> list[str]:
    return [p["name"] for p in providers()]


def _failure_reason(error: Exception) -> str:
    status_code = getattr(error, "status_code", None)
    if status_code is None:
        status_code = getattr(getattr(error, "response", None), "status_code", None)
    reasons = {
        401: "invalid or revoked API key",
        403: "provider access denied",
        404: "model unavailable",
        429: "provider rate limit or quota reached",
    }
    if status_code in reasons:
        return f"{reasons[status_code]} ({status_code})"
    if status_code:
        return f"provider request failed ({status_code})"
    return "provider request failed"


async def complete(
    prompt: str,
    temperature: float = 0.2,
    requested_model: str = "auto",
    preferred_provider: str = "auto",
) -> tuple[str, str]:
    """Returns (text, provider_label). Raises RuntimeError with readable message."""
    preferred_provider = (preferred_provider or "auto").lower()
    requested_model = (requested_model or "auto").strip()
    selected_provider = preferred_provider if preferred_provider in {"groq", "gemini", "openai"} else ""
    selected_model = ""
    if ":" in requested_model:
        model_provider, selected_model = requested_model.split(":", 1)
        if model_provider in {"groq", "gemini", "openai"}:
            selected_provider = model_provider
        else:
            selected_model = ""
    elif requested_model != "auto":
        selected_model = requested_model

    ps = providers()
    if not ps:
        raise RuntimeError("No AI provider configured. Add GROQ_API_KEY, GEMINI_API_KEY, or OPENAI_API_KEY to backend/.env and restart the backend.")
    if selected_provider:
        ps.sort(key=lambda p: p["id"] != selected_provider)

    errors = {}
    for p in ps:
        models_to_try = list(dict.fromkeys([
            *([selected_model] if selected_model and p["id"] == selected_provider else []),
            p["model"],
            *p.get("fallbacks", []),
        ]))
        for m in models_to_try:
            try:
                r = await p["client"].chat.completions.create(
                    model=m,
                    temperature=temperature,
                    messages=[{"role": "user", "content": prompt}],
                    response_format={"type": "json_object"}
                )
                text = (r.choices[0].message.content or "").strip()
                if text:
                    return text, f'{p["name"]} ({m})'
                errors[p["id"]] = f'{p["name"]} ({m}): empty reply'
            except Exception as e:
                reason = _failure_reason(e)
                log.warning("%s (%s) failed: %s", p["name"], m, reason)
                errors[p["id"]] = f'{p["name"]} ({m}): {reason}'

    raise RuntimeError("All configured AI providers failed. " + " | ".join(errors.values()))
