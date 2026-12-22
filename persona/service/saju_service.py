import csv
import json
from functools import cache
from pathlib import Path

from ..model.saju_model import Analysis, Birth

DATA = Path(__file__).resolve().parents[1] / "data"
TERMS = json.loads((DATA / "solar_terms_kst.json").read_text(encoding="utf-8"))
STEMS = "甲乙丙丁戊己庚辛壬癸"
BRANCHES = "子丑寅卯辰巳午未申酉戌亥"
BRANCH_ELEMENTS = (4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4)
STARS = (("비견", "겁재"), ("식신", "상관"), ("편재", "정재"),
         ("편관", "정관"), ("편인", "정인"))


@cache
def day_pillars():
    with (DATA / "lunar_calendar_1970_2020.csv").open(encoding="utf-8-sig") as file:
        return {
            f"{row['solYear']}-{row['solMonth']}-{row['solDay']}": row["lunIljin"][-3:-1]
            for row in csv.DictReader(file)
        }


def star(day: int, other: int) -> str:
    return STARS[(other // 2 - day // 2) % 5][(other - day) % 2]


def analyze(birth: Birth) -> Analysis:
    date = birth.date
    term = TERMS[str(date.year)][date.month - 1]
    before_term = f"{date}T{birth.time}:00" < term
    # 입춘부터 인월을 0으로 세고, 절입 전에는 직전 달에 속한다.
    year, month = divmod(date.year * 12 + date.month - 2 - before_term, 12)
    year_stem = (year - 4) % 10
    month_stem = (year_stem * 2 + 2 + month) % 10
    day = day_pillars()[date.isoformat()]
    day_stem = STEMS.index(day[0])
    hour_branch = ((int(birth.time[:2]) + 1) // 2) % 12
    hour_stem = (day_stem * 2 + hour_branch) % 10
    pillars = [
        STEMS[year_stem] + BRANCHES[(year - 4) % 12],
        STEMS[month_stem] + BRANCHES[(month + 2) % 12],
        day,
        STEMS[hour_stem] + BRANCHES[hour_branch],
    ]
    counts = [0] * 5
    for stem, branch in pillars:
        counts[STEMS.index(stem) // 2] += 1
        counts[BRANCH_ELEMENTS[BRANCHES.index(branch)]] += 1
    return Analysis(
        date=date, time=birth.time, pillars=pillars, counts=counts,
        stem=f"{'갑을병정무기경신임계'[day_stem]}{'목화토금수'[day_stem // 2]}({day[0]})",
        stars=" · ".join("일간" if i == 2 else star(day_stem, STEMS.index(p[0]))
                         for i, p in enumerate(pillars)),
        annual=f"{star(day_stem, 3)} · {star(day_stem, 5)}",  # 정미년 丁과 未의 본기 己
        focus="올해 시도하고 싶은 작은 변화를 하나 적어 보세요.",
    )