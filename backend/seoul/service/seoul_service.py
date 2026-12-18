"""화면의 가중치 슬라이더 값으로 신규 CCTV 1,000대의 구별 배분안을 계산한다.

요청 하나에 SeoulService 하나를 만들고, 요청 값(가중치)은 프로퍼티로 받는다.
세터가 값을 검증하므로 잘못된 값은 계산 전에 ValueError가 된다.
"""
import pandas as pd

from seoul.service.comparison_chart_service import load_district_table

TOTAL_CCTV = 1_000
MIN_PER_DISTRICT = 10
MAX_PER_DISTRICT = 150


class SeoulService:
    def __init__(self) -> None:
        # 05의 실습용 기본 가중치(%)
        self._crime_rate_weight = 40
        self._cctv_shortage_weight = 30
        self._population_weight = 20
        self._arrest_gap_weight = 10

    @staticmethod
    def _check_weight(name: str, value: int) -> int:
        if isinstance(value, bool) or not isinstance(value, int) or not 0 <= value <= 100:
            raise ValueError(f"{name}은(는) 0~100 사이의 정수여야 합니다: {value!r}")
        return value

    @property
    def crime_rate_weight(self) -> int:
        """인구 대비 발생률 가중치"""
        return self._crime_rate_weight

    @crime_rate_weight.setter
    def crime_rate_weight(self, value: int) -> None:
        self._crime_rate_weight = self._check_weight("인구 대비 발생률 가중치", value)

    @property
    def cctv_shortage_weight(self) -> int:
        """CCTV 부족도 가중치"""
        return self._cctv_shortage_weight

    @cctv_shortage_weight.setter
    def cctv_shortage_weight(self, value: int) -> None:
        self._cctv_shortage_weight = self._check_weight("CCTV 부족도 가중치", value)

    @property
    def population_weight(self) -> int:
        """인구수 가중치"""
        return self._population_weight

    @population_weight.setter
    def population_weight(self, value: int) -> None:
        self._population_weight = self._check_weight("인구수 가중치", value)

    @property
    def arrest_gap_weight(self) -> int:
        """검거율 보완 필요도 가중치"""
        return self._arrest_gap_weight

    @arrest_gap_weight.setter
    def arrest_gap_weight(self, value: int) -> None:
        self._arrest_gap_weight = self._check_weight("검거율 보완 필요도 가중치", value)

    @property
    def weight_total(self) -> int:
        return (
            self._crime_rate_weight + self._cctv_shortage_weight
            + self._population_weight + self._arrest_gap_weight
        )

    def demand_scores(self) -> pd.Series:
        """구별 치안 수요 점수(0~1). 각 지표를 0~1로 맞춘 뒤 가중 평균한다."""
        if self.weight_total == 0:
            raise ValueError("가중치가 모두 0이면 점수를 계산할 수 없습니다.")
        table, _, _ = load_district_table()

        def scale(column: str) -> pd.Series:
            values = table[column]
            return (values - values.min()) / (values.max() - values.min())

        weighted = (
            self._crime_rate_weight * scale("발생률")
            + self._cctv_shortage_weight * (1 - scale("CCTV 밀도"))
            + self._population_weight * scale("인구")
            + self._arrest_gap_weight * (1 - scale("검거율"))
        )
        return (weighted / self.weight_total).sort_values(ascending=False)

    def allocate(self) -> list[dict[str, float | int | str]]:
        """08 기준: 모든 구에 10대씩 준 뒤 남은 대수를 점수가 높은 구부터 150대까지 채운다."""
        scores = self.demand_scores()
        remaining = TOTAL_CCTV - MIN_PER_DISTRICT * len(scores)
        result = []
        for district, score in scores.items():
            extra = min(MAX_PER_DISTRICT - MIN_PER_DISTRICT, remaining)
            remaining -= extra
            result.append({
                "district": str(district),
                "score": round(float(score), 4),
                "cctv": MIN_PER_DISTRICT + extra,
            })
        return result
