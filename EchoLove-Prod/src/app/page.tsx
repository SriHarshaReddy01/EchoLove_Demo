"use client";

import { appName, calendarLink } from "@/lib/config";
import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";
import type { AnimationStyle } from "@/components/magicui/hero-video-dialog";
import Image from "next/image";

const HeroVideoDialog = dynamic(
  () => import("@/components/magicui/hero-video-dialog")
);

interface HeroVideoDialogProps {
  videoSrc: string;
  thumbnailSrc: string;
  thumbnailAlt: string;
  animationStyle: AnimationStyle;
}

const HeroVideo = ({
  videoSrc,
  thumbnailSrc,
  thumbnailAlt,
  animationStyle,
}: HeroVideoDialogProps) => (
  <div className="mx-auto w-full max-w-3xl overflow-hidden rounded-2xl shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_8px_20px_-4px_rgba(0,0,0,0.1)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_8px_20px_-4px_rgba(0,0,0,0.25)]">
    <HeroVideoDialog
      videoSrc={videoSrc}
      thumbnailSrc={thumbnailSrc}
      thumbnailAlt={thumbnailAlt}
      animationStyle={animationStyle}
    />
  </div>
);

interface FeatureProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  comingSoon?: boolean;
}

// Feature component
const Feature = ({ icon, title, description, comingSoon }: FeatureProps) => (
  <div className="group relative rounded-2xl border border-neutral-200 bg-white p-6 transition-all hover:shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_4px_12px_-2px_rgba(0,0,0,0.08)] dark:border-neutral-800 dark:bg-neutral-800/50 dark:hover:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_4px_12px_-2px_rgba(0,0,0,0.2)]">
    {comingSoon && (
      <span className="absolute top-4 right-4 rounded-full bg-neutral-100 px-3 py-1 font-medium text-neutral-500 text-xs dark:bg-neutral-700 dark:text-neutral-300">
        Soon
      </span>
    )}
    <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-700">
      {icon}
    </div>
    <h3 className="mb-2 font-medium text-lg text-neutral-900 dark:text-white">
      {title}
    </h3>
    <p className="text-neutral-500 text-sm leading-relaxed dark:text-neutral-400">
      {description}
    </p>
  </div>
);

