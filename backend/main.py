import importlib
import os
from pathlib import Path
import sys
import resend
from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

load_dotenv(dotenv_path=BACKEND_DIR / ".env")

from backend.shared.auth.login.controller.login_controller import me as require_login
from backend.shared.auth.login.controller.login_controller import router as login_router


def _optional_router(module_path: str) -> APIRouter | None:
    try:
        module = importlib.import_module(module_path)
    except ModuleNotFoundError as exc:
        if exc.name and (module_path == exc.name or module_path.startswith(f"{exc.name}.")):
            return None
        raise
    router = getattr(module, "router", None)
    return router if isinstance(router, APIRouter) else None


app = FastAPI()
app.include_router(login_router)
for _router_module in (
    "backend.spokes.workspace.titanic.adapter.inbound.api.v1.router.titanic_router",
    "backend.spokes.workspace.seoul.adapter.inbound.api.v1.router.map_router",
    "backend.spokes.workspace.seoul.adapter.inbound.api.v1.router.seoul_router",
    "backend.spokes.launcher.feature.controller.feature_controller",
):
    _router = _optional_router(_router_module)
    if _router is not None:
        app.include_router(_router)

FRONTEND_ORIGINS = [
    "http://127.0.0.1:5173",
    "http://localhost:5173",
    "https://alexseungkwon.cloud",
    "https://www.alexseungkwon.cloud",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.middleware("http")
async def allow_private_network(request: Request, call_next):
    response = await call_next(request)
    if request.headers.get("access-control-request-private-network") == "true":
        response.headers["Access-Control-Allow-Private-Network"] = "true"
    return response


resend.api_key = os.getenv("RESEND_API_KEY")
# 인증한 도메인 주소가 없으면 Resend 테스트 주소로 보낸다(계정 주인에게만 발송 가능).
RESEND_FROM_EMAIL = os.getenv("RESEND_FROM_EMAIL", "onboarding@resend.dev")


class SendEmailRequest(BaseModel):
    recipient: str = Field(min_length=3, max_length=320, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    subject: str = Field(min_length=1, max_length=200)
    body: str = Field(min_length=1, max_length=20000)


class SendEmailResult(BaseModel):
    id: str


@app.post("/send-email")
def send_email(data: SendEmailRequest, request: Request) -> SendEmailResult:
    # 로그인한 관리자만 보낼 수 있다. 로그인이 없으면 401을 그대로 돌려준다.
    require_login(request)
    if not resend.api_key:
        raise HTTPException(status_code=500, detail="메일 발송 설정(RESEND_API_KEY)이 없습니다.")
    try:
        sent = resend.Emails.send({
            "from": RESEND_FROM_EMAIL,
            "to": [data.recipient],
            "subject": data.subject,
            "text": data.body,
        })
    except resend.exceptions.ResendError as error:
        raise HTTPException(status_code=502, detail=f"메일을 보내지 못했습니다: {error}") from error
    return SendEmailResult(id=sent["id"])
