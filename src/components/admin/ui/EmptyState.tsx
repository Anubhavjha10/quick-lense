import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6EFE7]/80 text-[#54755B]">
        <Icon size={24} strokeWidth={1.6} />
      </span>
      <h3 className="mt-4 text-base font-semibold text-[#191C19]">{title}</h3>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#191C19]/55">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
