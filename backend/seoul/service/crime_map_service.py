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
# 우측 상단에서 고를 수 있는 지표. breaks가 없으면 5분위로 나눈다.
METRICS = {
    "범죄율": {"name": "인구 10만 명당 범죄 (2021)", "fmt": "{:,.0f}", "breaks": BREAKS,
            "desc": "인구 10만 명당 5대 범죄(살인, 강도, 강간·강제추행, 절도, 폭력) 발생 건수. 서울 전체 {total}건."},
    "범죄": {"name": "범죄 건수 (2021)", "fmt": "{:,.0f}", "breaks": [2401, 3001, 3601, 4201],
           "legend": ["2,400 이하", "2,401~3,000", "3,001~3,600", "3,601~4,200", "4,201 이상"],
           "desc": "5대 범죄 발생 건수."},
    # 범죄 건수 구간에 서울 전체 검거율(약 72%)을 곱해 100 단위로 맞춘 구간
    "검거": {"name": "검거 건수 (2021)", "fmt": "{:,.0f}", "breaks": [1801, 2201, 2601, 3001],
           "legend": ["1,800 이하", "1,801~2,200", "2,201~2,600", "2,601~3,000", "3,001 이상"],
           "desc": "5대 범죄 검거 건수."},
    "검거율": {"name": "검거율 (2021)", "fmt": "{:.1f}%", "breaks": [68, 72, 76, 80],
            "legend": ["68% 미만", "68~72%", "72~76%", "76~80%", "80% 이상"],
            "desc": "발생 건수 대비 검거 건수(%). 이전 해 사건의 검거가 포함되어 100%를 넘을 수 있습니다."},
    "cctv_count": {"name": "CCTV 수", "fmt": "{:,.0f}", "breaks": [3501, 4001, 4501, 5001],
                   "legend": ["3,500 이하", "3,501~4,000", "4,001~4,500", "4,501~5,000", "5,001 이상"],
                   "desc": "구별 CCTV 설치 대수."},
    "population": {"name": "인구 (2025)", "fmt": "{:,.0f}", "breaks": [280001, 350001, 420001, 490001],
                   "legend": ["280,000 이하", "280,001~350,000", "350,001~420,000",
                              "420,001~490,000", "490,001 이상"],
                   "desc": "2025년 주민 수."},
}
DEFAULT_METRIC = "범죄율"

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
    def _level(value: float, breaks: list[float]) -> int:
        return sum(value >= limit for limit in breaks)

    @staticmethod
    def _metric_info(df: pd.DataFrame) -> dict[str, dict]:
        """지표마다 구간 경계, 범례 문구, 설명을 정한다."""
        total = df["범죄"].sum() / df["population_2021"].sum() * 100_000
        info = {}
        for col, spec in METRICS.items():
            fmt = spec["fmt"].format
            breaks = spec.get("breaks") or [
                float(fmt(q).rstrip("%").replace(",", ""))  # 범례에 보이는 값으로 맞춘다
                for q in df[col].quantile([0.2, 0.4, 0.6, 0.8])
            ]
            legend = spec.get("legend") or [
                f"{fmt(breaks[0])} 미만",
                *(f"{fmt(a)}~{fmt(b)}" for a, b in zip(breaks, breaks[1:])),
                f"{fmt(breaks[-1])} 이상",
            ]
            info[col] = {
                "name": spec["name"], "breaks": breaks, "fmt": fmt, "legend": legend,
                "desc": spec["desc"].format(total=f"{total:,.0f}"),
            }
        return info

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

        info = self._metric_info(df)
        default = info[DEFAULT_METRIC]
        districts: dict[str, dict] = {}
        shapes, stations, labels = [], [], []
        for name, ring in rings.items():
            row = df.loc[name]
            points = [project(p[0], p[1]) for p in ring]
            x, y = self._centroid(points)
            dx, dy = LABEL_OFFSETS.get(name, (0, 0))
            x, y = x + dx, y + dy
            districts[name] = {
                col: [int(self._level(row[col], m["breaks"])), m["fmt"](row[col])]
                for col, m in info.items()
            }
            level, value = districts[name][DEFAULT_METRIC]
            tip = [
                name, f"범죄율 {row['범죄율']:,.1f}", f"범죄 {row['범죄']:,.0f}건",
                f"검거 {row['검거']:,.0f}건", f"검거율 {row['검거율']:.1f}%",
                f"CCTV {row['cctv_count']:,.0f}대",
                f"2021년 인구 {row['population_2021']:,.0f}명",
                f"2025년 인구 {row['population']:,.0f}명",
            ]
            path = "M" + "L".join(f"{px:.1f},{py:.1f}" for px, py in points) + "Z"
            shapes.append(
                f'<path class="gu l{level}" d="{path}" tabindex="0" role="img" data-gu="{escape(name)}" '
                f'aria-label="{escape(name)} {tip[1]}" data-tip="{escape("|".join(tip))}"/>'
            )
            labels.append(
                f'<text class="t{level}" x="{x:.1f}" y="{y:.1f}" data-gu="{escape(name)}">{escape(name)}'
                f'<tspan x="{x:.1f}" dy="17">{value}</tspan></text>'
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
            f'<li><i class="s{i}"></i><span>{label}</span></li>'
            for i, label in enumerate(default["legend"])
        )
        legend += '<li><i class="sp"></i>경찰서</li>'
        radios = "".join(
            f'<label><input type="radio" name="metric" value="{escape(col)}"'
            f'{" checked" if col == DEFAULT_METRIC else ""}> {escape(m["name"])}</label>'
            for col, m in info.items()
        )
        data = {
            "metrics": {c: {"legend": m["legend"], "desc": m["desc"]} for c, m in info.items()},
            "districts": districts,
        }
        return (
            TEMPLATE.replace("{{viewbox}}", f"-2 -2 {WIDTH + 4} {height + 4}")
            .replace("{{shapes}}", "".join(shapes))
            .replace("{{stations}}", "".join(stations))
            .replace("{{labels}}", "".join(labels))
            .replace("{{legend}}", legend)
            .replace("{{radios}}", radios)
            .replace("{{table}}", table)
            .replace("{{desc}}", escape(default["desc"]))
            .replace("{{data}}", json.dumps(data, ensure_ascii=False).replace("</", "<\\/"))
        )


