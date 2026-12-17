from dataclasses import dataclass
from pathlib import Path

import pandas as pd

POPULATION_PATH = Path(__file__).resolve().parents[1] / "data" / "population.csv"

YEAR = 2025
YEAR_COLUMN = "통계연도"
DISTRICT_COLUMN = "구명"
COUNT_COLUMN = "인구수"


@dataclass
class PopulationModel:
    """자치구 한 곳의 2025년 인구수."""

    district: str
    population: int

    @classmethod
    def from_csv(
        cls, path: str | Path = POPULATION_PATH
    ) -> list["PopulationModel"]:
        """구별 2025년 인구수를 읽는다. 합계('계') 행은 제외한다."""
        # 2행은 영문 컬럼명(stats_yr, sigungu_nm, ...)이므로 건너뛴다.
        df = pd.read_csv(path, skiprows=[1], encoding="utf-8-sig")

        selected = df.loc[
            (df[YEAR_COLUMN] == YEAR)
            & df[DISTRICT_COLUMN].str.endswith("구", na=False),
            [DISTRICT_COLUMN, COUNT_COLUMN],
        ]
        return [
            cls(district=district, population=int(count))
            for district, count in selected.itertuples(index=False)
        ]

    @classmethod
    def to_dataframe(cls, path: str | Path = POPULATION_PATH) -> pd.DataFrame:
        """구별 인구수를 district, population 두 컬럼의 DataFrame으로 반환한다."""
        return pd.DataFrame(cls.from_csv(path))


if __name__ == "__main__":
    print(PopulationModel.to_dataframe().to_string(index=False))
