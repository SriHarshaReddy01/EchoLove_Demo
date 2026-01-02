import { Shell } from "@/components/shells/shell";
import { Separator } from "@/components/ui/separator";
import { appName, privacy } from "@/lib/config";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: `Privacy Policy | ${appName}`,
  description: "Privacy Policy for using our service.",
};

export default function PrivacyPage() {
  return (
    <Shell className="max-w-5xl py-12">
      <div className="space-y-6">
        <div>
          <h1 className="font-bold font-heading text-4xl">
            Privacy Policy
          </h1>
          <p className="text-muted-foreground">
            Last updated: {privacy.lastUpdated} | Version {privacy.version}
          </p>
        </div>
        <Separator className="my-6" />

        <div className="space-y-10">
          {privacy.sections.map((section, index) => (
            <section key={index} className="space-y-3">
              <h2
                className="font-heading font-semibold text-2xl"
                id={section.title.toLowerCase().replace(/\s+/g, "-")}
              >
                {section.title}
              </h2>
              <p className="text-muted-foreground leading-7">
                {section.content}
              </p>
            </section>
          ))}
        </div>

        <Separator className="my-6" />

        <div className="pt-4">
          <p className="text-muted-foreground text-sm">
            If you have any questions about our Privacy Policy, please{" "}
            <Link
              href="/contact"
              className="font-medium underline underline-offset-4"
            >
              contact us
            </Link>
            .
          </p>
          <div className="mt-4 flex gap-4 text-sm">
            <Link href="/" className="font-medium underline underline-offset-4">
              Back to home
            </Link>
            <Link href="/terms" className="font-medium underline underline-offset-4">
              Terms and Conditions
            </Link>
          </div>
        </div>
      </div>
    </Shell>
  );
} 