
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Users, Shield } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col font-body">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-8 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-4">
          <div className="bg-primary p-2.5 rounded-[1.2rem] shadow-lg shadow-primary/20">
            <Users className="h-6 w-6 text-white" />
          </div>
          <div className="flex flex-col leading-[0.85]">
            <span className="font-headline text-2xl italic tracking-tighter text-[#1e293b] uppercase">FAMILY HUB</span>
            <span className="text-[10px] font-black tracking-[0.3em] text-primary uppercase mt-1">THE MANDATE</span>
          </div>
        </div>
        <div className="flex items-center gap-8">
          <Link href="/login" className="text-[11px] font-black tracking-widest uppercase hover:text-primary transition-colors text-slate-500">
            Login
          </Link>
          <Button asChild className="rounded-full bg-primary hover:bg-primary/90 px-8 h-12 uppercase tracking-widest font-black text-xs shadow-xl shadow-primary/20">
            <Link href="/login">Join the network</Link>
          </Button>
        </div>
      </nav>

      {/* Hero Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center max-w-7xl mx-auto space-y-20 py-20">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="animate-fade-in space-y-8">
            {/* Badge */}
            <div className="inline-block bg-secondary px-6 py-2 rounded-full border border-primary/10">
              <span className="text-[10px] font-black tracking-[0.3em] text-primary uppercase">
                KINGDOM FAMILY HUBS NETWORK
              </span>
            </div>

            {/* Headline - Bold Italic Uppercase Style */}
            <div className="space-y-2">
              <h1 className="text-6xl md:text-[10rem] leading-[0.85] font-headline font-black uppercase tracking-tighter text-[#1a202c]">
                Your First
              </h1>
              <h1 className="text-6xl md:text-[10rem] leading-[0.85] font-headline font-black italic uppercase tracking-tighter text-primary">
                Ministry
              </h1>
              <h1 className="text-6xl md:text-[10rem] leading-[0.85] font-headline font-black uppercase tracking-tighter text-[#d1d5db]">
                Before Another
              </h1>
            </div>

            {/* Subheadline */}
            <p className="text-muted-foreground text-lg md:text-2xl max-w-3xl mx-auto leading-relaxed font-medium">
              A strategic global network of neighborhood communities dedicated to 
              <span className="text-slate-900"> family transformation</span>, 
              spiritual oversight, and territorial intercession.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row w-full max-w-xl mx-auto gap-4 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <Button asChild className="flex-1 h-20 rounded-full bg-primary hover:bg-primary/90 text-sm font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/30">
              <Link href="/login" className="flex items-center justify-center gap-2">
                Join the Vision
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            
            <Button asChild variant="outline" className="flex-1 h-20 rounded-full border-2 border-slate-200 bg-white text-slate-500 text-sm font-black uppercase tracking-[0.2em] hover:bg-slate-50">
              <Link href="/login">
                Citizen Login
              </Link>
            </Button>
          </div>
        </div>

        {/* Establish Your Hub Card - Visual Replica of requested style */}
        <section className="w-full max-w-3xl mx-auto animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <div className="bg-[#0b0e14] rounded-[4rem] p-12 md:p-24 relative overflow-hidden shadow-[0_40px_80px_-15px_rgba(0,0,0,0.3)]">
            {/* Shield Watermark */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
              <svg width="500" height="500" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>

            <div className="relative z-10 space-y-10">
              <div className="space-y-2">
                <h2 className="text-white font-headline italic text-5xl md:text-8xl leading-[0.85] font-black uppercase tracking-tighter">
                  Establish
                </h2>
                <h2 className="text-white font-headline italic text-5xl md:text-8xl leading-[0.85] font-black uppercase tracking-tighter">
                  Your Hub
                </h2>
              </div>
              
              <p className="text-slate-400 text-lg md:text-2xl font-medium leading-relaxed max-w-xl mx-auto">
                We are raising a decentralized force of kingdom families. 
                If your city lacks a sector, we will equip you to coordinate 
                the first gathering in your neighborhood.
              </p>

              <div className="pt-6">
                <Button asChild className="bg-white text-[#0b0e14] hover:bg-slate-100 h-20 rounded-full px-16 text-sm font-black uppercase tracking-[0.2em] shadow-2xl transition-transform hover:scale-105">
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
      <footer className="py-16 px-6 border-t border-slate-100 mt-20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12">
          <div className="flex items-center gap-4 grayscale opacity-40">
            <div className="bg-primary p-2 rounded-xl">
              <Users className="h-5 w-5 text-white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-headline text-lg tracking-tighter">FAMILY HUB</span>
              <span className="text-[8px] font-black tracking-widest uppercase">The Mandate</span>
            </div>
          </div>
          <div className="flex gap-10 text-[10px] font-black tracking-[0.2em] uppercase text-muted-foreground">
            <Link href="#" className="hover:text-primary transition-colors">Privacy Protocol</Link>
            <Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link>
            <Link href="#" className="hover:text-primary transition-colors">Support Signal</Link>
          </div>
          <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em]">
            © 2024 KINGDOM FAMILY HUBS NETWORK
          </p>
        </div>
      </footer>
    </div>
  );
}
