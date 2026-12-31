
import {
  Search,
  ClipboardList,
  FileCheck,
  PartyPopper,
  ArrowRight,
} from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Explore Catering Packages",
    description:
      "Browse our catering packages and find the perfect menu for your event.",
    icon: Search,
    color: "bg-green-100 text-green-700",
  },
  {
    number: "02",
    title: "Submit Your Event Requirements",
    description:
      "Share your event date, location, guest count, and special requirements.",
    icon: ClipboardList,
    color: "bg-orange-100 text-orange-700",
  },
  {
    number: "03",
    title: "Confirm Your Quotation",
    description:
      "Review the quotation, check the details, and confirm your booking.",
    icon: FileCheck,
    color: "bg-blue-100 text-blue-700",
  },
  {
    number: "04",
    title: "Enjoy Your Event",
    description:
      "Relax and enjoy your special day while our team takes care of the catering.",
    icon: PartyPopper,
    color: "bg-pink-100 text-pink-700",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-[#FBF9F5] py-20">
      <div className="mx-auto max-w-7xl px-6">

        {/* Section Heading */}
        <div className="mb-14 text-center">
          <p className="mb-3 font-semibold uppercase tracking-widest text-green-700">
            Simple Process
          </p>

          <h2 className="text-3xl font-bold text-gray-900 md:text-4xl">
            How CaterPro Works
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-gray-600">
            Planning your perfect event is easy with CaterPro.
            Follow these four simple steps to get started.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="group relative rounded-2xl border border-gray-100 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                {/* Step Number */}
                <div className="mb-6 flex items-center justify-between">
                  <span className="text-4xl font-bold text-gray-200">
                    {step.number}
                  </span>

                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-xl ${step.color}`}
                  >
                    <Icon size={28} />
                  </div>
                </div>

                {/* Content */}
                <h3 className="mb-3 text-xl font-bold text-gray-900">
                  {step.title}
                </h3>

                <p className="text-sm leading-7 text-gray-600">
                  {step.description}
                </p>

                {/* Arrow */}
                {index !== steps.length - 1 && (
                  <div className="absolute -right-4 top-1/2 z-10 hidden -translate-y-1/2 rounded-full border bg-white p-2 text-green-700 shadow-sm lg:block">
                    <ArrowRight size={18} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
