from fastapi import APIRouter
from pydantic import BaseModel

from titanic.model import Passenger
from titanic.service.titanic_service import TitanicService

router = APIRouter()


class TitanicSummary(BaseModel):
    training_count: int
    test_count: int
    survivor_count: int
    survival_rate: float


@router.get("/titanic")
def get_titanic() -> TitanicSummary:
    summary = TitanicService().extract_train_data()
    return TitanicSummary(
        training_count=summary["training_count"],
        test_count=summary["test_count"],
        survivor_count=summary["survivor_count"],
        survival_rate=summary["train_survival_rate"],
    )

@router.get("/titanic/train", response_model=list[Passenger])
def get_train_passengers():
    return TitanicService().get_train_passengers()
@router.get("/titanic/test", response_model=list[Passenger])
def get_test_passengers():
    return TitanicService().get_test_passengers()
@router.get("/titanic/survivors", response_model=list[Passenger])
def get_survivors():
    return TitanicService().get_survivors()


