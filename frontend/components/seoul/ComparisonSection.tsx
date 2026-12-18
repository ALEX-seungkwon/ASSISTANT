import { useState } from "react";
import { cn } from "@/lib/utils";
import { AllocationSimulator } from "./AllocationSimulator";
import arrestRateChart from "@/assets/seoul-05/arrest-rate.png";
import crimeTypesChart from "@/assets/seoul-05/crime-types.png";
import heatmapArrest from "@/assets/seoul-05/heatmap-arrest.png";
import heatmapIndex from "@/assets/seoul-05/heatmap-index.png";
import occurrenceChart from "@/assets/seoul-05/occurrence.png";
import perCapitaChart from "@/assets/seoul-05/per-capita.png";

/** 그래프는 backend/seoul/service/comparison_chart_service.py로 2021년 원본 자료에서 그렸다. */
type Chart = { label: string; description: string; src: string; alt: string };

const SCATTER_CHARTS: Chart[] = [
  {
    label: "범죄 유형 간 관계",
    description:
      "강도·살인·폭력의 발생 지수를 비교합니다. 대각선은 구별 지수의 분포이고 나머지는 두 유형의 관계입니다. 강도와 폭력의 상관계수는 +0.78입니다.",
    src: crimeTypesChart,
    alt: "강도·살인·폭력 발생 지수의 산점도 행렬",
  },
  {
    label: "인구·CCTV와 발생",
    description:
      "인구가 많거나 CCTV가 많은 구일수록 범죄 발생 건수도 많습니다. 인구와 발생 건수의 상관계수는 +0.68, CCTV와 발생 건수는 +0.61입니다.",
    src: occurrenceChart,
    alt: "인구와 CCTV 대수에 따른 범죄 발생 건수 산점도",
  },
  {
    label: "인구·CCTV와 검거율",
    description:
      "검거율은 인구(r = −0.36), CCTV 대수(r = −0.21)와 약한 음의 관계만 보입니다. 규모가 큰 구라고 검거율이 높지는 않습니다.",
    src: arrestRateChart,
    alt: "인구와 CCTV 대수에 따른 검거율 산점도",
  },
  {
    label: "인구 보정 전후",
    description:
      "왼쪽은 CCTV 대수와 발생 건수, 오른쪽은 인구로 나눈 CCTV 밀도와 발생률입니다. 보정 후에도 상관계수는 +0.61에서 +0.66으로 비슷하지만, 주민이 적은 중구와 종로구는 오른쪽 위로 크게 이동합니다.",
    src: perCapitaChart,
    alt: "인구 보정 전후 CCTV와 범죄 발생의 산점도",
  },
];

const HEATMAPS: Chart[] = [
  {
    label: "유형별 검거율",
    description:
      "전체 검거율 순으로 정렬했습니다. 색상은 0%에서 시작해 100%에서 가장 밝아집니다. 100%를 넘은 셀도 수치는 그대로 표시합니다.",
    src: heatmapArrest,
    alt: "25개 자치구의 범죄 유형별 검거율 히트맵",
  },
  {
    label: "유형별 발생 지수",
    description:
      "유형별 발생 건수를 25개 구의 최댓값으로 나눈 값입니다. 다섯 유형의 평균 지수가 높은 순으로 정렬했고, 1.00은 그 유형에서 발생 건수가 가장 많은 구입니다.",
    src: heatmapIndex,
    alt: "25개 자치구의 범죄 유형별 발생 지수 히트맵",
  },
];

/** 05 자치구별 지표 비교: 산점도와 히트맵 */
export function ComparisonSection() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="font-bold">1. 산점도로 상관관계 읽기</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          04에서 정리한 2021년 서울 25개 구를 비교합니다. 점 하나는 자치구 한 곳, 선은 선형 회귀선, 음영은 회귀선의
          95% 신뢰구간입니다.
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          피어슨 상관계수 r이 +1에 가까우면 두 값이 함께 커지고, −1에 가까우면 한 값이 커질 때 다른 값은 작아지는
          경향이 있습니다. 0에 가까울수록 선형 관계가 약합니다.
        </p>
        <ChartTabs charts={SCATTER_CHARTS} imageClassName="max-w-2xl" />
        <p className="mt-3 text-sm text-muted-foreground">
          <strong className="text-foreground">상관관계와 인과관계</strong> - 사건이 많은 구에 CCTV를 더 설치했을 수도
          있습니다. 한 해의 상관계수만으로 설치 효과를 판단할 수 없습니다. 설치 전후의 변화와 유동인구 등 다른 요인을
          함께 살펴보세요.
        </p>
      </div>

      <div className="border-t pt-6">
        <h3 className="font-bold">2. 히트맵으로 25개 구 비교하기</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          행은 자치구, 열은 범죄 유형입니다. 같은 행을 좌우로 읽고 두 화면에서 구별 순서가 어떻게 달라지는지
          확인하세요.
        </p>
        <ChartTabs charts={HEATMAPS} imageClassName="max-w-md" />
        <p className="mt-3 text-sm text-muted-foreground">
          <strong className="text-foreground">종로구의 485.3%는 왜 나올까요?</strong> 강간·강제추행 발생 156건으로
          검거 757건을 나눈 값입니다. 서울시 통계는 경찰관서 주소지 기준이어서 서울지방경찰청의 검거 건수도 종로구에
          포함됩니다. 이 비율을 개별 사건의 처리 성공률로 해석하지 마세요.
        </p>
      </div>

      <div className="rounded-xl border bg-background p-5 text-sm">
        <h3 className="font-bold">어떤 구에 먼저 배분할까요?</h3>
        <p className="mt-2 text-muted-foreground">
          인구 대비 발생률 40%, CCTV 부족도 30%, 인구수 20%, 검거율 보완 필요도 10%를 가중치로 정해 봅시다. 각 지표의
          최솟값을 0, 최댓값을 1로 맞추고, CCTV 밀도와 검거율은 낮을수록 점수가 높도록 1에서 뺍니다.
        </p>
        <p className="mt-2 text-muted-foreground">
          각 점수에 가중치를 곱해 더한 값이 구별 치안 수요 점수입니다. 가중치는 실습용 가정입니다. 비중을 바꾸면 어느
          구의 우선순위가 달라질까요?
        </p>
        <AllocationSimulator />
      </div>

      <p className="text-xs text-muted-foreground">
        자료는 01의 서울시 공개 파일을 사용했고, Seaborn으로 2021년 기준 그래프를 다시 그렸습니다.
      </p>
    </div>
  );
}

function ChartTabs({ charts, imageClassName }: { charts: Chart[]; imageClassName: string }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const chart = charts[activeIndex];
  return (
    <div className="mt-3">
      <div role="tablist" className="flex flex-wrap gap-2">
        {charts.map((item, index) => (
          <button
            key={item.label}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            onClick={() => setActiveIndex(index)}
            className={cn(
              "cursor-pointer rounded-md border px-3 py-1.5 text-xs font-semibold",
              index === activeIndex ? "border-teal-800 bg-teal-800 text-white" : "bg-card hover:bg-muted",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="mt-3 rounded-xl border bg-background p-4">
        <p className="text-sm text-muted-foreground">{chart.description}</p>
        <a href={chart.src} target="_blank" rel="noreferrer" className="mt-3 block">
          <img src={chart.src} alt={chart.alt} className={cn("mx-auto w-full rounded-lg bg-white", imageClassName)} />
        </a>
        <p className="mt-2 text-center text-xs text-muted-foreground">그래프를 선택하면 새 탭에서 크게 볼 수 있습니다.</p>
      </div>
    </div>
  );
}
