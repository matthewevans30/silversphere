import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  robots: { index: false, follow: false },
  title: "Book a Call — Silver Sphere",
  description: "Book a time that works for you.",
};

export default function CalendarPage() {
  const calUser = process.env.NEXT_PUBLIC_CAL_USERNAME;
  const calEvent = process.env.NEXT_PUBLIC_CAL_EVENT;
  const calPath = calEvent ? `${calUser}/${calEvent}` : calUser;
  const calUrl = calUser ? `https://cal.com/${calPath}?theme=dark` : null;

  return (
    <>
      <Navbar />
      <main className="bg-surface min-h-screen pt-20">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-24">
          <div className="text-center mb-12">
            <span className="font-mono text-[11px] tracking-widest uppercase text-[#8a8a8a]">
              Schedule
            </span>
            <h1 className="font-headline font-black tracking-tighter uppercase metal-text text-5xl md:text-6xl mt-4 mb-4">
              Book a Call
            </h1>
            <p className="text-[#909090] font-light leading-relaxed max-w-2xl mx-auto">
              Pick a time that works for you for a free 30-minute discovery
              consultation.
            </p>
          </div>

          <div className="relative max-w-5xl mx-auto">
            <div
              className="relative bg-[#151515] border border-white/[0.06] overflow-hidden"
              style={{ boxShadow: "0 4px 40px rgba(0,0,0,0.6)" }}
            >
              <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-white/20 z-10" />
              <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-white/20 z-10" />
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-white/20 z-10" />
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-white/20 z-10" />

              {calUrl ? (
                <iframe
                  src={calUrl}
                  title="Book a call"
                  className="w-full block"
                  style={{ height: "min(1200px, 90vh)", border: 0 }}
                  allow="camera; microphone; fullscreen"
                />
              ) : (
                <div className="p-16 text-center text-[#909090] font-light">
                  Calendar not configured. Set{" "}
                  <code className="font-mono text-[#c8c8c8]">
                    NEXT_PUBLIC_CAL_USERNAME
                  </code>{" "}
                  in your environment.
                </div>
              )}
            </div>
          </div>

          <p className="mt-10 text-center text-[#8a8a8a] text-sm font-light max-w-2xl mx-auto">
            Prefer to send a message first?{" "}
            <a
              href="/contact"
              className="text-[#7cd6c5] hover:text-[#a0e8da] transition-colors"
            >
              Head to the contact form →
            </a>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
