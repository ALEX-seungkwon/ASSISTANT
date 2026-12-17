"""_merge.csv와 seoul.json으로 경찰서 위치가 표시된 구별 범죄율 지도(HTML)를 만든다.

실행: backend 폴더에서 `python -m seoul.service.crime_map_service`
"""
import json
import math
from html import escape
from pathlib import Path

import pandas as pd

DATA_DIR = Path(__file__).resolve().parents[1] / "data"
MERGE_PATH = DATA_DIR / "derived_data" / "_merge.csv"
GEO_PATH = DATA_DIR / "geo_data" / "seoul.json"
POLICE_PATH = DATA_DIR / "police_station.csv"
EXTRA_POLICE_PATH = DATA_DIR / "police_station_extra.csv"  # 한 구의 두 번째 경찰서
OUTPUT_PATH = DATA_DIR / "crime_rate_map.html"

WIDTH = 960
# 범죄율(인구 10만 명당 건수) 구간의 경계. 5단계로 나눈다.
BREAKS = [650, 750, 900, 1100]
LEGEND = ["650 미만", "650~750", "750~900", "900~1,100", "1,100 이상"]

# 이름표가 경계선이나 경찰서 점에 걸리는 구만 중심에서 옮기는 거리(x, y)
LABEL_OFFSETS = {
    "양천구": (-28, 17), "중구": (0, -8), "강북구": (-10, 8),
    "동작구": (8, -8), "서초구": (-30, 14), "금천구": (-13, -33),
    "송파구": (-26, -4), "노원구": (0, -16), "동대문구": (14, -6),
    "광진구": (15, -29), "성북구": (-18, 0), "강남구": (-16, 0),
}