interface StepProps {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const Step = ({ title, description, icon }: StepProps) => (
  <div className="relative">
    <div className="flex flex-col items-center space-y-4 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 font-medium text-neutral-900 dark:bg-neutral-800 dark:text-white">
        {icon}
      </div>
      <h3 className="font-medium text-lg text-neutral-900 tracking-tight dark:text-white">
        {title}
      </h3>
      <p className="text-neutral-500 text-sm leading-relaxed dark:text-neutral-400">
        {description}
      </p>
    </div>
  </div>
);

const Home = () => {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-neutral-900">
      <header className="fixed top-0 z-50 w-full border-neutral-200/80 border-b bg-white/90 backdrop-blur-2xl dark:border-neutral-800/80 dark:bg-neutral-900/90">
        <div className="mx-auto flex h-14 max-w-screen-xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2">
            {/* biome-ignore lint/nursery/noImgElement: <explanation> */}
            <img
              src="/logo.jpg"
              alt={appName}
              width={40}
              height={40}
              className="size-10 rounded-xl"
            />
            <span className="font-bold text-lg tracking-tight">{appName}</span>
          </Link>
          <nav className="hidden space-x-8 sm:flex">
            <a
              href="#features"
              className="font-medium text-neutral-600 text-sm transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="font-medium text-neutral-600 text-sm transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
            >
              How it Works
            </a>
            <a
              href="#pricing"
              className="font-medium text-neutral-600 text-sm transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
            >
              Pricing
            </a>
          </nav>
          <div className="flex items-center space-x-5">
            <Link
              href="/sign-in"
              className="hidden font-medium text-neutral-600 text-sm transition-colors hover:text-neutral-900 sm:block dark:text-neutral-400 dark:hover:text-neutral-200"
            >
              Log in
            </Link>
            <Link
              href="/sign-up"
              className="rounded-full bg-neutral-900 px-5 py-1.5 font-medium text-sm text-white transition-all hover:bg-neutral-800 hover:shadow-sm dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
            >
              Start Free
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pt-14">
        {/* Hero Section */}
        <section className="relative">
          <div className="-z-10 absolute inset-0 h-full w-full bg-white dark:bg-neutral-900">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e5e5_1px,transparent_1px),linear-gradient(to_bottom,#e5e5e5_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_-20%,#000_70%,transparent_110%)] dark:bg-[linear-gradient(to_right,#262626_1px,transparent_1px),linear-gradient(to_bottom,#262626_1px,transparent_1px)]" />
          </div>
          <div className="mx-auto max-w-screen-xl px-5 py-20 md:py-28">
            <div className="flex flex-col items-center space-y-10 text-center">
              <div className="max-w-3xl space-y-5">
                <h1 className="font-semibold text-4xl text-neutral-900 tracking-tight sm:text-5xl md:text-6xl dark:text-white">
                  Transform Your Reading into Listening
                </h1>
                <p className="mx-auto max-w-xl text-lg text-neutral-500 leading-relaxed dark:text-neutral-400">
                  Convert any blog post or article into high-quality audio.
                  Experience your content in a whole new way.
                </p>
              </div>

              {/* Hero Video */}
              <HeroVideo
                videoSrc="https://www.youtube.com/embed/ZiKs3Ivb0iY?autoplay=1"
                thumbnailSrc="/app-screenshot.png"
                thumbnailAlt={`See how ${appName} works`}
                animationStyle="from-bottom"
              />

              <div className="flex w-full flex-col justify-center gap-3 sm:flex-row sm:gap-4">
                <Link
                  href="/sign-up"
                  className="rounded-full bg-neutral-900 px-6 py-3 font-medium text-sm text-white transition-all hover:bg-neutral-800 hover:shadow-sm dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
                >
                  Start Converting Now
                </Link>
                <button
                  type="button"
                  className="flex items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-6 py-3 font-medium text-sm transition-all hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700"
                  onClick={() => {
                    document
                      .querySelector(".max-w-3xl.rounded-2xl")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  View Demo <ArrowRightIcon className="size-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section
          id="features"
          className="border-neutral-200 border-t py-20 dark:border-neutral-800"
        >
          <div className="mx-auto max-w-screen-xl px-5">
            <div className="mb-16 text-center">
              <h2 className="mb-3 font-semibold text-3xl text-neutral-900 tracking-tight sm:text-4xl dark:text-white">
                Everything You Need
              </h2>
              <p className="text-lg text-neutral-500 dark:text-neutral-400">
                Powerful features to enhance your listening experience
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, i) => (
                <Feature key={i} {...feature} />
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section
          id="how-it-works"
          className="border-neutral-200 border-t py-20 dark:border-neutral-800"
        >
          <div className="mx-auto max-w-screen-xl px-5">
            <div className="mb-16 text-center">
              <h2 className="mb-3 font-semibold text-3xl text-neutral-900 tracking-tight sm:text-4xl dark:text-white">
                How It Works
              </h2>
              <p className="text-lg text-neutral-500 dark:text-neutral-400">
                Three simple steps to audio conversion
              </p>
            </div>
            <div className="grid gap-8 sm:grid-cols-3">
              {steps.map((step, i) => (
                <Step key={i} {...step} />
              ))}
            </div>
          </div>
        </section>

        {/* Schedule Meeting Section */}
        <section className="border-neutral-200 border-t py-20 dark:border-neutral-800">
          <div className="mx-auto max-w-screen-xl px-5">
            <div className="flex flex-col items-center justify-center">
              <div className="mx-auto max-w-2xl text-center">
                <h2 className="mb-4 font-semibold text-3xl text-neutral-900 tracking-tight sm:text-4xl dark:text-white">
                  Have Questions? Let's Talk
                </h2>
                <p className="mb-8 text-lg text-neutral-500 dark:text-neutral-400">
                  Schedule a personal demo to see how our solution can transform your content experience
                </p>
                <a 
                  href={calendarLink}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-neutral-900 px-8 py-4 font-medium text-sm text-white transition-all hover:bg-neutral-800 hover:shadow-sm dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
                >
                  <svg 
                    className="h-5 w-5" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24" 
                    aria-hidden="true"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={1.5} 
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" 
                    />
                  </svg>
                  Schedule a 30-Minute Demo
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section
          id="pricing"
          className="border-neutral-200 border-t py-20 dark:border-neutral-800"
        >
          <div className="mx-auto max-w-screen-xl px-5">
            <div className="flex flex-col items-center justify-center text-center">
              <div className="relative max-w-xl rounded-3xl border border-neutral-200 bg-white p-10 shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_8px_24px_-4px_rgba(0,0,0,0.08)] dark:border-neutral-800 dark:bg-neutral-800/50 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_8px_24px_-4px_rgba(0,0,0,0.2)]">
                <span className="absolute top-5 right-5 rounded-full bg-neutral-100 px-3 py-1 font-medium text-neutral-500 text-xs dark:bg-neutral-700 dark:text-neutral-300">
                  Soon
                </span>
                <div className="mt-4 mb-6 flex flex-col items-center justify-center">
                  <svg
                    className="mb-6 h-12 w-12 text-neutral-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                  <h3 className="mb-3 font-medium text-2xl text-neutral-900 dark:text-white">
                    Pricing Coming Soon
                  </h3>
                  <p className="mb-6 text-lg text-neutral-500 dark:text-neutral-400">
                    We're working on the perfect pricing structure for you
                  </p>
                  <p className="mb-6 text-neutral-500 dark:text-neutral-400">
                    Until then, enjoy full access to all features
                  </p>
                  <Link
                    href="/sign-up"
                    className="w-full rounded-full bg-neutral-900 px-6 py-3 font-medium text-sm text-white transition-all hover:bg-neutral-800 hover:shadow-sm sm:w-auto dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
                  >
                    Start Free Access
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-neutral-200 border-t dark:border-neutral-800">
        <div className="mx-auto max-w-screen-xl px-5 py-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-neutral-500 text-sm dark:text-neutral-400">
              © 2024 {appName}. All rights reserved.
            </p>
            <div className="flex gap-8">
              <Link
                href="/privacy"
                className="text-neutral-500 text-sm transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="text-neutral-500 text-sm transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
              >
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

const features: FeatureProps[] = [
  {
    icon: (
      <svg
        className="h-5 w-5 text-neutral-500 dark:text-neutral-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M13 10V3L4 14h7v7l9-11h-7z"
        />
      </svg>
    ),
    title: "Instant Conversion",
    description:
      "Convert any article to audio in seconds with our advanced text-to-speech technology",
  },
  {
    icon: (
      <svg
        className="h-5 w-5 text-neutral-500 dark:text-neutral-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
        />
      </svg>
    ),
    title: "Natural Voice",
    description:
      "Use your own voice for a personalized listening experience that sounds just like you",
  },
  {
    icon: (
      <svg
        className="h-5 w-5 text-neutral-500 dark:text-neutral-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
        />
      </svg>
    ),
    title: "Mobile Ready",
    description: "Listen to your articles on any device, online",
  },
  {
    icon: (
      <svg
        className="h-5 w-5 text-neutral-500 dark:text-neutral-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
        />
      </svg>
    ),
    title: "Smart Formatting",
    description:
      "Automatically handles formatting, code blocks, and special content",
  },
  {
    icon: (
      <svg
        className="h-5 w-5 text-neutral-500 dark:text-neutral-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
        />
      </svg>
    ),
    title: "Customizable",
    description:
      "Adjust speed, pitch, and other settings to match your preferences",
    comingSoon: true,
  },
  {
    icon: (
      <svg
        className="h-5 w-5 text-neutral-500 dark:text-neutral-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
        />
      </svg>
    ),
    title: "Easy Export",
    description:
      "Currently export to MP3 format. Additional formats coming soon",
  },
];

const steps = [
  {
    title: "Paste URL or Text",
    description:
      "Simply paste the blog post URL or content you want to convert",
    icon: (
      <svg
        className="h-5 w-5 text-neutral-500 dark:text-neutral-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
        />
      </svg>
    ),
  },
  {
    title: "Choose Voice",
    description: "Select from our collection of natural-sounding voices",
    icon: (
      <svg
        className="h-5 w-5 text-neutral-500 dark:text-neutral-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
        />
      </svg>
    ),
  },
  {
    title: "Start Listening",
    description: "Get your audio version instantly and start listening",
    icon: (
      <svg
        className="h-5 w-5 text-neutral-500 dark:text-neutral-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
];

export default Home;
