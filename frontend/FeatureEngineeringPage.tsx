import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type FeatureProfile = {
  name: string;
  korean_name: string;
  data_type: string;
  data_type_category: string;
  scale: string;
  scale_category: string;
  train_missing: number;
  test_missing: number;
  missing_rate: number;
  has_missing: boolean;
  outlier_count: number;
  has_outlier: boolean;
  outlier_detail: string;
  default_handling: string;
};

const STORAGE_KEY = "titanic_feature_decisions_v1";

const DATA_TYPE_FILTERS = ["전체", "정수형", "실수형", "문자열"] as const;
const SCALE_FILTERS = ["전체", "명목형", "순서형", "비율형", "식별자"] as const;
const MISSING_FILTERS = [
  { value: "전체", label: "결측치 전체" },
  { value: "있음", label: "결측 있음" },
  { value: "없음", label: "결측 없음" },
] as const;
const OUTLIER_FILTERS = [
  { value: "전체", label: "아웃사이어 전체" },
  { value: "있음", label: "이상치 있음" },
  { value: "없음", label: "이상치 없음" },
] as const;

const HANDLING_OPTIONS = [
  "유지 (원본 사용)",
  "결측치 대체 (최빈값/중앙값)",
  "구간화 (Binning)",
  "레이블/원-핫 인코딩",
  "파생 피처 추출",
  "로그 변환 / 클리핑",
  "제거 (Drop)",
  "타겟 변수 (예측 대상)",
] as const;

