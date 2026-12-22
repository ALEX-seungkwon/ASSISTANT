import { useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import { Download, FileSpreadsheet, Trash2, UploadCloud } from "lucide-react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type FeatureWorkPageProps = {
  onOpenFeatureEngineering: () => void;
};

type ParsedPreview = {
  headers: string[];
  rows: string[][];
  totalRows: number;
};

const TEMPLATE_HEADERS = [
  "PassengerId",
  "Survived",
  "Pclass",
  "Name",
  "Sex",
  "Age",
  "SibSp",
  "Parch",
  "Ticket",
  "Fare",
  "Cabin",
  "Embarked",
];

const TEMPLATE_SAMPLE_ROW = [
  "1",
  "0",
  "3",
  '"Braund, Mr. Owen Harris"',
  "male",
  "22",
  "1",
  "0",
  "A/5 21171",
  "7.25",
  "",
  "S",
];

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/** 피처 작업 클릭 시 열리는 파일 업로드 템플릿 페이지 */
export function FeatureWorkPage({ onOpenFeatureEngineering }: FeatureWorkPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ParsedPreview | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  function handleFile(file: File) {
    setSelectedFile(file);
    setStatusMessage(null);
    setPreview(null);

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setStatusMessage("CSV 외 파일이 선택되었습니다. 업로드 전 형식을 확인해 주세요.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const lines = text
        .split(/\r?\n/)
        .map((line) => line.trimEnd())
        .filter((line) => line.length > 0);

      if (lines.length === 0) {
        setStatusMessage("파일 내용이 비어 있습니다.");
        return;
      }

      const headers = parseCsvLine(lines[0]);
      const dataLines = lines.slice(1);
      const rows = dataLines.slice(0, 10).map(parseCsvLine);
      setPreview({ headers, rows, totalRows: dataLines.length });
    };
    reader.readAsText(file, "utf-8");
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) handleFile(file);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  function clearFile() {
    setSelectedFile(null);
    setPreview(null);
    setStatusMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function downloadTemplateCsv() {
    const csvContent = `\uFEFF${TEMPLATE_HEADERS.join(",")}\n${TEMPLATE_SAMPLE_ROW.join(",")}\n`;
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "titanic_feature_template.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleSubmitTemplate() {
    if (!selectedFile) return;
    setStatusMessage(`"${selectedFile.name}" 파일이 업로드 템플릿에 준비되었습니다.`);
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>
            <h1>피처 작업 · 파일 업로드</h1>
          </CardTitle>
          <CardDescription>
            피처 엔지니어링에 사용할 CSV 데이터 파일을 업로드하거나 기본 템플릿을 내려받으세요.
          </CardDescription>
          <CardAction className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={downloadTemplateCsv}>
              <Download className="size-3.5" aria-hidden="true" />
              샘플 CSV 템플릿
            </Button>
            <Button variant="secondary" size="sm" onClick={onOpenFeatureEngineering}>
              피처 엔지니어링으로 이동
            </Button>
          </CardAction>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.tsv,.json,.xlsx"
            aria-label="데이터 파일 선택"
            onChange={onFileChange}
            className="hidden"
          />

          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
              dragging
                ? "border-primary bg-primary/5"
                : "border-border bg-muted/30 hover:bg-muted/50"
            }`}
          >
            <div className="flex size-12 items-center justify-center rounded-full bg-background shadow-xs ring-1 ring-border">
              <UploadCloud className="size-6 text-muted-foreground" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground">
                클릭하거나 파일을 여기로 끌어다 놓으세요
              </p>
              <p className="text-xs text-muted-foreground">
                지원 형식: CSV (UTF-8 권장), TSV, JSON, XLSX
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <Badge variant="outline">CSV</Badge>
              <Badge variant="outline">UTF-8</Badge>
              <Badge variant="secondary">최대 10행 미리보기 지원</Badge>
            </div>
          </div>

          {selectedFile && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-3.5">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="size-5 text-primary" aria-hidden="true" />
                <div>
                  <div className="text-sm font-medium text-foreground">{selectedFile.name}</div>
                  <div className="text-xs text-muted-foreground">
                    크기 {formatBytes(selectedFile.size)}
                    {preview ? ` · ${preview.totalRows}행 × ${preview.headers.length}열` : ""}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={handleSubmitTemplate}>
                  작업 파일 확정
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="선택한 파일 제거"
                  onClick={clearFile}
                >
                  <Trash2 className="size-4 text-destructive" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}

          {statusMessage && (
            <p role="status" className="rounded-lg border bg-muted/40 px-3.5 py-2.5 text-sm text-foreground">
              {statusMessage}
            </p>
          )}
        </CardContent>
      </Card>

      {preview && (
        <Card>
          <CardHeader>
            <CardTitle>업로드 데이터 미리보기</CardTitle>
            <CardDescription>
              전체 {preview.totalRows}행 중 상위 {preview.rows.length}행 표시
            </CardDescription>
          </CardHeader>
          <CardContent className="[&_[data-slot=table-container]]:max-h-[50dvh]">
            <Table>
              <TableHeader>
                <TableRow>
                  {preview.headers.map((header, index) => (
                    <TableHead key={`${header}-${index}`} className="sticky top-0 bg-card">
                      {header || `컬럼 ${index + 1}`}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {preview.rows.map((row, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {preview.headers.map((_, colIndex) => (
                      <TableCell key={colIndex}>
                        {row[colIndex] ? row[colIndex] : <span className="text-muted-foreground">-</span>}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
