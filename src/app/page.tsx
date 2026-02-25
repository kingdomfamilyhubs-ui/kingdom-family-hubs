
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Users, Shield } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-6 max-w-7xl mx-auto w-full">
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
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center max-w-7xl mx-auto space-y-16 py-20">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="animate-fade-in space-y-8">
            {/* Badge */}
            <div className="inline-block bg-secondary px-6 py-2 rounded-full">
              <span className="text-xs font-bold tracking-[0.2em] text-primary uppercase">
                Kingdom Family Hubs Network
              </span>
            </div>

            {/* Headline */}
            <div className="space-y-0">
              <h1 className="text-6xl md:text-9xl leading-[0.85] text-[#1a202c]">
                Your First
              </h1>
              <h1 className="text-6xl md:text-9xl leading-[0.85] italic text-primary">
                Ministry
              </h1>
              <h1 className="text-6xl md:text-9xl leading-[0.85] text-[#d1d5db]">
                Before Another
              </h1>
            </div>

            {/* Subheadline */}
            <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto leading-relaxed font-medium">
              Join a strategic neighborhood community dedicated to family transformation, 
              spiritual oversight, and global intercession.
              <br />
              <span className="text-sm opacity-60 mt-2 block italic">Acts 20:20 & Malachi 4:6</span>
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col w-full max-w-md mx-auto gap-4 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <Button asChild className="h-16 rounded-full bg-primary hover:bg-primary/90 text-lg font-bold uppercase tracking-widest shadow-xl shadow-primary/30">
              <Link href="/login" className="flex items-center justify-center gap-2">
                Join the Vision
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            
            <Button asChild variant="outline" className="h-16 rounded-full border-slate-200 bg-white text-slate-500 text-lg font-bold uppercase tracking-widest hover:bg-slate-50">
              <Link href="/login">
                Citizen Login
              </Link>
            </Button>
          </div>
        </div>

        {/* Establish Your Hub Card */}
        <section className="w-full max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <div className="bg-[#0b0e14] rounded-[3rem] p-10 md:p-16 relative overflow-hidden shadow-2xl">
            {/* Shield Watermark */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
              <svg width="400" height="400" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>

            <div className="relative z-10 space-y-8">
              <h2 className="text-white font-headline italic text-4xl md:text-6xl leading-[0.9] font-black uppercase tracking-tighter">
                Establish Your Hub
              </h2>
              
              <p className="text-slate-400 text-lg md:text-xl font-medium leading-relaxed max-w-md mx-auto">
                We are raising a global army of families. If there isn't a hub in your city yet, we will equip you to establish the first gathering in your neighborhood.
              </p>

              <div className="pt-4">
                <Button asChild className="bg-white text-[#0b0e14] hover:bg-slate-100 h-16 rounded-full px-12 text-lg font-bold uppercase tracking-widest shadow-lg">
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
      <footer className="py-12 px-6 border-t border-slate-100 mt-20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2 grayscale opacity-50">
            <div className="bg-primary p-1.5 rounded-md">
              <Users className="h-4 w-4 text-white" />
            </div>
            <span className="font-headline text-sm tracking-tighter">FAMILY HUB</span>
          </div>
          <div className="flex gap-8 text-xs font-bold tracking-widest uppercase text-muted-foreground">
            <Link href="#" className="hover:text-primary transition-colors">Privacy</Link>
            <Link href="#" className="hover:text-primary transition-colors">Terms</Link>
            <Link href="#" className="hover:text-primary transition-colors">Contact</Link>
          </div>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            © 2024 Kingdom Family Hubs Network
          </p>
        </div>
      </footer>
    </div>
  );
}
