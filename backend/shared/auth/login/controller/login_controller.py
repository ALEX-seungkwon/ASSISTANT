"""Google OAuth 2.0 로그인·콜백·세션 확인 라우터."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from urllib.parse import urlencode, urlsplit

import httpx
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import JSONResponse, RedirectResponse

GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo"

DEFAULT_REDIRECT_URI = "http://localhost:8080/auth/google/callback"
DEFAULT_FRONTEND_URL = "http://localhost:5173"
ALLOWED_RETURN_ORIGINS = {
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://alexseungkwon.cloud",
    "https://www.alexseungkwon.cloud",
}

STATE_COOKIE = "oauth_state"
RETURN_TO_COOKIE = "oauth_return_to"
SESSION_COOKIE = "session"
STATE_TTL_SECONDS = 600
SESSION_TTL_SECONDS = 86400

_FALLBACK_SECRET = secrets.token_hex(32)

router = APIRouter(prefix="/auth", tags=["auth"])


def _google_config() -> tuple[str, str, str]:
    client_id = os.getenv("GOOGLE_CLIENT_ID", "").strip()
    client_secret = os.getenv("GOOGLE_CLIENT_SECRET", "").strip()
    redirect_uri = os.getenv("GOOGLE_REDIRECT_URI", DEFAULT_REDIRECT_URI).strip() or DEFAULT_REDIRECT_URI
    if not client_id or not client_secret:
        raise HTTPException(
            status_code=500,
            detail="Google OAuth 설정(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET)이 없습니다.",
        )
    return client_id, client_secret, redirect_uri


def _session_secret() -> bytes:
    secret = os.getenv("SESSION_SECRET") or os.getenv("GOOGLE_CLIENT_SECRET") or _FALLBACK_SECRET
    return secret.encode("utf-8")


def _sign_payload(payload: dict[str, object]) -> str:
    raw = json.dumps(payload, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    encoded = base64.urlsafe_b64encode(raw).decode("ascii")
    sig = hmac.new(_session_secret(), encoded.encode("ascii"), hashlib.sha256).hexdigest()
    return f"{encoded}.{sig}"


def _verify_token(token: str) -> dict[str, object] | None:
    if "." not in token:
        return None
    encoded, sig = token.rsplit(".", 1)
    expected = hmac.new(_session_secret(), encoded.encode("ascii"), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, expected):
        return None
    try:
        data = json.loads(base64.urlsafe_b64decode(encoded.encode("ascii")).decode("utf-8"))
    except (ValueError, UnicodeDecodeError):
        return None
    if not isinstance(data, dict):
        return None
    exp = data.get("exp")
    if isinstance(exp, (int, float)) and time.time() > exp:
        return None
    return data


def _is_secure_request(request: Request) -> bool:
    forwarded_proto = request.headers.get("x-forwarded-proto", "")
    return request.url.scheme == "https" or forwarded_proto == "https"


def _allowed_return_origin(url: str | None) -> str | None:
    if not url:
        return None
    parsed = urlsplit(url.strip().strip('"'))
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        return None
    origin = f"{parsed.scheme}://{parsed.netloc}"
    configured = os.getenv("FRONTEND_URL", "").strip().rstrip("/")
    allowed = ALLOWED_RETURN_ORIGINS | ({configured} if configured else set())
    return origin if origin in allowed else None


def _cookie_policy(request: Request, target_origin: str | None) -> tuple[str, bool]:
    """교차 출처 HTTPS 프론트(alexseungkwon.cloud 등)에서 localhost 백엔드 쿠키를 쓸 수 있게 설정."""
    is_cross_site_https = (
        bool(target_origin)
        and target_origin.startswith("https://")
        and target_origin != f"{request.url.scheme}://{request.url.netloc}"
    )
    if is_cross_site_https:
        return "none", True
    return "lax", _is_secure_request(request)


@router.get("/google/login")
def google_login(request: Request, return_to: str | None = None) -> RedirectResponse:
    client_id, _, redirect_uri = _google_config()
    state = secrets.token_urlsafe(32)
    params = urlencode(
        {
            "client_id": client_id,
            "redirect_uri": redirect_uri,
            "response_type": "code",
            "scope": "openid email profile",
            "state": state,
            "prompt": "select_account",
        }
    )
    response = RedirectResponse(url=f"{GOOGLE_AUTH_URL}?{params}", status_code=302)
    secure = _is_secure_request(request)
    response.set_cookie(
        key=STATE_COOKIE,
        value=state,
        max_age=STATE_TTL_SECONDS,
        httponly=True,
        samesite="lax",
        secure=secure,
    )
    return_origin = _allowed_return_origin(return_to) or _allowed_return_origin(request.headers.get("referer"))
    if return_origin:
        response.set_cookie(
            key=RETURN_TO_COOKIE,
            value=return_origin,
            max_age=STATE_TTL_SECONDS,
            httponly=True,
            samesite="lax",
            secure=secure,
        )
    return response


@router.get("/google/callback")
def google_callback(
    request: Request,
    code: str | None = None,
    state: str | None = None,
    error: str | None = None,
) -> RedirectResponse:
    if error:
        raise HTTPException(status_code=400, detail=f"Google 로그인이 취소되었거나 실패했습니다: {error}")
    expected_state = request.cookies.get(STATE_COOKIE)
    if not code or not state or not expected_state or not hmac.compare_digest(state, expected_state):
        raise HTTPException(status_code=400, detail="유효하지 않은 OAuth state 또는 인증 코드입니다.")

    client_id, client_secret, redirect_uri = _google_config()
    try:
        token_resp = httpx.post(
            GOOGLE_TOKEN_URL,
            data={
                "code": code,
                "client_id": client_id,
                "client_secret": client_secret,
                "redirect_uri": redirect_uri,
                "grant_type": "authorization_code",
            },
            timeout=10.0,
        )
        token_resp.raise_for_status()
        access_token = token_resp.json().get("access_token")
        if not access_token:
            raise HTTPException(status_code=502, detail="Google 액세스 토큰을 받지 못했습니다.")

        userinfo_resp = httpx.get(
            GOOGLE_USERINFO_URL,
            headers={"Authorization": f"Bearer {access_token}"},
            timeout=10.0,
        )
        userinfo_resp.raise_for_status()
        userinfo = userinfo_resp.json()
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail=f"Google 인증 서버 통신에 실패했습니다: {exc}") from exc

    session_payload: dict[str, object] = {
        "sub": userinfo.get("sub", ""),
        "email": userinfo.get("email", ""),
        "name": userinfo.get("name", ""),
        "picture": userinfo.get("picture", ""),
        "exp": int(time.time()) + SESSION_TTL_SECONDS,
    }
    frontend_url = (
        _allowed_return_origin(request.cookies.get(RETURN_TO_COOKIE))
        or os.getenv("FRONTEND_URL", DEFAULT_FRONTEND_URL).strip()
        or DEFAULT_FRONTEND_URL
    )
    session_samesite, session_secure = _cookie_policy(request, frontend_url)
    response = RedirectResponse(url=frontend_url, status_code=302)
    response.delete_cookie(STATE_COOKIE)
    response.delete_cookie(RETURN_TO_COOKIE)
    response.set_cookie(
        key=SESSION_COOKIE,
        value=_sign_payload(session_payload),
        max_age=SESSION_TTL_SECONDS,
        httponly=True,
        samesite=session_samesite,
        secure=session_secure,
    )
    return response


@router.get("/me")
def me(request: Request) -> dict[str, object]:
    token = request.cookies.get(SESSION_COOKIE)
    user = _verify_token(token) if token else None
    if not user:
        raise HTTPException(status_code=401, detail="로그인이 필요합니다.")
    return {
        "sub": user.get("sub", ""),
        "email": user.get("email", ""),
        "name": user.get("name", ""),
        "picture": user.get("picture", ""),
    }


@router.post("/logout")
def logout(request: Request) -> JSONResponse:
    response = JSONResponse({"ok": True})
    samesite, secure = _cookie_policy(request, _allowed_return_origin(request.headers.get("origin")))
    response.delete_cookie(
        key=SESSION_COOKIE,
        path="/",
        httponly=True,
        samesite=samesite,
        secure=secure,
    )
    return response
