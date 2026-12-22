from datetime import date as Date
from typing import Literal

from pydantic import BaseModel, Field

class Birth(BaseModel):
    date: Date = Field(strict=False, ge=Date(1970, 1, 1), le=Date(2020, 12, 31))
    time: str = Field(pattern=r"^([01][0-9]|2[0-3]):[0-5][0-9]$")


class Analysis(Birth):
    pillars: list[str]
    counts: list[int]
    stem: str
    stars: str
    annual: str
    focus: str


class ReportRequest(Birth):
    fictional_adult_practice: Literal[True]


class Report(BaseModel):
    overview: str
    career: str
    money: str
    relationships: str
    monthly: list[str] = Field(min_length=12, max_length=12)