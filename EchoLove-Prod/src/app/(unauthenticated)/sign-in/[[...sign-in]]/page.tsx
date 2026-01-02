import { Loader2 } from "lucide-react";
import type { Metadata } from "next";
import dynamic from "next/dynamic";

export const metadata: Metadata = {
  title: "Welcome back",
  description: "Enter your details to sign in.",
};

export default dynamic(
  () => import("@/features/auth/components/sign-in").then((mod) => mod.SignIn),
  {
    loading: () => <Loader2 className="size-10 animate-spin" />,
  }
);
