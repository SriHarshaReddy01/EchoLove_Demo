
import AnimatedGridPattern from "@/components/ui/animated-grid-pattern";
import { appName } from "@/lib/config";
import { cn } from "@/lib/utils";
import Link from "next/link";

const AuthLayout = ({ children }: Readonly<React.PropsWithChildren>) => (
  <main className="container relative grid h-dvh max-h-dvh flex-col items-center justify-center bg-zinc-50 lg:max-w-none lg:grid-cols-2 lg:px-0">
    <aside className="relative hidden h-full flex-col bg-zinc-900 p-10 text-white lg:flex dark:border-r">
      <header className="relative z-20 flex items-center font-display font-semibold text-lg">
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
      </header>
      <AnimatedGridPattern
        numSquares={30}
        maxOpacity={0.1}
        duration={3}
        repeatDelay={1}
        className={cn(
          "[mask-image:radial-gradient(500px_circle_at_center,white,transparent)]",
          "inset-0 h-full"
        )}
      />
    </aside>
    <section className="grid h-full place-items-center lg:p-8">
      <article className="mx-auto flex w-full max-w-[400px] flex-col justify-center space-y-6">
        {children}
      </article>
    </section>
  </main>
);

export default AuthLayout;
