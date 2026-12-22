import os
from pathlib import Path
import re
import resend
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv(dotenv_path=Path(__file__).resolve().parent / ".env")

if __package__:
    from .spokes.workspace.titanic.adapter.inbound.api.v1.router.titanic_router import router as titanic_router
    from .spokes.workspace.seoul.adapter.inbound.api.v1.router.map_router import router as seoul_map_router
    from .spokes.workspace.seoul.adapter.inbound.api.v1.router.seoul_router import router as seoul_allocation_router

    def require_login(request: Request) -> None:
        # 패키지 실행에서는 로그인 라우터가 없으므로 메일 발송을 막는다.
        raise HTTPException(status_code=503, detail="로그인을 확인할 수 없어 메일을 보낼 수 없습니다.")
else:
    from backend.spokes.workspace.titanic.adapter.inbound.api.v1.router.titanic_router import router as titanic_router
    from backend.spokes.workspace.seoul.adapter.inbound.api.v1.router.map_router import router as seoul_map_router
    from backend.spokes.workspace.seoul.adapter.inbound.api.v1.router.seoul_router import router as seoul_allocation_router
    from backend.spokes.launcher.feature.controller.feature_controller import router as feature_router
    from backend.shared.auth.login.controller.login_controller import router as login_router
    from backend.shared.auth.login.controller.login_controller import me as require_login

app = FastAPI()
app.include_router(titanic_router)
app.include_router(seoul_map_router)
app.include_router(seoul_allocation_router)
if not __package__:
    app.include_router(feature_router)
    app.include_router(login_router)
FRONTEND_ORIGINS = ["http://127.0.0.1:5173", "http://localhost:5173", "https://alexseungkwon.cloud", "https://www.alexseungkwon.cloud"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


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
