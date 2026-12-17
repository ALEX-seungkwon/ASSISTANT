from dataclasses import dataclass
from pathlib import Path

import pandas as pd

CCTV_PATH = Path(__file__).resolve().parents[1] / "data" / "cctv.xlsx"

HEADER_ROW = 2  # 엑셀 3행(순번, 구분, 2015년 ~ 2025년)
DISTRICT_COLUMN = "구분"
YEAR_COLUMN = "2025년"


@dataclass
class CctvModel:
    """자치구 한 곳의 2025년 CCTV 수."""

    district: str
    cctv_count: int

    @classmethod
    def from_excel(cls, path: str | Path = CCTV_PATH) -> list["CctvModel"]:
        """구별 2025년 CCTV 수를 읽는다. 합계('계') 행과 하단 주석 행은 제외한다."""
        df = pd.read_excel(
            path, header=HEADER_ROW, usecols=[DISTRICT_COLUMN, YEAR_COLUMN]
        )
        is_district = df[DISTRICT_COLUMN].str.endswith("구", na=False)
        return [
            cls(district=district, cctv_count=int(count))
            for district, count in df[is_district].itertuples(index=False)
        ]

    @classmethod
    def to_dataframe(cls, path: str | Path = CCTV_PATH) -> pd.DataFrame:
        """구별 CCTV 수를 district, cctv_count 두 컬럼의 DataFrame으로 반환한다."""
        return pd.DataFrame(cls.from_excel(path))


if __name__ == "__main__":
    print(CctvModel.to_dataframe().to_string(index=False))
