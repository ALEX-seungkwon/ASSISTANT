import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

/** index.html의 초기 테마 스크립트와 같은 키를 사용한다. */
const STORAGE_KEY = "theme";

/** 밝은 모드와 다크 모드를 전환하고 선택을 브라우저에 저장하는 버튼 */
export function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const label = dark ? "밝은 모드로 전환" : "다크 모드로 전환";

  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    setDark(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // 저장소를 쓸 수 없으면 현재 화면에만 적용한다.
    }
  }

  return (
    <Button variant="outline" size="icon-lg" onClick={toggle} aria-label={label} title={label}>
      {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </Button>
  );
}
