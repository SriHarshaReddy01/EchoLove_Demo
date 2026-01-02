import { Headphones } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState = ({
  title,
  description,
  icon,
  action,
}: EmptyStateProps) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-neutral-200 bg-white p-8 text-center shadow-sm dark:border-neutral-800 dark:bg-black">
    <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-neutral-100 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900">
      {icon || (
        <Headphones className="h-6 w-6 text-neutral-500 dark:text-neutral-400" />
      )}
    </div>

    <h3 className="mb-2 font-semibold text-neutral-900 text-xl dark:text-white">
      {title}
    </h3>

    <p className="mb-8 max-w-md text-neutral-500 text-sm leading-relaxed dark:text-neutral-400">
      {description}
    </p>

    {action && <div className="flex justify-center">{action}</div>}
  </div>
);
