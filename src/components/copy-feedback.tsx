import { Clipboard, Link, Check } from "lucide-react";

export function CopyFeedback({ copied, size, clipboard = false }: {
  copied: boolean;
  size: number;
  clipboard?: boolean;
}) {
  const Source = clipboard ? Clipboard : Link;
  return (
    <span aria-hidden="true" className="copy-feedback" data-copied={copied}>
      <Source size={size} />
      <Check size={size} />
    </span>
  );
}