TEMPLATE = """<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>서울시 구별 범죄 지표와 경찰서 위치</title>
<style>
:root{color-scheme:light dark;--bg:#fff;--ink:#191919;--ink2:#666;--line:#e7e7e7;
--c0:#f3a09c;--c1:#e87472;--c2:#d4474a;--c3:#a92a32;--c4:#6e121c;
--ps:#1b64be;--k0:#191919;--k1:#191919;--k2:#fff;--k3:#fff;--k4:#fff}
@media(prefers-color-scheme:dark){:root{--bg:#191919;--ink:#efefef;--ink2:#9c9c9c;--line:#303030;
--c0:#a92a32;--c1:#d4474a;--c2:#e87472;--c3:#f3a09c;--c4:#fbd9d6;
--ps:#257de0;--k0:#fff;--k1:#fff;--k2:#191919;--k3:#191919;--k4:#191919}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Malgun Gothic","Apple SD Gothic Neo",system-ui,sans-serif}
main{max-width:1200px;margin:auto;padding:28px 20px}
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
.map{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:16px;align-items:start}
.ctl{order:2;background:var(--bg);border:1px solid var(--line);border-radius:8px;
padding:8px 12px;font-size:13px;box-shadow:0 2px 10px #0002}
.ctl fieldset{border:0;padding:0 0 6px;margin:0 0 6px;border-bottom:1px solid var(--line)}
.ctl label{display:flex;align-items:center;gap:6px;padding:2px 0;cursor:pointer}
.ctl input{margin:0;accent-color:var(--ps)}
@media(max-width:720px){.map{grid-template-columns:1fr}.ctl{order:0}}
</style></head><body><main>
<h1>서울시 구별 범죄 지표와 경찰서 위치</h1>
<p><span id="desc">{{desc}}</span> 점은 서울의 경찰서 31곳입니다.</p>
<ul id="legend">{{legend}}</ul>
<div class="map">
<form class="ctl"><fieldset aria-label="지도에 표시할 지표">{{radios}}</fieldset>
<label><input type="checkbox" id="showps" checked> 경찰서 위치</label></form>
<svg viewBox="{{viewbox}}">{{shapes}}<g>{{labels}}</g><g id="stations">{{stations}}</g></svg>
</div>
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
const DATA={{data}};
function setMetric(key){const m=DATA.metrics[key];
document.getElementById("desc").textContent=m.desc;
document.querySelectorAll("#legend span").forEach((s,i)=>s.textContent=m.legend[i]);
document.querySelectorAll("path.gu").forEach(p=>p.setAttribute("class","gu l"+DATA.districts[p.dataset.gu][key][0]));
document.querySelectorAll("text[data-gu]").forEach(t=>{const [lv,val]=DATA.districts[t.dataset.gu][key];
t.setAttribute("class","t"+lv);t.querySelector("tspan").textContent=val})}
document.querySelectorAll("input[name=metric]").forEach(r=>r.addEventListener("change",()=>setMetric(r.value)));
const ps=document.getElementById("showps"),st=document.getElementById("stations");
ps.addEventListener("change",()=>{st.style.display=ps.checked?"":"none";hide()});
</script></body></html>
"""


if __name__ == "__main__":
    print(CrimeMapService().create_map())