function loadSavedDecisions(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

/** 피처 엔지니어링 분석 결과와 인간 처리방법 결정을 분류·필터링하는 페이지 */
export function FeatureEngineeringPage() {
  const [features, setFeatures] = useState<FeatureProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [keyword, setKeyword] = useState("");
  const [typeFilter, setTypeFilter] = useState("전체");
  const [scaleFilter, setScaleFilter] = useState("전체");
  const [missingFilter, setMissingFilter] = useState("전체");
  const [outlierFilter, setOutlierFilter] = useState("전체");
  const [handlingFilter, setHandlingFilter] = useState("전체");
  const [decisions, setDecisions] = useState<Record<string, string>>(loadSavedDecisions);

  useEffect(() => {
    const controller = new AbortController();

    async function loadFeatures() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch("http://127.0.0.1:8080/titanic/features", {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("요청 실패");

        const data: FeatureProfile[] = await response.json();
        setFeatures(data);
        setDecisions((previous) => {
          const merged: Record<string, string> = { ...previous };
          for (const item of data) {
            if (!merged[item.name]) merged[item.name] = item.default_handling;
          }
          return merged;
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setFeatures([]);
        setError("피처 분석 정보를 불러오지 못했습니다. 백엔드(/titanic/features) 상태를 확인해 주세요.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadFeatures();
    return () => controller.abort();
  }, [reloadKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(decisions));
    } catch {
      // 저장 공간 오류는 무시한다.
    }
  }, [decisions]);

  function updateDecision(featureName: string, method: string) {
    setDecisions((previous) => ({ ...previous, [featureName]: method }));
  }

  function resetDecisions() {
    const defaults: Record<string, string> = {};
    for (const item of features) {
      defaults[item.name] = item.default_handling;
    }
    setDecisions(defaults);
  }

  function resetFilters() {
    setKeyword("");
    setTypeFilter("전체");
    setScaleFilter("전체");
    setMissingFilter("전체");
    setOutlierFilter("전체");
    setHandlingFilter("전체");
  }

  const normalizedKeyword = keyword.trim().toLowerCase();
  const filteredFeatures = features.filter((feature) => {
    const selectedHandling = decisions[feature.name] ?? feature.default_handling;

    if (
      normalizedKeyword &&
      !feature.korean_name.toLowerCase().includes(normalizedKeyword) &&
      !feature.name.toLowerCase().includes(normalizedKeyword)
    ) {
      return false;
    }
    if (typeFilter !== "전체" && feature.data_type_category !== typeFilter) return false;
    if (scaleFilter !== "전체" && feature.scale_category !== scaleFilter) return false;
    if (missingFilter === "있음" && !feature.has_missing) return false;
    if (missingFilter === "없음" && feature.has_missing) return false;
    if (outlierFilter === "있음" && !feature.has_outlier) return false;
    if (outlierFilter === "없음" && feature.has_outlier) return false;
    if (handlingFilter !== "전체" && selectedHandling !== handlingFilter) return false;
    return true;
  });

  const handlingCounts = features.reduce<Record<string, number>>((acc, feature) => {
    const method = decisions[feature.name] ?? feature.default_handling;
    acc[method] = (acc[method] ?? 0) + 1;
    return acc;
  }, {});

  const hasActiveFilter =
    normalizedKeyword !== "" ||
    typeFilter !== "전체" ||
    scaleFilter !== "전체" ||
    missingFilter !== "전체" ||
    outlierFilter !== "전체" ||
    handlingFilter !== "전체";

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1>피처 엔지니어링</h1>
        </CardTitle>
        <CardDescription>
          전체 {features.length}개 피처 중 {filteredFeatures.length}개 표시 · 마지막 열에서 처리방법을 선택해 분류하세요.
        </CardDescription>
        <CardAction className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={resetDecisions} disabled={features.length === 0}>
            <RotateCcw className="size-3.5" aria-hidden="true" />
            처리방법 초기화
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={() => setReloadKey((previous) => previous + 1)}
          >
            {loading ? "불러오는 중..." : "새로고침"}
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        {/* 처리방법 분류 현황 요약 배지 */}
        {features.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {Object.entries(handlingCounts).map(([method, count]) => (
              <Badge
                key={method}
                variant={handlingFilter === method ? "default" : "secondary"}
                className="cursor-pointer"
                onClick={() =>
                  setHandlingFilter((current) => (current === method ? "전체" : method))
                }
              >
                {method} ({count})
              </Badge>
            ))}
          </div>
        )}

        {/* 필터 바 */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-6">
          <Input
            type="search"
            aria-label="피처 검색"
            placeholder="피처명 검색 (한글/영문)"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            className="lg:col-span-2"
          />

          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full" aria-label="데이터타입 필터">
              <SelectValue placeholder="데이터타입" />
            </SelectTrigger>
            <SelectContent>
              {DATA_TYPE_FILTERS.map((item) => (
                <SelectItem key={item} value={item}>
                  {item === "전체" ? "데이터타입 전체" : item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={scaleFilter} onValueChange={setScaleFilter}>
            <SelectTrigger className="w-full" aria-label="스케일 필터">
              <SelectValue placeholder="스케일" />
            </SelectTrigger>
            <SelectContent>
              {SCALE_FILTERS.map((item) => (
                <SelectItem key={item} value={item}>
                  {item === "전체" ? "스케일 전체" : item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={missingFilter} onValueChange={setMissingFilter}>
            <SelectTrigger className="w-full" aria-label="결측치 필터">
              <SelectValue placeholder="결측치" />
            </SelectTrigger>
            <SelectContent>
              {MISSING_FILTERS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={outlierFilter} onValueChange={setOutlierFilter}>
            <SelectTrigger className="w-full" aria-label="아웃사이어 필터">
              <SelectValue placeholder="아웃사이어" />
            </SelectTrigger>
            <SelectContent>
              {OUTLIER_FILTERS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">처리방법 필터</span>
            <Select value={handlingFilter} onValueChange={setHandlingFilter}>
              <SelectTrigger className="w-[220px]" size="sm" aria-label="처리방법 필터">
                <SelectValue placeholder="처리방법 전체" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="전체">처리방법 전체</SelectItem>
                {HANDLING_OPTIONS.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {hasActiveFilter && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              필터 초기화
            </Button>
          )}
        </div>

        {/* 피처 엔지니어링 테이블 */}
        <div className="[&_[data-slot=table-container]]:max-h-[62dvh]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="sticky top-0 bg-card">피처</TableHead>
                <TableHead className="sticky top-0 bg-card">데이터타입</TableHead>
                <TableHead className="sticky top-0 bg-card">스케일</TableHead>
                <TableHead className="sticky top-0 bg-card">결측치</TableHead>
                <TableHead className="sticky top-0 bg-card">아웃사이어</TableHead>
                <TableHead className="sticky top-0 bg-card">처리방법 (인간 결정)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredFeatures.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                    {loading ? "피처 정보를 분석하는 중입니다..." : "조건에 맞는 피처가 없습니다."}
                  </TableCell>
                </TableRow>
              ) : (
                filteredFeatures.map((feature) => {
                  const selectedMethod = decisions[feature.name] ?? feature.default_handling;
                  return (
                    <TableRow key={feature.name}>
                      <TableCell>
                        <div className="font-semibold text-foreground">{feature.korean_name}</div>
                        <div className="text-xs text-muted-foreground">{feature.name}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{feature.data_type}</Badge>
                      </TableCell>
                      <TableCell className="whitespace-normal text-sm">
                        {feature.scale}
                      </TableCell>
                      <TableCell>
                        {feature.has_missing ? (
                          <div className="flex flex-col gap-1">
                            <Badge variant="destructive">
                              학습 {feature.train_missing} / 테스트 {feature.test_missing}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              결측률 {feature.missing_rate}%
                            </span>
                          </div>
                        ) : (
                          <Badge variant="secondary">없음 (0)</Badge>
                        )}
                      </TableCell>
                      <TableCell className="min-w-[190px] whitespace-normal text-xs leading-relaxed">
                        {feature.has_outlier ? (
                          <span className="font-medium text-amber-700">
                            {feature.outlier_detail}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">{feature.outlier_detail}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Select
                          value={selectedMethod}
                          onValueChange={(value) => updateDecision(feature.name, value)}
                        >
                          <SelectTrigger
                            className="w-[215px]"
                            size="sm"
                            aria-label={`${feature.korean_name} 처리방법`}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {HANDLING_OPTIONS.map((option) => (
                              <SelectItem key={option} value={option}>
                                {option}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
