import os
import unicodedata
from pathlib import Path

import httpx
from dotenv import load_dotenv

ENV_PATH = Path(__file__).resolve().parents[2] / ".env"
API_KEY_NAME = "GOOGLE_MAPS_API_KEY"
GEOCODE_URL = "https://maps.googleapis.com/maps/api/geocode/json"

# 자치구별 대표 경찰서. 중구만 구 이름과 경찰서 이름이 다르다.
DISTRICTS = [
    "강남구", "강동구", "강북구", "강서구", "관악구", "광진구", "구로구",
    "금천구", "노원구", "도봉구", "동대문구", "동작구", "마포구", "서대문구",
    "서초구", "성동구", "성북구", "송파구", "양천구", "영등포구", "용산구",
    "은평구", "종로구", "중구", "중랑구",
]
POLICE_STATIONS = {
    district: f"서울{'중부' if district == '중구' else district[:-1]}경찰서"
    for district in DISTRICTS
}

# 한 구에 경찰서가 두 곳인 경우의 나머지 경찰서
EXTRA_POLICE_STATIONS = {
    "강남구": "서울수서경찰서", "서초구": "서울방배경찰서", "성북구": "서울종암경찰서",
    "은평구": "서울서부경찰서", "종로구": "서울혜화경찰서", "중구": "서울남대문경찰서",
}

# 이름으로 검색하면 같은 이름의 버스 정류장이 나오는 경찰서는 도로명주소로 검색한다.
SEARCH_ADDRESSES = {
    "강북구": "서울특별시 강북구 오패산로 406",
    "노원구": "서울특별시 노원구 노원로 283",
}

TABLE_HEADER = ["자치구", "경찰서", "위도", "경도", "주소"]


def _display_width(text: str) -> int:
    """터미널에서 차지하는 칸 수. 한글은 2칸이다."""
    return sum(2 if unicodedata.east_asian_width(c) in "WF" else 1 for c in text)


def format_table(header: list[str], rows: list[list[str]]) -> str:
    """행마다 구분선이 있는 표를 만든다."""
    lines = [header, *rows]
    widths = [max(map(_display_width, column)) for column in zip(*lines)]

    def border(left: str, middle: str, right: str) -> str:
        return left + middle.join("─" * (width + 2) for width in widths) + right

    def render(row: list[str]) -> str:
        cells = (
            f" {cell}{' ' * (width - _display_width(cell))} "
            for cell, width in zip(row, widths)
        )
        return "│" + "│".join(cells) + "│"

    separator = "\n" + border("├", "┼", "┤") + "\n"
    return "\n".join([
        border("┌", "┬", "┐"),
        separator.join(render(row) for row in lines),
        border("└", "┴", "┘"),
    ])


class GmapService:
    def __init__(self, client: httpx.Client | None = None):
        self.client = client or httpx.Client(timeout=10)

    def extract_police_station(
        self, targets: dict[str, str] = POLICE_STATIONS
    ) -> list[dict]:  # 경찰서 위치 좌표 추출
        """구별 경찰서의 좌표와 주소를 터미널에 표로 출력하고 목록으로 반환한다."""
        load_dotenv(ENV_PATH)
        api_key = os.getenv(API_KEY_NAME)
        if not api_key:
            raise RuntimeError(f"{ENV_PATH}에 {API_KEY_NAME}를 설정하세요.")

        stations = []
        rows = []
        for district, name in targets.items():
            result = self._geocode(SEARCH_ADDRESSES.get(district, name), api_key)
            if result is None:
                rows.append([district, name, "-", "-", "검색 결과 없음"])
                continue
            location = result["geometry"]["location"]
            station = {
                "district": district,
                "name": name,
                "lat": round(location["lat"], 7),
                "lng": round(location["lng"], 7),
                "address": self._shorten_address(result["formatted_address"]),
            }
            stations.append(station)
            rows.append([str(value) for value in station.values()])

        print(format_table(TABLE_HEADER, rows))
        return stations

    @staticmethod
    def _shorten_address(address: str) -> str:
        """'대한민국 서울특별시 중구 퇴계로 67' -> '중구 퇴계로 67'"""
        return address.removeprefix("대한민국 ").removeprefix("서울특별시 ")

    def _geocode(self, query: str, api_key: str) -> dict | None:
        response = self.client.get(
            GEOCODE_URL,
            params={
                "address": query, "language": "ko", "region": "kr", "key": api_key,
            },
        )
        # raise_for_status()는 오류 메시지에 API 키가 포함된 URL을 남기므로 쓰지 않는다.
        if response.status_code != 200:
            raise RuntimeError(f"Geocoding 요청 실패: HTTP {response.status_code}")

        # 키 오류나 한도 초과도 HTTP 200으로 오므로 본문의 status를 확인한다.
        data = response.json()
        if data["status"] == "ZERO_RESULTS":
            return None
        if data["status"] != "OK":
            raise RuntimeError(
                f"Geocoding 요청 실패: {data['status']} {data.get('error_message', '')}"
            )
        return data["results"][0]


if __name__ == "__main__":
    GmapService().extract_police_station()
