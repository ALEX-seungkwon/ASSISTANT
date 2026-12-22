---
name: alex-feature
description: 데이터셋의 피처를 분석해 사용 여부 체크박스, 한글(영어) 피처명, 데이터타입, 스케일, 결측치, 아웃라이어, 처리방법(휴먼 결정) 셀렉트로 구성된 피처 엔지니어링 필터 테이블 화면을 생성한다.
argument-hint: <dataset 이름 또는 CSV 경로> (예: titanic)
---

데이터셋의 각 피처를 분석·분류하고, 사람이 **사용 여부**와 **처리방법**을 최종 결정하는 피처 엔지니어링 화면(필터용 테이블)을 구성한다.

## 사용법

```text
/alex-feature titanic
```

## 테이블 컬럼 구성 (MUST, 순서 고정)

| # | 컬럼 | 표시 형식 | 컴포넌트 | 결정 주체 |
|---|------|-----------|----------|-----------|
| 1 | **사용** | 체크박스 (기본값: 체크) | `<input type="checkbox">` 또는 shadcn `Checkbox` | 휴먼 |
| 2 | **피처** | `한글명 (EnglishName)` 예: `탑승 등급 (Pclass)` | 텍스트 | 분석 |
| 3 | **데이터타입** | `정수형` / `실수형` / `문자열` / `범주형` / `날짜형` + 원본 dtype(`int64` 등) | `Badge variant="outline"` | 분석 |
| 4 | **스케일** | `명목형` / `순서형` / `구간형` / `비율형` / `식별자` | 텍스트 | 분석 |
| 5 | **결측치** | 있음: `학습 N / 테스트 M` + `결측률 x.x%` / 없음: `없음 (0)` | `Badge` (있음=`destructive`, 없음=`secondary`) | 분석 |
| 6 | **아웃라이어** | 있음: `IQR 기준 N건 (범위 a~b)` / 없음: `없음` / 비수치형: `해당 없음` | 텍스트 (있음은 강조색) | 분석 |
| 7 | **처리방법 (휴먼 결정)** | 아래 옵션 중 선택, 분석 결과로 기본값 추천 | shadcn `Select` | 휴먼 |

- 컬럼 1(사용)과 7(처리방법)만 사람이 수정한다. 나머지는 읽기 전용이다.
- **사용 체크를 해제한 행**은 흐리게(`opacity-50`) 표시하고, 처리방법 셀렉트는 `disabled` 처리한다. (값은 유지한다.)
- 헤더에 **전체 선택/해제 체크박스**를 두고, 일부만 선택된 경우 `indeterminate` 상태로 표시한다.

## 처리방법 옵션 (MUST)

```ts
const HANDLING_OPTIONS = [
  "유지 (원본 사용)",
  "결측치 대체 (최빈값/중앙값)",
  "구간화 (Binning)",
  "레이블/원-핫 인코딩",
  "스케일링 (표준화/정규화)",
  "파생 피처 추출",
  "로그 변환 / 클리핑",
  "제거 (Drop)",
  "타겟 변수 (예측 대상)",
] as const;
```

기본값(`default_handling`) 추천 규칙:
1. 타겟 컬럼 → `타겟 변수 (예측 대상)`
2. 식별자(고유값 비율 ≈ 100%, 예: `PassengerId`, `Name`, `Ticket`) → `제거 (Drop)` + **사용 체크 해제**
3. 결측률 ≥ 70% → `제거 (Drop)` + **사용 체크 해제**
4. 결측 있음 → `결측치 대체 (최빈값/중앙값)`
5. 문자열·명목형 → `레이블/원-핫 인코딩`
6. 아웃라이어 있음 → `로그 변환 / 클리핑`
7. 그 외 → `유지 (원본 사용)`

## 필터 바 (MUST)

테이블 위에 다음 필터를 두고, 모든 조건은 AND로 결합한다.

