import type { ReactNode } from "react";

const ALGORITHMS: [string, string, string][] = [
  ["Equal Allocation", "균등 배분", "초급"],
  ["Proportional Allocation", "인구 및 지표 비례 배분", "초급"],
  ["Weighted Allocation", "복합 가중치 배분", "초급"],
  ["Greedy Algorithm", "추정되는 추가 효과가 가장 큰 곳부터 배분", "중급"],
  ["Integer Programming", "정수 단위의 제약조건 기반 최적화", "중급"],
  ["Genetic Algorithm", "복수의 목적을 고려한 탐색", "고급"],
];

/** 08 Strategy 패턴에 추가할 최적화 알고리즘 */
export function OptimizationSection() {
  return (
    <div className="flex flex-col gap-6">
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-medium">알고리즘</th>
              <th className="px-4 py-2 font-medium">설명</th>
              <th className="px-4 py-2 font-medium whitespace-nowrap">난이도</th>
            </tr>
          </thead>
          <tbody>
            {ALGORITHMS.map(([name, description, level]) => (
              <tr key={name} className="border-t">
                <td className="px-4 py-2 font-semibold whitespace-nowrap">{name}</td>
                <td className="px-4 py-2 text-muted-foreground">{description}</td>
                <td className="px-4 py-2 whitespace-nowrap">{level}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="text-sm">
        <p className="font-bold">이번 수업의 핵심 알고리즘으로 정수계획법(Integer Programming)을 추천합니다.</p>
        <p className="mt-1 text-muted-foreground">
          CCTV는 한 대씩 설치해야 하고, 전체 1,000대와 자치구별 배분 한도를 동시에 지켜야 하기 때문입니다.
        </p>
      </div>

      <div className="flex flex-col gap-4 border-t pt-6">
        <h3 className="font-bold">수학적 최적화 모델</h3>
        <p className="text-sm text-muted-foreground">
          서울시 25개 자치구에 추가로 설치할 CCTV 대수를 각각{" "}
          <Var>
            x<sub>1</sub>, x<sub>2</sub>, …, x<sub>25</sub>
          </Var>
          로 정의합니다.
        </p>

        <MathBox title="제약조건">
          <p className="flex items-center justify-center gap-2">
            <Sum />
            <Var>
              x<sub>i</sub>
            </Var>
            <span>= 1000</span>
          </p>
          <p className="mt-3">
            10 ≤{" "}
            <Var>
              x<sub>i</sub>
            </Var>{" "}
            ≤ 150,{"  "}
            <Var>
              x<sub>i</sub>
            </Var>{" "}
            ∈ ℤ
          </p>
        </MathBox>

        <MathBox
          title="목적함수"
          note={
            <>
              실습에서는{" "}
              <Var>
                f<sub>i</sub>(x<sub>i</sub>)
              </Var>
              를 05의 구별 치안 수요 점수에 추가 설치 대수를 곱한 값으로 둡니다.
            </>
          }
        >
          <p className="flex items-center justify-center gap-3">
            <span>Maximize</span>
            <Sum />
            <Var>
              f<sub>i</sub>(x<sub>i</sub>)
            </Var>
          </p>
        </MathBox>

        <p className="text-sm text-muted-foreground">
          이 기준에서는 25개 구에 10대씩 먼저 배분하고 남은 750대를 수요 점수가 높은 구부터 150대 한도까지 채우면
          됩니다. 이 점수는 배분 우선순위를 나타냅니다. 실제 범죄 감소 효과는 별도의 검증이 필요합니다.
        </p>
      </div>
    </div>
  );
}

function Var({ children }: { children: ReactNode }) {
  return <span className="font-serif italic">{children}</span>;
}

/** i = 1부터 25까지의 합 기호 */
function Sum() {
  return (
    <span className="inline-flex flex-col items-center leading-none" aria-label="i가 1부터 25까지의 합">
      <span className="text-[10px]">25</span>
      <span className="text-3xl">∑</span>
      <span className="text-[10px]">i = 1</span>
    </span>
  );
}

function MathBox({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <div className="rounded-xl border bg-background p-5">
      <p className="text-sm font-bold">{title}</p>
      <div className="mt-3 text-center font-serif text-lg">{children}</div>
      {note && <p className="mt-3 text-sm text-muted-foreground">{note}</p>}
    </div>
  );
}
