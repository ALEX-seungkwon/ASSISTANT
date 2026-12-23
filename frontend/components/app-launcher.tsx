import { Grid2x2 } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { Button } from "@/components/ui/button";

type AppLauncherProps = {
  onFeatureWork: () => void;
  onAdmin?: () => void;
};

type LauncherItem = {
  label: string;
  icon: string;
  /** 없으면 아직 화면이 없는 메뉴로 보고 비활성화한다. */
  onSelect?: () => void;
};

/** 격자 버튼을 누르면 주요 메뉴를 아이콘으로 보여주는 런처 */
export function AppLauncher({ onFeatureWork, onAdmin }: AppLauncherProps) {
  const items: LauncherItem[] = [
    { label: "에이전트 사무실", icon: "🏢", onSelect: onAdmin },
    { label: "피처 작업", icon: "🚢", onSelect: onFeatureWork },
    { label: "재미사주", icon: "☯️" },
  ];

  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild>
        <Button variant="ghost" size="icon-lg" aria-label="런처 열기" title="런처">
          <Grid2x2 className="size-5" aria-hidden="true" />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          collisionPadding={16}
          className="z-50 grid w-84 max-w-[calc(100vw-2rem)] grid-cols-3 rounded-2xl border bg-popover p-3 text-popover-foreground shadow-lg"
        >
          {items.map((item) => (
            <DropdownMenu.Item
              key={item.label}
              disabled={!item.onSelect}
              onSelect={item.onSelect}
              className="flex cursor-pointer flex-col items-center gap-2 rounded-xl p-2 text-sm font-medium outline-none data-disabled:cursor-not-allowed data-disabled:text-muted-foreground data-highlighted:bg-muted"
            >
              <span
                className={item.onSelect ? "text-3xl leading-none" : "text-3xl leading-none opacity-50"}
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <span>{item.label}</span>
              {!item.onSelect && <span className="text-xs font-normal">준비 중</span>}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
