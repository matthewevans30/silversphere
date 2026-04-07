import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import BentoGrid from "@/components/BentoGrid";
import TechStack from "@/components/TechStack";
import Footer from "@/components/Footer";
import { SphereConfigProvider } from "@/components/SphereConfigContext";
import SphereControls from "@/components/SphereControls";

export default function Home() {
  return (
    <SphereConfigProvider>
      <Navbar />
      <Hero />
      <main className="pb-20 px-6 md:px-12 max-w-7xl mx-auto">
        <BentoGrid />
        <TechStack />
      </main>
      <Footer />
      <SphereControls />
    </SphereConfigProvider>
  );
}
