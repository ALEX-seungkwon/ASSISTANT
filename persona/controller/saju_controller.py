from fastapi import APIRouter

from ..model.saju_model import Analysis, Birth, Report, ReportRequest
from ..service.gemini import generate
from ..service.saju_service import analyze

router = APIRouter(prefix="/saju")


@router.post("/analyze")
def analyze_birth(birth: Birth) -> Analysis:
    return analyze(birth)


@router.post("/report")
def report(birth: ReportRequest) -> Report | None:
    result = analyze(birth)
    return generate(
        "가상 인물의 2027년 자기 탐색 실습입니다. 미래를 단정하거나 투자 조언을 하지 말고 "
        "총운, 직업, 재물, 인간관계와 1~12월별 행동 제안을 각각 한국어 한 문장으로 쓰세요. "
        f"목화토금수 순서의 개수 {result.counts}, 천간 십성 {result.stars}, 세운 {result.annual}.",
        Report,
    )