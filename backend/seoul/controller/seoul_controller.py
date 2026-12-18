from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from seoul.service.seoul_service import SeoulService

router = APIRouter()


class AllocationRequest(BaseModel):
    """화면의 슬라이더 4개 값(0~100)"""

    crime_rate_weight: int = Field(ge=0, le=100)
    cctv_shortage_weight: int = Field(ge=0, le=100)
    population_weight: int = Field(ge=0, le=100)
    arrest_gap_weight: int = Field(ge=0, le=100)


class DistrictAllocation(BaseModel):
    district: str
    score: float
    cctv: int


@router.post("/seoul/allocation")
def allocate(request: AllocationRequest) -> list[DistrictAllocation]:
    service = SeoulService()
    try:
        service.crime_rate_weight = request.crime_rate_weight
        service.cctv_shortage_weight = request.cctv_shortage_weight
        service.population_weight = request.population_weight
        service.arrest_gap_weight = request.arrest_gap_weight
        return [DistrictAllocation(**row) for row in service.allocate()]
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
