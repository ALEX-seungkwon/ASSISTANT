import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ModelScore = {
  name: string;
  accuracy: number;
};

const MODEL_LABELS: Record<string, string> = {
  LogisticRegression: "Logistic Regression",
  DecisionTree: "Decision Tree",
  RandomForest: "Random Forest",
  NaiveBayes: "Naive Bayes",
};

/** 모델 학습 클릭 시 열리는 알고리즘 성능 비교 페이지 */
export function ModelTrainingPage() {
  const [scores, setScores] = useState<ModelScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadScores() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch("http://127.0.0.1:8080/titanic/scores", {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("요청 실패");

        const data: ModelScore[] = await response.json();
        setScores(data);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError("학습 결과를 불러오지 못했습니다. 백엔드(/titanic/scores) 상태를 확인해 주세요.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadScores();
    return () => controller.abort();
  }, [reloadKey]);

  return (
    <Card className="gap-5 bg-muted/60 p-5">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b pb-5">
        <div className="flex items-center gap-4">
          <span className="text-5xl leading-none" aria-hidden="true">
            🚢
          </span>
          <div>
            <h1 className="text-2xl font-bold">타이타닉 생존자 예측</h1>
            <p className="text-sm text-muted-foreground">Titanic · Machine Learning Project</p>
          </div>
        </div>
        <Badge variant="secondary" className="h-6 bg-border px-3">
          실습 프로젝트 01
        </Badge>
      </header>

      <Card className="bg-transparent">
        <CardHeader>
          <CardTitle className="text-xl font-bold">
            <h2>04 모델 학습</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div>
            <h3 className="text-lg font-bold">알고리즘 성능 비교</h3>
            <p className="text-sm text-muted-foreground">정확도 · 5-fold 교차 검증 평균</p>
          </div>

          {loading && (
            <p role="status" className="text-sm text-muted-foreground">
              모델을 학습하고 있습니다. 처음에는 몇 초 걸릴 수 있습니다.
            </p>
          )}

          {error && (
            <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-destructive">
              <span>{error}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setReloadKey((previous) => previous + 1)}
              >
                다시 시도
              </Button>
            </div>
          )}

          {!loading && !error && (
            <ul className="flex flex-col gap-4">
              {scores.map((score) => {
                const percent = (score.accuracy * 100).toFixed(1);
                return (
                  <li key={score.name} className="flex flex-col gap-2">
                    <div className="flex justify-between">
                      <span>{MODEL_LABELS[score.name] ?? score.name}</span>
                      <span className="tabular-nums">{percent}%</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-border" aria-hidden="true">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </Card>
  );
}
