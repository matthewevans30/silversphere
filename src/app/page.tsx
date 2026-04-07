import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Footer from "@/components/Footer";
import { SphereConfigProvider } from "@/components/SphereConfigContext";
import SphereControls from "@/components/SphereControls";

export default function Home() {
  return (
    <SphereConfigProvider>
      <Navbar />
      <Hero />
      <Footer />
      <SphereControls />
    </SphereConfigProvider>
  );
}
