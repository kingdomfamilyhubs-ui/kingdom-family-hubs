
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Users, Shield } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0b0e14] flex flex-col font-body selection:bg-primary/20 text-white">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-10 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-4">
          <div className="bg-primary p-3 rounded-2xl shadow-xl shadow-primary/20">
            <Users className="h-6 w-6 text-white" />
          </div>
          <div className="flex flex-col leading-[0.85]">
            <span className="font-headline text-2xl italic tracking-tighter text-white uppercase">FAMILY HUB</span>
            <span className="text-[10px] font-black tracking-[0.4em] text-primary uppercase mt-1.5">THE MANDATE</span>
          </div>
        </div>
        <div className="flex items-center gap-10">
          <Link href="/login" className="text-[11px] font-black tracking-[0.3em] uppercase hover:text-primary transition-colors text-slate-400 hidden sm:block">
            Login
          </Link>
          <Button asChild size="lg" className="rounded-full bg-white text-black hover:bg-slate-100 shadow-2xl h-14 sm:h-16 px-8 sm:px-12">
            <Link href="/login">Join network</Link>
          </Button>
        </div>
      </nav>

      {/* Hero Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center max-w-7xl mx-auto space-y-16 sm:space-y-24 py-16 sm:py-24">
        <div className="max-w-6xl mx-auto space-y-12 sm:space-y-16">
          <div className="animate-fade-in space-y-8 sm:space-y-10">
            {/* Badge */}
            <div className="inline-block bg-white/5 px-6 sm:px-8 py-2 sm:py-2.5 rounded-full border border-white/10">
              <span className="text-[8px] sm:text-[10px] font-black tracking-[0.4em] text-primary uppercase">
                KINGDOM FAMILY HUBS NETWORK
              </span>
            </div>

            {/* Headline - High-Fidelity Style */}
            <div className="space-y-2 sm:space-y-4">
              <h1 className="text-5xl sm:text-7xl md:text-[11rem] leading-[0.8] font-headline font-black uppercase tracking-tighter text-white">
                Your First
              </h1>
              <h1 className="text-5xl sm:text-7xl md:text-[11rem] leading-[0.8] font-headline font-black italic uppercase tracking-tighter text-primary">
                Ministry
              </h1>
              <h1 className="text-5xl sm:text-7xl md:text-[11rem] leading-[0.8] font-headline font-black uppercase tracking-tighter text-white/20">
                Before Another
              </h1>
            </div>

            {/* Subheadline */}
            <p className="text-slate-400 text-lg sm:text-xl md:text-3xl max-w-4xl mx-auto leading-relaxed font-medium italic px-4">
              A strategic global network of neighborhood communities dedicated to 
              <span className="text-white"> family transformation</span>, 
              spiritual oversight, and territorial intercession.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row w-full max-w-2xl mx-auto gap-4 sm:gap-6 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <Button asChild size="lg" className="flex-1 h-16 sm:h-20 rounded-full bg-primary hover:bg-primary/90 text-sm shadow-2xl shadow-primary/40">
              <Link href="/login" className="flex items-center justify-center gap-3">
                Join the Vision
                <ArrowRight className="h-6 w-6" />
              </Link>
            </Button>
            
            <Button asChild variant="outline" size="lg" className="flex-1 h-16 sm:h-20 rounded-full border-2 border-white/10 bg-white/5 text-white text-sm hover:bg-white/10">
              <Link href="/login">
                Citizen Login
              </Link>
            </Button>
          </div>
        </div>

        {/* Establish Your Hub Card */}
        <section className="w-full max-w-4xl mx-auto animate-fade-in px-4" style={{ animationDelay: '0.4s' }}>
          <div className="bg-white/5 rounded-[3rem] sm:rounded-[5rem] p-10 sm:p-16 md:p-32 relative overflow-hidden shadow-2xl border border-white/10">
            {/* Shield Watermark */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
              <Shield className="w-[300px] h-[300px] sm:w-[600px] sm:h-[600px]" color="white" strokeWidth={1} />
            </div>

            <div className="relative z-10 space-y-8 sm:space-y-12">
              <div className="space-y-2 sm:space-y-4">
                <h2 className="text-white font-headline italic text-4xl sm:text-6xl md:text-[9rem] leading-[0.8] font-black uppercase tracking-tighter">
                  Establish
                </h2>
                <h2 className="text-white font-headline italic text-4xl sm:text-6xl md:text-[9rem] leading-[0.8] font-black uppercase tracking-tighter">
                  Your Hub
                </h2>
              </div>
              
              <p className="text-slate-400 text-lg sm:text-xl md:text-3xl font-medium leading-relaxed max-w-2xl mx-auto italic px-4">
                We are raising a decentralized force of kingdom families. 
                If your city lacks a sector, we will equip you to coordinate 
                the first gathering in your neighborhood.
              </p>

              <div className="pt-6 sm:pt-10">
                <Button asChild size="lg" className="bg-white text-black hover:bg-slate-100 h-16 sm:h-20 px-12 sm:px-20 text-sm shadow-2xl transition-transform hover:scale-105 active:scale-95">
                  <Link href="/login">
                    Apply to Gather
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-16 sm:py-24 px-6 border-t border-white/5 mt-16 sm:mt-24">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12 sm:gap-16">
          <div className="flex items-center gap-4 grayscale opacity-40">
            <div className="bg-primary p-2.5 rounded-xl">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-headline text-xl tracking-tighter">FAMILY HUB</span>
              <span className="text-[9px] font-black tracking-widest uppercase">The Mandate</span>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-8 sm:gap-12 text-[10px] sm:text-[11px] font-black tracking-[0.3em] uppercase text-slate-500">
            <Link href="/privacy" className="hover:text-primary transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-primary transition-colors">Terms</Link>
            <Link href="/support" className="hover:text-primary transition-colors">Support</Link>
          </div>
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em] text-center">
            © 2024 KINGDOM FAMILY HUBS NETWORK
          </p>
        </div>
      </footer>
    </div>
  );
}
