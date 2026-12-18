import type { ReactNode } from "react";
import { ArrowDown, Code } from "lucide-react";
import { cn } from "@/lib/utils";

const PATTERNS: [string, string, string][] = [
  ["Strategy", "CCTV 배분 알고리즘 교체", "필수"],
  ["Builder", "예산, 설치 대수, 가중치, 제약조건 구성", "필수"],
  ["Chain of Responsibility", "배분 조건의 단계별 검증", "추천"],
  ["Facade", "전체 분석 및 최적화 과정 제어", "추천"],
  ["Template Method", "배분 알고리즘의 공통 실행 절차", "추천"],
  ["Command", "배분 시뮬레이션 실행 및 이력 관리", "확장"],
];

const STRATEGIES = ["균등 배분", "가중치 배분", "탐욕 알고리즘", "정수계획법"];

const BUILDER_CODE = `request = (
    AllocationBuilder()
    .set_year(2027)
    .set_total_cctv(1000)
    .set_minimum_per_district(10)
    .set_maximum_per_district(150)
    .set_objective("maximize_demand_coverage")
    .build()
)`;

const USER_REQUESTS = [
  "CCTV 1,000대를 배분해 줘.",
  "모든 자치구에 최소 10대씩 배분해 줘.",
  "특정 자치구에 전체 물량의 15%를 초과해 배분하지 마.",
  "치안 수요와 지역 간 형평성을 동시에 고려해 줘.",
];

/** 07 추천 디자인 패턴 */
export function DesignPatternSection() {
  return (
    <div className="flex flex-col gap-6">
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-medium">디자인 패턴</th>
              <th className="px-4 py-2 font-medium">적용 대상</th>
              <th className="px-4 py-2 font-medium whitespace-nowrap">우선순위</th>
            </tr>
          </thead>
          <tbody>
            {PATTERNS.map(([pattern, target, priority]) => (
              <tr key={pattern} className="border-t">
                <td className="px-4 py-2 font-semibold whitespace-nowrap">{pattern}</td>
                <td className="px-4 py-2 text-muted-foreground">{target}</td>
                <td className="px-4 py-2 whitespace-nowrap">{priority}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h3 className="font-bold">디자인 패턴 결합 구조</h3>
        <div className="mt-3 flex flex-col items-center gap-2 rounded-xl border p-4 text-center">
          <FlowBox title="사용자 질문" description={'"치안 수요에 맞춰 CCTV 1,000대를 어떻게 나눌까?"'} />
          <FlowArrow />
          <FlowBox title="Builder" description="설치 대수 · 목표 · 최소 및 최대 배분량" tone="blue" />
          <FlowArrow />
          <FlowBox title="Facade — SeoulService" description="전체 의사결정 과정 제어" />
          <FlowArrow />
          <FlowBox title="Strategy" description="배분 및 최적화 알고리즘 선택" tone="blue">
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {STRATEGIES.map((strategy) => (
                <li key={strategy} className="rounded-full bg-card px-3 py-1 text-xs">
                  {strategy}
                </li>
              ))}
            </ul>
          </FlowBox>
          <FlowArrow />
          <FlowBox title="Chain of Responsibility" description="총량 검증 → 자치구별 제약 검증 → 형평성 검증" />
          <FlowArrow />
          <FlowBox title="최적화 결과" description="25개 자치구별 신규 CCTV 배분안" tone="green" />
        </div>
      </div>

      <div>
        <h3 className="font-bold">Builder 패턴 적용 예시</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          이번 실습의 핵심은 Builder입니다. 사용자의 질문을 프로그램이 계산할 수 있는 조건으로 바꿔 줍니다.
        </p>
        <div className="mt-3 rounded-xl bg-neutral-900 p-4 text-neutral-100">
          <p className="flex items-center gap-1.5 text-xs font-semibold">
            <Code className="size-3.5" aria-hidden="true" />
            Python
          </p>
          <pre className="mt-2 overflow-x-auto text-xs leading-relaxed">{BUILDER_CODE}</pre>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">사용자는 다음과 같이 배분 조건을 요청할 수 있습니다.</p>
        <ul className="mt-2 list-disc pl-5 text-sm">
          {USER_REQUESTS.map((request) => (
            <li key={request} className="py-0.5">
              {request}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted-foreground">
          Builder는 여러 조건을 하나의 요청 객체로 묶습니다. 예시에서는 전체 1,000대의 15%인 150대를 자치구별 상한으로
          설정합니다.
        </p>
      </div>
    </div>
  );
}

function FlowArrow() {
  return <ArrowDown className="size-3.5 text-muted-foreground" aria-hidden="true" />;
}

type FlowBoxProps = {
  title: string;
  description: string;
  tone?: "plain" | "blue" | "green";
  children?: ReactNode;
};

function FlowBox({ title, description, tone = "plain", children }: FlowBoxProps) {
  return (
    <div
      className={cn(
        "w-full rounded-lg px-4 py-3",
        tone === "plain" && "border bg-background",
        tone === "blue" && "bg-blue-50 dark:bg-blue-950/40",
        tone === "green" && "bg-green-50 dark:bg-green-950/40",
      )}
    >
      <p className="text-sm font-bold">{title}</p>
      <p className="text-xs text-muted-foreground">{description}</p>
      {children}
    </div>
  );
}