class CrimeMapService:
    def create_map(self, output_path: str | Path = OUTPUT_PATH) -> Path:
        df = pd.read_csv(MERGE_PATH, encoding="utf-8-sig").set_index("district")
        police = pd.concat(
            pd.read_csv(path, encoding="utf-8-sig")
            for path in (POLICE_PATH, EXTRA_POLICE_PATH)
        )
        df["stations"] = police.groupby("district")["name"].agg(", ".join)
        features = json.loads(GEO_PATH.read_text(encoding="utf-8-sig"))["features"]
        names = {feature["properties"]["name"] for feature in features}
        if names != set(df.index):
            raise ValueError(f"지도와 데이터의 구 이름이 다릅니다: {names ^ set(df.index)}")

        html = self._render(df, features, police)
        output_path = Path(output_path)
        output_path.write_text(html, encoding="utf-8")
        return output_path

    @staticmethod
    def _level(rate: float) -> int:
        return sum(rate >= limit for limit in BREAKS)

    @staticmethod
    def _centroid(ring: list[tuple[float, float]]) -> tuple[float, float]:
        area = cx = cy = 0.0
        for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
            cross = x1 * y2 - x2 * y1
            area += cross
            cx += (x1 + x2) * cross
            cy += (y1 + y2) * cross
        return cx / (3 * area), cy / (3 * area)

    def _render(
        self, df: pd.DataFrame, features: list[dict], police: pd.DataFrame
    ) -> str:
        rings = {f["properties"]["name"]: f["geometry"]["coordinates"][0] for f in features}
        lngs = [p[0] for ring in rings.values() for p in ring]
        lats = [p[1] for ring in rings.values() for p in ring]
        # 위도에 따라 경도 1도의 실제 길이가 줄어드는 것을 보정한다.
        shrink = math.cos(math.radians((min(lats) + max(lats)) / 2))
        scale = WIDTH / ((max(lngs) - min(lngs)) * shrink)
        height = math.ceil((max(lats) - min(lats)) * scale)

        def project(lng: float, lat: float) -> tuple[float, float]:
            return (lng - min(lngs)) * shrink * scale, (max(lats) - lat) * scale

        shapes, stations, labels = [], [], []
        for name, ring in rings.items():
            row = df.loc[name]
            points = [project(p[0], p[1]) for p in ring]
            x, y = self._centroid(points)
            dx, dy = LABEL_OFFSETS.get(name, (0, 0))
            x, y = x + dx, y + dy
            level = self._level(row["범죄율"])
            tip = [
                name, f"범죄율 {row['범죄율']:,.1f}", f"범죄 {row['범죄']:,.0f}건",
                f"검거율 {row['검거율']:.1f}%",
                f"2021년 인구 {row['population_2021']:,.0f}명",
            ]
            path = "M" + "L".join(f"{px:.1f},{py:.1f}" for px, py in points) + "Z"
            shapes.append(
                f'<path class="gu l{level}" d="{path}" tabindex="0" role="img" '
                f'aria-label="{escape(name)} {tip[1]}" data-tip="{escape("|".join(tip))}"/>'
            )
            labels.append(
                f'<text class="t{level}" x="{x:.1f}" y="{y:.1f}">{escape(name)}'
                f'<tspan x="{x:.1f}" dy="17">{row["범죄율"]:,.0f}</tspan></text>'
            )

        for row in police.to_dict("records"):
            sx, sy = project(row["lng"], row["lat"])
            station = f"{row['name']}|{row['address']}"
            # 바깥의 투명한 원은 마우스로 가리키기 쉽게 하는 영역이다.
            stations.append(
                f'<g class="ps" tabindex="0" role="img" '
                f'aria-label="{escape(station.replace("|", " "))}" data-tip="{escape(station)}">'
                f'<circle class="hit" cx="{sx:.1f}" cy="{sy:.1f}" r="12"/>'
                f'<circle class="dot" cx="{sx:.1f}" cy="{sy:.1f}" r="6"/></g>'
            )

        table = "".join(
            f"<tr><td>{escape(name)}</td><td>{r['범죄율']:,.2f}</td><td>{r['범죄']:,.0f}</td>"
            f"<td>{r['검거율']:.2f}</td><td>{r['population_2021']:,.0f}</td>"
            f"<td>{escape(r['stations'])}</td></tr>"
            for name, r in df.sort_values("범죄율", ascending=False).iterrows()
        )
        legend = "".join(
            f'<li><i class="s{i}"></i>{label}</li>' for i, label in enumerate(LEGEND)
        )
        legend += '<li><i class="sp"></i>경찰서</li>'
        total = df["범죄"].sum() / df["population_2021"].sum() * 100_000
        return (
            TEMPLATE.replace("{{viewbox}}", f"-2 -2 {WIDTH + 4} {height + 4}")
            .replace("{{shapes}}", "".join(shapes))
            .replace("{{stations}}", "".join(stations))
            .replace("{{labels}}", "".join(labels))
            .replace("{{legend}}", legend)
            .replace("{{table}}", table)
            .replace("{{total}}", f"{total:,.0f}")
        )


