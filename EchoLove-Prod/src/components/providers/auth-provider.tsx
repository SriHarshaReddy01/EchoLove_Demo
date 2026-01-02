"use client";

import { ClerkProvider } from "@clerk/nextjs";
import type { Theme } from "@clerk/types";
import type { ComponentProps } from "react";

import { tailwind } from "@/lib/tailwindcss/index";

export const AuthProvider = (
  properties: ComponentProps<typeof ClerkProvider>
) => {
  const variables: Theme["variables"] = {
    // Core
    fontFamily: tailwind.theme.fontFamily.sans.join(", "),
    fontFamilyButtons: tailwind.theme.fontFamily.sans.join(", "),
    fontSize: tailwind.theme.fontSize.sm[0],
    fontWeight: {
      bold: tailwind.theme.fontWeight.bold,
      normal: tailwind.theme.fontWeight.normal,
      medium: tailwind.theme.fontWeight.medium,
    },
    spacingUnit: tailwind.theme.spacing[4],
  };

  const elements: Theme["elements"] = {
    dividerLine: "bg-border",
    socialButtonsIconButton: "bg-card",
    navbarButton: "text-foreground",
    organizationSwitcherTrigger__open: "bg-background",
    organizationPreviewMainIdentifier: "text-foreground",
    organizationSwitcherTriggerIcon: "text-muted-foreground",
    organizationPreview__organizationSwitcherTrigger: "gap-2",
    organizationPreviewAvatarContainer: "shrink-0",
  };

  return <ClerkProvider {...properties} appearance={{ variables, elements }} />;
};
