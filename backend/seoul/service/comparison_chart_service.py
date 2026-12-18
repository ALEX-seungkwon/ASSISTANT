"""05 자치구별 지표 비교 화면에 쓰는 그래프(PNG)를 2021년 원본 자료로 그린다.

실행: backend 폴더에서 `python -m seoul.service.comparison_chart_service`
결과: frontend/assets/seoul-05/ 아래 PNG 파일
"""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns

DATA_DIR = Path(__file__).resolve().parents[1] / "data"
OUTPUT_DIR = Path(__file__).resolve().parents[3] / "frontend" / "assets" / "seoul-05"
YEAR = 2021
TYPES = ["강간·강제추행", "강도", "살인", "절도", "폭력"]
COLOR = "#4c72b0"
AXIS_LABELS = {
    "발생": "발생 (건)", "CCTV": "CCTV (대)", "인구": "인구 (명)", "검거율": "검거율 (%)",
    "CCTV 밀도": "CCTV 밀도 (인구 1천 명당 대)", "발생률": "발생률 (인구 1만 명당 건)",
}


def load_district_table() -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    """(구별 합계 표, 유형별 발생 건수, 유형별 검거 건수)를 돌려준다."""
    crime = pd.read_csv(DATA_DIR / "crime.csv", skiprows=[1], encoding="utf-8-sig")
    for col in ("기준년", "발생(건)", "검거(건)"):
        crime[col] = pd.to_numeric(crime[col], errors="coerce")
    crime = crime[(crime["기준년"] == YEAR) & crime["시군구"].str.endswith("구")]
    occur = crime.pivot(index="시군구", columns="범죄별", values="발생(건)")[TYPES]
    arrest = crime.pivot(index="시군구", columns="범죄별", values="검거(건)")[TYPES]

    cctv = pd.read_excel(DATA_DIR / "cctv.xlsx", header=2)
    cctv = cctv[cctv["구분"].astype(str).str.endswith("구")].set_index("구분")[f"{YEAR}년"]

    pop = pd.read_csv(DATA_DIR / "population.csv", skiprows=[1], encoding="utf-8-sig")
    pop["통계연도"] = pd.to_numeric(pop["통계연도"])
    pop = pop[(pop["통계연도"] == YEAR) & pop["구명"].str.endswith("구")].set_index("구명")["인구수"]

    table = pd.DataFrame({
        "발생": occur.sum(axis=1),
        "검거": arrest.sum(axis=1),
        "CCTV": cctv.astype(float),
        "인구": pd.to_numeric(pop),
    })
    if len(table.dropna()) != 25:
        raise ValueError("25개 구가 모두 병합되지 않았습니다.")
    table["검거율"] = table["검거"] / table["발생"] * 100
    table["발생률"] = table["발생"] / table["인구"] * 10_000
    table["CCTV 밀도"] = table["CCTV"] / table["인구"] * 1_000
    return table, occur, arrest


def _annotate_r(ax: plt.Axes, x: pd.Series, y: pd.Series) -> None:
    ax.text(0.04, 0.95, f"r = {x.corr(y):+.2f}", transform=ax.transAxes, va="top", fontsize=10)


def regplot_pair(table: pd.DataFrame, pairs: list[tuple[str, str]], path: Path) -> None:
    fig, axes = plt.subplots(1, len(pairs), figsize=(5 * len(pairs), 4.2))
    for ax, (x, y) in zip(axes, pairs):
        sns.regplot(data=table, x=x, y=y, ax=ax, color=COLOR, scatter_kws={"s": 28})
        _annotate_r(ax, table[x], table[y])
        ax.set_xlabel(AXIS_LABELS[x])
        ax.set_ylabel(AXIS_LABELS[y])
    fig.tight_layout()
    fig.savefig(path, dpi=150)
    plt.close(fig)


def pairplot_index(index: pd.DataFrame, path: Path) -> None:
    """sns.pairplot은 대각선 히스토그램이 행의 y축을 공유하므로 직접 3×3으로 그린다."""
    cols = ["강도", "살인", "폭력"]
    fig, axes = plt.subplots(3, 3, figsize=(9, 9))
    for i, y in enumerate(cols):
        for j, x in enumerate(cols):
            ax = axes[i][j]
            if i == j:
                sns.histplot(index[x], ax=ax, color=COLOR)
                ax.set_ylabel("자치구 수")
            else:
                sns.regplot(x=index[x], y=index[y], ax=ax, color=COLOR, scatter_kws={"s": 22})
                _annotate_r(ax, index[x], index[y])
    fig.tight_layout()
    fig.savefig(path, dpi=150)
    plt.close(fig)


def heatmap(data: pd.DataFrame, path: Path, vmax: float, label: str) -> None:
    fig, ax = plt.subplots(figsize=(7, 10))
    sns.heatmap(
        data, ax=ax, annot=True, fmt=".1f" if vmax > 1 else ".2f", cmap="rocket",
        vmin=0, vmax=vmax, linewidths=0.5, linecolor="white", cbar_kws={"label": label},
    )
    ax.set_xlabel("")
    ax.set_ylabel("")
    fig.tight_layout()
    fig.savefig(path, dpi=150)
    plt.close(fig)


def main() -> None:
    plt.rcParams["font.family"] = "Malgun Gothic"
    plt.rcParams["axes.unicode_minus"] = False
    sns.set_theme(style="ticks", font="Malgun Gothic", rc={"axes.unicode_minus": False})
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    table, occur, arrest = load_district_table()
    index = occur / occur.max()

    pairplot_index(index, OUTPUT_DIR / "crime-types.png")
    regplot_pair(table, [("인구", "발생"), ("CCTV", "발생")], OUTPUT_DIR / "occurrence.png")
    regplot_pair(table, [("인구", "검거율"), ("CCTV", "검거율")], OUTPUT_DIR / "arrest-rate.png")
    regplot_pair(table, [("CCTV", "발생"), ("CCTV 밀도", "발생률")], OUTPUT_DIR / "per-capita.png")

    order = table["검거율"].sort_values(ascending=False).index
    heatmap((arrest / occur * 100).loc[order], OUTPUT_DIR / "heatmap-arrest.png", 100, "검거율 (%)")
    order = index.mean(axis=1).sort_values(ascending=False).index
    heatmap(index.loc[order], OUTPUT_DIR / "heatmap-index.png", 1, "발생 지수")

    print("강도-폭력 r", round(index["강도"].corr(index["폭력"]), 2))
    for x, y in [("인구", "발생"), ("CCTV", "발생"), ("인구", "검거율"), ("CCTV", "검거율"),
                 ("CCTV 밀도", "발생률")]:
        print(f"{x}-{y} r", round(table[x].corr(table[y]), 2))
    print("종로 강간", occur.loc["종로구", "강간·강제추행"], arrest.loc["종로구", "강간·강제추행"])
    print(OUTPUT_DIR)


if __name__ == "__main__":
    main()
