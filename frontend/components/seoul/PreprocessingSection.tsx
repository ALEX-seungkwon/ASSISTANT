const SUMMARY: [string, string][] = [
  ["공통 기준연도", "2021년"],
  ["병합 결과", "25개 구"],
  ["누락된 구", "0개"],
  ["중복된 구", "0개"],
];

const SCOPES: [string, string, string, string][] = [
  ["범죄", "125행", "시군구", "자치구별 5개 범죄 유형을 열로 펼치고 발생·검거 건수를 구분합니다."],
  ["CCTV", "25행", "구분", "'계'와 하단 주석을 제외하고 2021년 누적 설치 대수만 남깁니다."],
  ["인구", "26행", "구명", "서울시 합계 '계'를 빼고 자치구별 인구수 25개를 남깁니다."],
];

/** backend/seoul/data 원본으로 확인한 송파구 2021년 값 */
const SONGPA_TOTALS: [string, string][] = [
  ["발생", "4,714건"],
  ["검거", "3,266건"],
  ["CCTV", "2,520대"],
  ["인구", "663,965명"],
];

const INDICATORS: { name: string; formula: string; example: string }[] = [
  { name: "CCTV 밀도", formula: "설치 대수 ÷ 인구 × 1,000", example: "송파구 · 인구 1천 명당 3.80대" },
  { name: "범죄 발생률", formula: "발생 건수 ÷ 인구 × 10,000", example: "송파구 · 인구 1만 명당 71.00건" },
  { name: "전체 검거율", formula: "검거 건수 합 ÷ 발생 건수 합 × 100", example: "송파구 · 3,266 ÷ 4,714 × 100 = 69.28%" },
  { name: "유형별 발생 지수", formula: "발생 건수 ÷ 해당 유형의 25개 구 최댓값", example: "송파구 · 강도 7건 ÷ 25건 = 0.28" },
];

/** 04 데이터 진단 및 전처리 */
export function PreprocessingSection() {
  return (
    <div className="flex flex-col gap-6">
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {SUMMARY.map(([label, value]) => (
          <div key={label} className="rounded-xl border bg-background p-4">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-lg font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <div>
        <h3 className="font-bold">1. 자료마다 한 행이 뜻하는 범위 맞추기</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          02의 세 파일에서 공통으로 제공하는 가장 최근 연도인 2021년을 선택합니다. 범죄 자료를 그대로 병합하면 같은
          구의 인구와 CCTV 대수가 다섯 번씩 반복됩니다. 먼저 자치구당 한 행으로 정리하세요.
        </p>
        <div className="mt-3 overflow-x-auto rounded-xl border">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted text-muted-foreground">
              <tr>
                {["자료", "대상", "지역 열", "처리 방법"].map((header) => (
                  <th key={header} className="px-4 py-2 font-medium whitespace-nowrap">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SCOPES.map(([data, rows, column, method]) => (
                <tr key={data} className="border-t">
                  <td className="px-4 py-2 whitespace-nowrap">{data}</td>
                  <td className="px-4 py-2 whitespace-nowrap">{rows}</td>
                  <td className="px-4 py-2 whitespace-nowrap">{column}</td>
                  <td className="px-4 py-2 text-muted-foreground">{method}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h3 className="font-bold">2. 병합 전에 결측과 중복 확인하기</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          세 자료의 지역 열을 district로 통일하고 양끝 공백을 지웁니다. 숫자에 쉼표가 있으면 제거한 뒤 숫자형으로
          변환합니다. 빈칸은 0건과 구분하고, 같은 구와 범죄 유형이 두 번 나오면 원본을 확인합니다.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          전체 범죄 자료에서 발견한 빈칸 3개는 2017년과 2020년에 있습니다. 2021년에는 25개 구 모두 5개 유형의
          발생·검거 건수가 있어 값을 대체하지 않았습니다.
        </p>
        <div className="mt-3 rounded-xl border bg-background p-4">
          <p className="text-sm font-bold">병합 예시 · 송파구</p>
          <p className="mt-1 text-xs text-muted-foreground">
            강간·강제추행 247건 + 강도 7건 + 살인 3건 + 절도 2,024건 + 폭력 2,433건
          </p>
          <dl className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
            {SONGPA_TOTALS.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="text-sm font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div>
        <h3 className="font-bold">3. 05에서 비교할 지표 만들기</h3>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {INDICATORS.map((indicator) => (
            <div key={indicator.name} className="rounded-xl border bg-background p-4 text-sm">
              <p className="font-bold">{indicator.name}</p>
              <p className="mt-1">{indicator.formula}</p>
              <p className="mt-1 text-xs text-muted-foreground">{indicator.example}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          발생 지수는 범죄 유형별 규모 차이를 줄이기 위한 값입니다. 인구를 반영한 발생률과 구분하세요. 검거율은 발생
          건수가 0이면 계산하지 않고, 100%를 넘더라도 원래 값을 보존합니다.
        </p>
      </div>
    </div>
  );
}
