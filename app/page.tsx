import HeroSection from "@/components/hero-section"
import HowItWorks from "@/components/how-it-works"

export default function Home() {
  return (
    <main>
      <HeroSection />

      <div className="bg-red-500 py-20 text-center text-3xl font-bold text-white">
        TEST SECTION
      </div>

      <HowItWorks />
    </main>
  )
}