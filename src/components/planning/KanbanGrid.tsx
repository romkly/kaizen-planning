import type { ReactNode } from "react";

export function KanbanGrid({ children }: { children: ReactNode }) {
  return (
    <div
      role="region"
      aria-label="Planning columns"
      tabIndex={0}
      className="grid h-0 min-h-80 flex-auto auto-cols-[minmax(min(14rem,85%),1fr)] grid-flow-col grid-rows-1 gap-3 sm:auto-cols-[minmax(11rem,1fr)] overflow-x-auto pb-2 [scrollbar-color:#52525b_transparent] [scrollbar-width:thin] [&>*]:min-h-0 [&>*]:min-w-0 [&>*]:overflow-y-auto [&>*]:[scrollbar-width:thin]"
    >
      {children}
    </div>
  );
}
