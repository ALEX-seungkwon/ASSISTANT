"""09 화면에 쓰는 구별 치안 수요 점수 지도(PNG)를 그린다.

05의 기본 가중치로 SeoulService가 계산한 점수를 seoul.json 경계 위에 칠한다.
실행: backend 폴더에서 `python -m seoul.service.demand_map_service`
결과: frontend/assets/seoul-09/demand-map.png
"""
import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap, Normalize
from matplotlib.patches import Polygon

from seoul.service.seoul_service import SeoulService

GEO_PATH = Path(__file__).resolve().parents[1] / "data" / "geo_data" / "seoul.json"
OUTPUT_PATH = Path(__file__).resolve().parents[3] / "frontend" / "assets" / "seoul-09" / "demand-map.png"
# 낮은 점수는 어두운 남색, 높은 점수는 밝은 파랑
CMAP = LinearSegmentedColormap.from_list("demand", ["#0f1f33", "#2c5a8c", "#4ea3f1"])


def main() -> None:
    plt.rcParams["font.family"] = "Malgun Gothic"
    plt.rcParams["axes.unicode_minus"] = False

    scores = SeoulService().demand_scores()
    features = json.loads(GEO_PATH.read_text(encoding="utf-8-sig"))["features"]
    norm = Normalize(scores.min(), scores.max())

    fig, ax = plt.subplots(figsize=(8, 6.4))
    ax.set_facecolor("#e5e5e5")
    for feature in features:
        name = feature["properties"]["name"]
        ring = feature["geometry"]["coordinates"][0]
        ax.add_patch(Polygon(ring, closed=True, facecolor=CMAP(norm(scores[name])),
                             edgecolor="white", linewidth=0.6))
    lngs = [p[0] for f in features for p in f["geometry"]["coordinates"][0]]
    lats = [p[1] for f in features for p in f["geometry"]["coordinates"][0]]
    ax.set_xlim(min(lngs) - 0.03, max(lngs) + 0.03)
    ax.set_ylim(min(lats) - 0.02, max(lats) + 0.02)
    ax.set_aspect(1 / 0.79)  # 서울 위도에서 경도 1도는 위도 1도의 약 0.79배
    ax.grid(color="white", linewidth=0.8)
    ax.set_axisbelow(True)
    ax.set_xlabel("경도")
    ax.set_ylabel("위도")
    for side in ax.spines.values():
        side.set_visible(False)

    bar = fig.colorbar(plt.cm.ScalarMappable(norm=norm, cmap=CMAP), ax=ax, shrink=0.4)
    bar.set_ticks([scores.min(), scores.max()], labels=[f"{scores.min():.2f}", f"{scores.max():.2f}"])
    bar.set_label("치안 수요 점수")
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(OUTPUT_PATH, dpi=150, bbox_inches="tight")
    plt.close(fig)
    print(OUTPUT_PATH)


if __name__ == "__main__":
    main()