- **검색**: 한글명·영문명 모두 매칭 (대소문자 무시)
- **사용 여부**: 전체 / 사용 / 미사용
- **데이터타입**: 전체 / 정수형 / 실수형 / 문자열 / 범주형 / 날짜형
- **스케일**: 전체 / 명목형 / 순서형 / 구간형 / 비율형 / 식별자
- **결측치**: 전체 / 결측 있음 / 결측 없음
- **아웃라이어**: 전체 / 이상치 있음 / 이상치 없음
- **처리방법**: 전체 + `HANDLING_OPTIONS`
- 필터가 하나라도 걸려 있으면 `필터 초기화` 버튼을 노출한다.
- 필터 바 위에 **처리방법별 개수 배지**를 두고, 배지를 클릭하면 해당 처리방법으로 필터를 토글한다.
- 카드 설명에 `전체 N개 중 M개 표시 · 사용 K개` 요약을 표시한다.

## 백엔드 응답 계약 (MUST)

`GET /{dataset}/features` 는 피처마다 아래 형태의 배열을 반환한다. 엔드포인트가 없으면 `backend/spokes` 구조에 맞춰 함께 생성한다.

```ts
type FeatureProfile = {
  name: string;               // 원본 컬럼명 (영문)
  korean_name: string;        // 한글 번역명
  data_type: string;          // 원본 dtype (int64, float64, object ...)
  data_type_category: string; // 정수형 | 실수형 | 문자열 | 범주형 | 날짜형
  scale: string;              // 스케일 설명 (예: "순서형 (1 < 2 < 3 등급)")
  scale_category: string;     // 명목형 | 순서형 | 구간형 | 비율형 | 식별자
  train_missing: number;
  test_missing: number;
  missing_rate: number;       // %, 소수 1자리
  has_missing: boolean;
  outlier_count: number;
  has_outlier: boolean;
  outlier_detail: string;     // 사람이 읽을 수 있는 요약
  default_handling: string;   // HANDLING_OPTIONS 중 하나
  default_use: boolean;       // 사용 체크 기본값
};
```

- 아웃라이어는 수치형 컬럼에만 **IQR(Q1 − 1.5·IQR, Q3 + 1.5·IQR)** 기준으로 계산한다. 식별자·비수치형은 `has_outlier: false`, `outlier_detail: "해당 없음"`.
- 한글 번역명은 도메인 의미 기준으로 짓는다. (예: `SibSp` → `형제·배우자 수`, `Parch` → `부모·자녀 수`, `Fare` → `운임`, `Embarked` → `승선 항구`)

## 상태 저장 (MUST)

- 휴먼 결정(사용 여부 + 처리방법)은 `localStorage`에 `{dataset}_feature_decisions_v2` 키로 저장한다.
  ```ts
  type FeatureDecision = { use: boolean; handling: string };
  type Decisions = Record<string /* feature name */, FeatureDecision>;
  ```
- 데이터를 새로 불러오면 저장된 결정을 우선하고, 저장된 값이 없는 피처만 `default_use` / `default_handling`으로 채운다.
- `처리방법 초기화` 버튼은 모든 피처를 분석 기본값으로 되돌린다.

## 구현 규칙

1. **기존 화면 우선 확인**: `frontend/FeatureEngineeringPage.tsx`가 있으면 새로 만들지 않고 이 스펙에 맞게 수정한다. (사용 체크박스 컬럼, 사용 여부 필터, `한글 (English)` 표기, 결정 상태 구조 변경)
2. **UI 컴포넌트**: `@/components/ui`의 `Card`, `Table`, `Select`, `Badge`, `Button`, `Input`을 재사용한다. `components/ui/checkbox.tsx`가 없으면 네이티브 `<input type="checkbox" className="size-4 accent-primary">`를 사용한다. (shadcn `checkbox` 추가는 의존성 변경이므로 사용자 승인 후에만 진행)
3. **테이블 스크롤**: 헤더는 `sticky top-0 bg-card`로 고정하고 테이블 최대 높이는 `max-h-[62dvh]`.
4. **접근성**: 모든 체크박스·셀렉트에 `aria-label={`${korean_name} 사용 여부`}`, `aria-label={`${korean_name} 처리방법`}`을 붙인다.
5. **로딩/에러/빈 상태**: 로딩 중, 백엔드 오류(`role="alert"`), 필터 결과 없음을 각각 테이블 안에서 안내한다.
6. **검증**: 작업 후 `frontend`에서 `npm run build`(tsc 포함)를 실행해 타입 오류가 없는지 확인하고 결과를 보고한다.
