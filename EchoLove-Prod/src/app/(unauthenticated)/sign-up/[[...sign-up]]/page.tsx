import { Loader2 } from "lucide-react";
import type { Metadata } from "next";
import dynamic from "next/dynamic";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Enter your details to get started.",
};

export default dynamic(
  () => import("@/features/auth/components/sign-up").then((mod) => mod.SignUp),
  {
    loading: () => <Loader2 className="size-10 animate-spin" />,
  }
);
