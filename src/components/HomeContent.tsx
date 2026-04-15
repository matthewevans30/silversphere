"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import heroBg from "@/assets/e30b77a5-3bcb-4ded-8f93-776add6d8420.jpg";
import Hero from "@/components/Hero";
import WhatWeDo from "@/components/WhatWeDo";
import Pillars from "@/components/Pillars";
import BottomCTA from "@/components/BottomCTA";
import Footer from "@/components/Footer";
import PartnerBanner from "@/components/PartnerBanner";

const DotGridColor = dynamic(() => import("@/components/DotGridColor"), {
  ssr: false,
});

export default function HomeContent() {
  const [textReady, setTextReady] = useState(false);
  const [vh, setVh] = useState(0);
  const vhRef = useRef(0);

  useEffect(() => {
    const update = () => {
      vhRef.current = window.innerHeight;
      setVh(window.innerHeight);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <>
      <Navbar />
      <main>
        {/* Canvas zone — hero + bleed into What We Do */}
        <div className="relative bg-black">
          {/* Background image */}
          <Image
            src={heroBg}
            alt=""
            fill
            className="object-cover opacity-10 pointer-events-none"
            priority
          />

          {/* Halftone + sphere canvas — extends 40vh below hero */}
          <div className="absolute top-0 left-0 w-full h-[140vh] z-0 pointer-events-none overflow-hidden">
            <DotGridColor
              onSweepComplete={() => setTextReady(true)}
              viewportHeight={vh}
            />
          </div>

          {/* Gradient veil behind text */}
          <div
            className="absolute top-0 left-0 w-full h-[140vh] z-[21] pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 55% 70% at 22% 36%, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.28) 55%, transparent 100%)",
            }}
          />

          <Hero textReady={textReady} />

          {/* Hero bottom fade to black */}
          <div
            className="absolute bottom-0 left-0 w-full h-[20vh] z-[22] pointer-events-none"
            style={{
              background: "linear-gradient(to bottom, transparent, black)",
            }}
          />

          <PartnerBanner />
        </div>

        {/* Black → gray transition into services */}
        <div
          className="h-24 pointer-events-none"
          style={{
            background: "linear-gradient(to bottom, black, #131313)",
          }}
        />

        <WhatWeDo />
        <Pillars />
        <BottomCTA />
      </main>
      <Footer />
    </>
  );
}
