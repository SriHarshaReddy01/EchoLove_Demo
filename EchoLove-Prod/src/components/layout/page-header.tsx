import {
  SectionHeader,
  type SectionHeaderProps,
} from "@/components/ui/section-header";

export const PageHeader = ({
  children,
  ...sectionHeaderProps
}: React.PropsWithChildren &
  React.HTMLAttributes<HTMLDivElement> &
  SectionHeaderProps) => (
  <div className="mb-2 flex items-center justify-between border-b pb-4">
    <SectionHeader {...sectionHeaderProps} />
    {children}
  </div>
);
