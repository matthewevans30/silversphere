import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import NewsletterSection from "@/components/NewsletterSection";

export const metadata = {
  title: "Subscribe — Silver Sphere",
  description:
    "One short email a week on practical AI, automations, and tools that actually move the needle.",
};

export default function SubscribePage() {
  return (
    <>
      <Navbar />
      <main className="bg-black min-h-screen pt-20">
        <div className="max-w-3xl mx-auto px-6 md:px-12 pt-10 text-center">
          <span className="font-mono text-[10px] tracking-widest uppercase text-[#444]">
            Subscribe
          </span>
          <h1 className="font-headline font-black tracking-tighter uppercase metal-text text-5xl md:text-6xl mt-4 mb-4">
            Stay in the loop
          </h1>
          <p className="text-[#909090] font-light leading-relaxed max-w-xl mx-auto">
            Drop your email below for a weekly short on what&rsquo;s worth
            paying attention to in AI and automation for businesses. Real
            workflows, real tools. No fluff.
          </p>
        </div>
        <NewsletterSection source="subscribe" />
      </main>
      <Footer />
    </>
  );
}