TEMPLATE = """<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>서울시 구별 범죄율과 경찰서 위치 (2021년)</title>
<style>
:root{color-scheme:light dark;--bg:#fff;--ink:#191919;--ink2:#666;--line:#e7e7e7;
--c0:#84b9f3;--c1:#519ced;--c2:#257de0;--c3:#1b64be;--c4:#0e3d7e;
--ps:#f47230;--k0:#191919;--k1:#191919;--k2:#fff;--k3:#fff;--k4:#fff}
@media(prefers-color-scheme:dark){:root{--bg:#191919;--ink:#efefef;--ink2:#9c9c9c;--line:#303030;
--c0:#1757ac;--c1:#257de0;--c2:#519ced;--c3:#84b9f3;--c4:#cce3fd;
--ps:#e76624;--k0:#fff;--k1:#fff;--k2:#191919;--k3:#191919;--k4:#191919}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Malgun Gothic","Apple SD Gothic Neo",system-ui,sans-serif}
main{max-width:960px;margin:auto;padding:28px 20px}
h1{font-size:24px;margin:0 0 6px}p{color:var(--ink2);margin:0 0 16px;line-height:1.6;font-size:14px}
ul{display:flex;flex-wrap:wrap;gap:8px 18px;list-style:none;padding:0;margin:0 0 14px;font-size:13px;color:var(--ink2)}
li{display:flex;align-items:center;gap:6px}i{width:18px;height:12px;border-radius:2px}
.s0{background:var(--c0)}.s1{background:var(--c1)}.s2{background:var(--c2)}.s3{background:var(--c3)}.s4{background:var(--c4)}
.sp{width:12px;border-radius:50%;background:var(--ps)}
.hit{fill:transparent}.dot{fill:var(--ps);stroke:var(--bg);stroke-width:2}.ps{outline:none}
.ps:hover .dot,.ps:focus .dot{stroke:var(--ink);stroke-width:3}
svg{width:100%;height:auto;display:block}
.gu{stroke:var(--bg);stroke-width:2;stroke-linejoin:round;outline:none}
.gu:hover,.gu:focus{stroke:var(--ink);stroke-width:3}
.l0{fill:var(--c0)}.l1{fill:var(--c1)}.l2{fill:var(--c2)}.l3{fill:var(--c3)}.l4{fill:var(--c4)}
text{font-size:15px;font-weight:600;text-anchor:middle;pointer-events:none}tspan{font-weight:400;font-size:14px}
.t0{fill:var(--k0)}.t1{fill:var(--k1)}.t2{fill:var(--k2)}.t3{fill:var(--k3)}.t4{fill:var(--k4)}
#tip{position:fixed;display:none;pointer-events:none;background:var(--bg);color:var(--ink);border:1px solid var(--line);
border-radius:6px;padding:10px 12px;font-size:13px;line-height:1.7;box-shadow:0 4px 16px #0003;white-space:pre}
details{margin-top:20px;font-size:14px}summary{cursor:pointer}
table{border-collapse:collapse;width:100%;margin-top:10px;font-variant-numeric:tabular-nums}
th,td{padding:6px 8px;border-bottom:1px solid var(--line);text-align:right}th:first-child,td:first-child{text-align:left}
.note{margin-top:16px;font-size:13px}
</style></head><body><main>
<h1>서울시 구별 범죄율과 경찰서 위치 (2021년)</h1>
<p>인구 10만 명당 5대 범죄(살인, 강도, 강간·강제추행, 절도, 폭력) 발생 건수. 서울 전체 {{total}}건. 점은 서울의 경찰서 31곳입니다.</p>
<ul>{{legend}}</ul>
<svg viewBox="{{viewbox}}">{{shapes}}<g>{{labels}}</g>{{stations}}</svg>
<p class="note">분모는 2021년 주민 수입니다. 중구와 종로구처럼 주민보다 유동 인구가 많은 곳은 범죄율이 실제 위험도보다 높게 보일 수 있습니다.</p>
<details><summary>표로 보기</summary><table><thead><tr><th>자치구</th><th>범죄율</th><th>범죄(건)</th><th>검거율(%)</th><th>2021년 인구</th><th>경찰서</th></tr></thead><tbody>{{table}}</tbody></table></details>
</main><div id="tip"></div>
<script>
const tip=document.getElementById("tip");
function show(el,x,y){tip.textContent=el.dataset.tip.split("|").join("\\n");tip.style.display="block";
tip.style.left=Math.max(8,Math.min(x+14,innerWidth-tip.offsetWidth-8))+"px";
tip.style.top=Math.max(8,Math.min(y+14,innerHeight-tip.offsetHeight-8))+"px"}
const hide=()=>tip.style.display="none";
document.querySelectorAll(".gu,.ps").forEach(el=>{
el.addEventListener("pointermove",e=>show(el,e.clientX,e.clientY));el.addEventListener("pointerleave",hide);
el.addEventListener("focus",()=>{const b=el.getBoundingClientRect();show(el,b.x+b.width/2,b.y+b.height/2)});
el.addEventListener("blur",hide)});
</script></body></html>
"""


if __name__ == "__main__":
    print(CrimeMapService().create_map())
