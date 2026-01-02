"use client";

import { Button } from "@/components/ui/button";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { completeOnboarding } from "./_actions";

export default function OnBoardingPage() {
  const [hasPrivacyConsent, setHasPrivacyConsent] = useState(false);
  const { user } = useUser();
  const router = useRouter();

  const handleSubmit = async (formData: FormData) => {
    if (!hasPrivacyConsent) {
      toast.error("You must accept the privacy policy to continue.");
      return;
    }

    formData.append("hasPrivacyConsent", hasPrivacyConsent.toString());

    const res = await completeOnboarding(formData);
    if (res?.message) {
      await user?.reload();
      router.push("/dashboard");
    }
    if (res?.error) {
      toast.error(res.error);
    }
  };

  return (
    <div className="w-full max-w-md rounded-xl border border-gray-300 bg-white p-8 shadow-md">
      <form action={handleSubmit}>
        <h2 className="mb-4 font-bold text-2xl text-black">
          Data Privacy Consent
        </h2>
        <p className="mb-4 text-black">
          Before you continue, we need your consent to collect and process your
          data. This includes voice recordings and related information that help
          us improve our services and provide you with a better experience.
        </p>
        <p className="mb-4 text-black">
          Your data will be handled in accordance with our Privacy Policy and
          applicable data protection laws including GDPR.
        </p>
        <div className="mb-5 flex items-start">
          <div className="flex h-5 items-center">
            <input
              type="checkbox"
              id="hasPrivacyConsent"
              checked={hasPrivacyConsent}
              onChange={() => setHasPrivacyConsent(!hasPrivacyConsent)}
              className="mt-1 h-4 w-4 cursor-pointer rounded border border-zinc-300 bg-white checked:bg-white"
              style={{
                accentColor: "black",
                backgroundColor: "white",
              }}
              required
            />
          </div>
          <div className="ml-3">
            <label
              htmlFor="hasPrivacyConsent"
              className="cursor-pointer select-none text-base text-black"
            >
              I consent to the collection and processing of my data, including
              voice recordings, as described in the Privacy Policy.
            </label>
          </div>
        </div>
        <Button
          type="submit"
          className="flex w-full items-center justify-center rounded-md bg-zinc-800 px-4 py-3 font-medium text-white transition-colors hover:bg-zinc-700"
          disabled={!hasPrivacyConsent}
        >
          I Agree & Continue
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="ml-2 h-5 w-5"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
              clipRule="evenodd"
            />
          </svg>
        </Button>
      </form>
    </div>
  );
}
