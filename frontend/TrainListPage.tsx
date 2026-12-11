import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

/** 백엔드 /titanic/train 응답. 범주형 값은 숫자 코드로 온다. */
type Passenger = {
  PassengerId: number;
  Survived: number;
  Pclass: number;
  Name: string;
  Sex: number;
  Age: number | null;
  SibSp: number;
  Parch: number;
  Ticket: string;
  Fare: number;
  Cabin: string;
  Embarked: number;
};

type Column = {
  key: keyof Passenger;
  label: string;
  /** 숫자 코드를 화면에 표시할 한글로 바꾸는 표 */
  codes?: Record<string, string>;
};

/** train.csv 컬럼(key)과 화면에 표시할 한글 이름(label). 순서는 CSV와 같다. */
const COLUMNS: Column[] = [
  { key: "PassengerId", label: "승객 번호" },
  { key: "Survived", label: "생존 여부", codes: { 0: "사망", 1: "생존" } },
  { key: "Pclass", label: "객실 등급", codes: { 1: "1등급", 2: "2등급", 3: "3등급" } },
  { key: "Name", label: "이름" },
  { key: "Sex", label: "성별", codes: { 1: "남성", 2: "여성" } },
  { key: "Age", label: "나이", codes: { 1: "유아", 2: "소년", 3: "청소년", 4: "청년", 5: "중년", 6: "노년" } },
  { key: "SibSp", label: "형제자매·배우자 수" },
  { key: "Parch", label: "부모·자녀 수" },
  { key: "Ticket", label: "승선권 번호" },
  { key: "Fare", label: "운임", codes: { 1: "고가", 2: "중가", 3: "저가" } },
  { key: "Cabin", label: "객실 번호" },
  { key: "Embarked", label: "탑승 항구", codes: { 1: "사우샘프턴", 2: "셰르부르", 3: "퀸스타운" } },
];

function formatCell(passenger: Passenger, { key, codes }: Column) {
  const value = passenger[key];
  if (value === null || value === "") return "-";
  return codes?.[value] ?? value;
}

/** train.csv의 승객 목록을 표로 보여주는 페이지 */
export function TrainListPage() {
  const [passengers, setPassengers] = useState<Passenger[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPassengers() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch("http://127.0.0.1:8080/titanic/train", {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("요청 실패");

        const data: Passenger[] = await response.json();
        setPassengers(data);
      } catch {
        if (controller.signal.aborted) return;
        setPassengers([]);
        setError("승객 목록을 불러오지 못했습니다. 백엔드 상태를 확인해 주세요.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadPassengers();
    return () => controller.abort();
  }, [reloadKey]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1>승객 목록</h1>
        </CardTitle>
        <CardDescription>{passengers.length}명</CardDescription>
        <CardAction>
          <Button
            variant="outline"
            disabled={loading}
            onClick={() => setReloadKey((previous) => previous + 1)}
          >
            {loading ? "불러오는 중..." : "새로고침"}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="[&_[data-slot=table-container]]:max-h-[70dvh]">
        {error && (
          <p role="alert" className="mb-4 text-destructive">
            {error}
          </p>
        )}
        <Table>
          <TableHeader>
            <TableRow>
              {COLUMNS.map((column) => (
                <TableHead key={column.key} className="sticky top-0 bg-card">{column.label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {passengers.map((passenger) => (
              <TableRow key={passenger.PassengerId}>
                {COLUMNS.map((column) => (
                  <TableCell key={column.key}>{formatCell(passenger, column)}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
