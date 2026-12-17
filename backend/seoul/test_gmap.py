"""Google API를 호출하지 않고 모의 응답으로 검증한다.

실행: backend 폴더에서 `python -m pytest seoul/test_gmap.py -v`
"""
import httpx
import pytest

from seoul.model.cctv_model import CctvModel
from seoul.service import gmap_service
from seoul.service.gmap_service import (
    API_KEY_NAME, POLICE_STATIONS, SEARCH_ADDRESSES, GmapService, _display_width,
)


def make_service(handler):
    return GmapService(httpx.Client(transport=httpx.MockTransport(handler)))


def ok(lat=37.5599039, lng=126.9794911, address="대한민국 서울특별시 중구 퇴계로 67"):
    result = {
        "geometry": {"location": {"lat": lat, "lng": lng}},
        "formatted_address": address,
    }
    return httpx.Response(200, json={"status": "OK", "results": [result]})


@pytest.fixture(autouse=True)
def api_key(monkeypatch, tmp_path):
    monkeypatch.setattr(gmap_service, "ENV_PATH", tmp_path / ".env")
    monkeypatch.setenv(API_KEY_NAME, "test-key")


class TestGmap:
    def test_has_one_station_per_district(self):
        districts = [model.district for model in CctvModel.from_excel()]
        assert list(POLICE_STATIONS) == sorted(districts)
        assert len(set(POLICE_STATIONS.values())) == 25
        assert POLICE_STATIONS["중구"] == "서울중부경찰서"

    def test_prints_table(self, capsys):
        queries = []

        def handler(request):
            queries.append(request.url.params["address"])
            assert request.url.params["key"] == "test-key"
            return ok(lat=37.55990389999999)

        stations = make_service(handler).extract_police_station()

        assert queries == [
            SEARCH_ADDRESSES.get(district, name)
            for district, name in POLICE_STATIONS.items()
        ]
        assert stations[-2] == {
            "district": "중구", "name": "서울중부경찰서",
            "lat": 37.5599039, "lng": 126.9794911, "address": "중구 퇴계로 67",
        }
        lines = capsys.readouterr().out.splitlines()
        assert len(lines) == 53  # 내용 26줄(제목 포함) + 구분선 27줄
        assert len({_display_width(line) for line in lines}) == 1  # 세로줄 정렬
        cells = [cell.strip() for cell in lines[-4].strip("│").split("│")]
        assert cells == ["중구", "서울중부경찰서", "37.5599039", "126.9794911", "중구 퇴계로 67"]

    def test_marks_station_without_result(self, capsys):
        def handler(request):
            if request.url.params["address"] == "서울종로경찰서":
                return httpx.Response(200, json={"status": "ZERO_RESULTS", "results": []})
            return ok()

        stations = make_service(handler).extract_police_station()

        assert len(stations) == 24
        assert "검색 결과 없음" in capsys.readouterr().out

    @pytest.mark.parametrize("response, message", [
        (httpx.Response(200, json={"status": "REQUEST_DENIED", "results": []}), "REQUEST_DENIED"),
        (httpx.Response(500), "HTTP 500"),
    ])
    def test_api_error_does_not_expose_key(self, response, message):
        with pytest.raises(RuntimeError, match=message) as error:
            make_service(lambda request: response).extract_police_station()
        assert "test-key" not in str(error.value)

    def test_requires_api_key(self, monkeypatch):
        monkeypatch.delenv(API_KEY_NAME)
        with pytest.raises(RuntimeError, match=API_KEY_NAME):
            make_service(lambda request: ok()).extract_police_station()
