import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Users } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="bg-primary p-2 rounded-lg">
            <Users className="h-6 w-6 text-white" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-headline text-xl tracking-tighter">FAMILY HUB</span>
            <span className="text-[10px] font-bold tracking-[0.2em] text-primary uppercase">The Mandate</span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="text-sm font-bold tracking-widest uppercase hover:text-primary transition-colors">
            Login
          </Link>
          <Button className="rounded-full bg-primary hover:bg-primary/90 px-8 h-10 uppercase tracking-widest font-bold text-xs shadow-lg shadow-primary/20">
            Join
          </Button>
        </div>
      </nav>

      {/* Hero Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center max-w-4xl mx-auto space-y-12 pb-20">
        <div className="animate-fade-in space-y-8">
          {/* Badge */}
          <div className="inline-block bg-secondary px-6 py-2 rounded-full">
            <span className="text-xs font-bold tracking-[0.2em] text-primary uppercase">
              Kingdom Family Hubs Network
            </span>
          </div>

          {/* Headline */}
          <div className="space-y-0">
            <h1 className="text-6xl md:text-8xl leading-[0.85] text-[#1a202c]">
              Your First
            </h1>
            <h1 className="text-6xl md:text-8xl leading-[0.85] italic text-primary">
              Ministry
            </h1>
            <h1 className="text-6xl md:text-8xl leading-[0.85] text-[#d1d5db]">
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
        <div className="flex flex-col w-full max-w-md gap-4 animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <Button asChild className="h-14 rounded-full bg-primary hover:bg-primary/90 text-lg font-bold uppercase tracking-widest shadow-xl shadow-primary/30">
            <Link href="/dashboard" className="flex items-center justify-center gap-2">
              Join the Vision
              <ArrowRight className="h-5 w-5" />
            </Link>
          </Button>
          
          <Button asChild variant="outline" className="h-14 rounded-full border-muted bg-[#f8fafc] text-muted-foreground text-lg font-bold uppercase tracking-widest hover:bg-muted/50">
            <Link href="/dashboard">
              Citizen Login
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}