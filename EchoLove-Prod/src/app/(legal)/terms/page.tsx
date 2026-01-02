import { Shell } from "@/components/shells/shell";
import { Separator } from "@/components/ui/separator";
import { appName, terms } from "@/lib/config";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: `Terms and Conditions | ${appName}`,
  description: "Terms and Conditions for using our service.",
};

export default function TermsPage() {
  return (
    <Shell className="max-w-5xl py-12">
      <div className="space-y-6">
        <div>
          <h1 className="font-bold font-heading text-4xl">
            Terms and Conditions
          </h1>
          <p className="text-muted-foreground">
            Last updated: {terms.lastUpdated} | Version {terms.version}
          </p>
        </div>
        <Separator className="my-6" />

        <div className="space-y-10">
          {terms.sections.map((section, index) => (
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
            If you have any questions about these Terms and Conditions, please{" "}
            <Link
              href="/contact"
              className="font-medium underline underline-offset-4"
            >
              contact us
            </Link>
            .
          </p>
          <p className="mt-4 text-muted-foreground text-sm">
            <Link href="/" className="font-medium underline underline-offset-4">
              Back to home
            </Link>
          </p>
        </div>
      </div>
    </Shell>
  );
}
