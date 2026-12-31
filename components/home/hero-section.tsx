
import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function HeroSection() {
  return (
    <main className="w-full bg-[#FBF9F5]">
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="h-px w-8 rounded-full bg-[#C5A059]"
              />
              <span className="text-xs font-semibold tracking-[0.18em] text-[#B68C45] uppercase">
                Catering Service Management Platform
              </span>
            </div>

            <h1 className="mt-5 text-3xl leading-[1.14] font-semibold tracking-[-0.03em] text-[#143D2B] sm:text-4xl lg:text-[3.1rem] xl:text-[3.5rem]">
              Make Every Event Unforgettable with the{" "}
              <span className="text-[#B68C45]">Perfect Catering</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4A5750] sm:text-lg">
              Discover trusted catering services for weddings, corporate events,
              birthdays, and special occasions. Find the perfect package and
              make your celebration memorable with CaterPro.
            </p>

            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
              <Button
                nativeButton={false}
                render={<Link href="/services" />}
                className="h-12 w-full cursor-pointer rounded-xl border-transparent bg-[#143D2B] px-6 text-sm font-semibold text-[#FBF9F5] shadow-[0_10px_24px_rgba(20,61,43,0.18)] transition-colors duration-200 hover:bg-[#0F3123] hover:text-[#FBF9F5] sm:w-auto sm:text-base"
              >
                Explore Catering Services
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>

              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/register" />}
                className="h-12 w-full cursor-pointer rounded-xl border-[#143D2B]/25 bg-transparent px-6 text-sm font-semibold text-[#143D2B] transition-colors duration-200 hover:border-[#143D2B]/40 hover:bg-[#143D2B]/5 hover:text-[#143D2B] sm:w-auto sm:text-base"
              >
                Become a Catering Partner
              </Button>
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 hidden rounded-[2rem] border border-[#C5A059]/40 lg:block"
            />

            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[#143D2B]/10 bg-[#143D2B] shadow-[0_24px_56px_rgba(20,61,43,0.14)] sm:aspect-[16/11] lg:aspect-[5/4]">
              <Image
                src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1400&q=80"
                alt="Elegantly arranged catering table at a celebration event"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
