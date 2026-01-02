"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";

interface BackButtonProps {
  backButtonHref?: string;
  onBackButtonClick?: () => void;
}

export const BackButton = ({
  backButtonHref,
  onBackButtonClick,
}: BackButtonProps) => {
  const router = useRouter();

  const handleBackClick = () => {
    if (onBackButtonClick) {
      onBackButtonClick();
    } else if (backButtonHref) {
      router.push(backButtonHref);
    } else {
      router.back();
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      className="-ml-2 mb-2 text-muted-foreground hover:text-foreground"
      onClick={handleBackClick}
    >
      <ChevronLeft className="h-4 w-4" />
      Back
    </Button>
  );
};
