import json
import os
import re
from http.client import HTTPException
from urllib.request import Request, urlopen

from pydantic import BaseModel


def generate(prompt: str, schema: type[BaseModel]):
    key = os.getenv("GEMINI_API_KEY")
    model = os.getenv("GEMINI_FREE_MODEL", "")
    if not key or not re.fullmatch(r"gemini-[a-z0-9.-]+", model):
        return None
    body = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseMimeType": "application/json",
            "responseJsonSchema": schema.model_json_schema(),
        },
    }
    request = Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", "x-goog-api-key": key},
    )
    try:
        with urlopen(request, timeout=15) as response:
            parts = json.load(response)["candidates"][0]["content"]["parts"]
            return schema.model_validate_json(parts[-1]["text"])
    except (OSError, HTTPException, ValueError, TypeError, KeyError, IndexError):
        return None