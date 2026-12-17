from dataclasses import dataclass
from pathlib import Path

import pandas as pd

CRIME_PATH = Path(__file__).resolve().parents[1] / "data" / "crime.csv"

YEAR_COLUMN = "기준년"
DISTRICT_COLUMN = "시군구"
COUNT_COLUMN = "발생(건)"


@dataclass
class CrimeModel:
    """자치구 한 곳의 특정 연도 범죄 발생 건수(5대 범죄 합산)."""

    district: str
    crime_count: int

    @classmethod
    def from_csv(
        cls, year: int, path: str | Path = CRIME_PATH
    ) -> list["CrimeModel"]:
        """해당 연도의 구별 범죄 발생 건수를 읽는다. 데이터에 없는 연도는 ValueError."""
        # 2행은 영문 컬럼명(yr, signgu, ...)이므로 건너뛴다.
        df = pd.read_csv(path, skiprows=[1], encoding="utf-8-sig")

        selected = df[
            (df[YEAR_COLUMN] == year)
            & df[DISTRICT_COLUMN].str.endswith("구", na=False)
        ]
        if selected.empty:
            years = sorted(df[YEAR_COLUMN].unique().tolist())
            raise ValueError(f"{year}년 데이터가 없습니다. 사용 가능한 연도: {years}")

        # 빈 발생 건수는 합산에서 제외된다.
        counts = selected.groupby(DISTRICT_COLUMN)[COUNT_COLUMN].sum()
        return [
            cls(district=district, crime_count=int(count))
            for district, count in counts.items()
        ]

    @classmethod
    def to_dataframe(
        cls, year: int, path: str | Path = CRIME_PATH
    ) -> pd.DataFrame:
        """구별 범죄 수를 district, crime_count 두 컬럼의 DataFrame으로 반환한다."""
        return pd.DataFrame(cls.from_csv(year, path))
