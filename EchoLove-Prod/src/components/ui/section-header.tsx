import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { BackButton } from "../nav/back-button";

export interface SectionHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  className?: string;
  showBackButton?: boolean;
  backButtonHref?: string;
  onBackButtonClick?: () => void;
}

export const SectionHeader = ({
  title,
  description,
  icon: Icon,
  className,
  showBackButton = false,
  backButtonHref,
  onBackButtonClick,
}: SectionHeaderProps) => {
  return (
    <div className={cn("", className)}>
      {showBackButton && (
        <BackButton
          backButtonHref={backButtonHref}
          onBackButtonClick={onBackButtonClick}
        />
      )}
      <h2 className="flex items-center gap-2 font-medium text-foreground text-xl">
        {Icon ? (
          <Icon className="size-5 text-foreground/60" strokeWidth={1.5} />
        ) : null}
        <span>{title}</span>
      </h2>
      {description && (
        <p className="mt-1 text-muted-foreground text-sm">{description}</p>
      )}
    </div>
  );
};
