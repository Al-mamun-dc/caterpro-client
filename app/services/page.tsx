const SERVICES = [
  { id: "wedding", label: "Wedding Catering" },
  { id: "corporate", label: "Corporate Catering" },
  { id: "birthday", label: "Birthday Catering" },
  { id: "outdoor", label: "Outdoor Event Catering" },
  { id: "family", label: "Family Gathering Catering" },
] as const

export const metadata = {
  title: "Catering Services | CaterPro",
}

export default function ServicesPage() {
  return (
    <main className="w-full bg-[#FBF9F5]">
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="h-px w-8 rounded-full bg-[#C5A059]"
          />
          <span className="text-xs font-semibold tracking-[0.18em] text-[#B68C45] uppercase">
            CaterPro Services
          </span>
        </div>

        <h1 className="mt-5 text-3xl leading-[1.14] font-semibold tracking-[-0.03em] text-[#143D2B] sm:text-4xl lg:text-[3.1rem]">
          Catering Services
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4A5750] sm:text-lg">
          Discover trusted catering services for weddings, corporate events,
          birthdays, and special occasions.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => (
            <section
              key={service.id}
              id={service.id}
              className="scroll-mt-24 rounded-2xl border border-[#143D2B]/10 bg-white/70 p-6 shadow-[0_8px_24px_rgba(20,61,43,0.05)]"
            >
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-[#C5A059]"
                />
                <h2 className="text-base font-semibold text-[#143D2B]">
                  {service.label}
                </h2>
              </div>
            </section>
          ))}
        </div>
      </section>
    </main>
  )
}
