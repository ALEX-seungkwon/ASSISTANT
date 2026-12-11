from fastapi import APIRouter
from pydantic import BaseModel
router = APIRouter()
class TitanicSummary(BaseModel):
    training_count : int
    test_count : int
    survivor_count : int
    survival_rate : float
@router.get("/titanic")
async def get_titanic() -> TitanicSummary :
    return TitanicSummary(
        training_count=0,
        test_count=0,
        survivor_count=0,
        survival_rate=0.0
    )