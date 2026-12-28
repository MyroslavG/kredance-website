import { useCallback, useEffect, useState } from "react";
import { ChevronDown, ChevronUp, Undo2 } from "lucide-react";

export function useDemoUndo() {
  const [restore, setRestore] = useState<(() => void) | null>(null);
  const remember = useCallback((action: () => void) => setRestore(() => action), []);
  const dismiss = useCallback(() => setRestore(null), []);

  useEffect(() => {
    if (!restore) return;
    const timer = setTimeout(dismiss, 6000);
    return () => clearTimeout(timer);
  }, [restore, dismiss]);

  const feedback = (
    <div role="status" className="demo-feedback">
      {restore && (
        <button type="button" onClick={() => { restore(); dismiss(); }}>
          <Undo2 size={15} aria-hidden="true" /> Undo
        </button>
      )}
    </div>
  );

  return { remember, dismiss, feedback };
}

export function restoreAt<T extends { id: string }>(items: T[], item: T, index: number) {
  if (items.some((other) => other.id === item.id)) return items;
  const restored = items.slice();
  restored.splice(index, 0, item);
  return restored;
}

export function MoveControls<T extends { label: string }>({ items, item, onReorder, vertical = false }: {
  vertical?: boolean;
  items: T[];
  item: T;
  onReorder: (order: T[]) => void;
}) {
  const index = items.indexOf(item);
  return (
    <span className="demo-move" data-vertical={vertical || undefined} onPointerDown={(event) => event.stopPropagation()}>
      {[-1, 1].map((step) => {
        const to = index + step;
        const Icon = step < 0 ? ChevronUp : ChevronDown;
        return (
          <button
            key={step}
            type="button"
            aria-label={`Move ${item.label} ${step < 0 ? "up" : "down"}`}
            disabled={to < 0 || to >= items.length}
            onClick={() => {
              const order = items.slice();
              order.splice(index, 1);
              order.splice(to, 0, item);
              onReorder(order);
            }}
          >
            <Icon size={15} aria-hidden="true" />
          </button>
        );
      })}
    </span>
  );
}
