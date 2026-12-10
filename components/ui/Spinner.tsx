import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export function Spinner({ className, size = 24 }: { className?: string; size?: number }) {
  return <Loader2 className={cn("animate-spin text-violet", className)} width={size} height={size} />;
}

export function FullPageSpinner({ label }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-[42vh] w-full flex-col items-center justify-center gap-4">
      <Spinner size={32} />
      <p className="text-sm font-medium text-text-secondary">{label ?? "Loading workspace…"}</p>
    </div>
  );
}
