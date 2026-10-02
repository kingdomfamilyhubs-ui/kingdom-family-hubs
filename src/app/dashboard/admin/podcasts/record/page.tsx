"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Mic, 
  Square, 
  Trash2, 
  Save, 
  Loader2, 
  ChevronLeft, 
  Signal, 
  ShieldCheck, 
  Zap,
  Volume2,
  Lock,
  Copy,
  Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { storeMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";

/**
 * Professional Acoustic Waveform Visualization
 */
function BigRecordingWaveform({ isRecording, analyzerData }: { isRecording: boolean, analyzerData: number[] }) {
  return (
    <div className="flex items-end justify-center gap-1.5 h-64 md:h-80 w-full px-10">
      {analyzerData.map((h, i) => (
        <div 
          key={i} 
          className={cn(
            "w-2 rounded-full transition-all duration-75",
            isRecording ? "bg-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.5)]" : "bg-white/10"
          )}
          style={{ 
            height: isRecording ? `${Math.max(8, h)}%` : '8px',
            opacity: isRecording ? 0.4 + (h / 100) : 0.1
          }} 
        />
      ))}
    </div>
  );
}

export default function PodcastRecordingRoom() {
  const router = useRouter();
  const { toast } = useToast();
  
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [waveform, setWaveform] = useState<number[]>(new Array(40).fill(0));
  
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const recordingInterval = useRef<NodeJS.Timeout | null>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      if (recordingInterval.current) clearInterval(recordingInterval.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioContextClass();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyzer = audioCtx.createAnalyser();
      analyzer.fftSize = 128;
      source.connect(analyzer);
      analyzerRef.current = analyzer;

      const bufferLength = analyzer.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const updateWaveform = () => {
        if (!analyzerRef.current) return;
        analyzerRef.current.getByteFrequencyData(dataArray);
        
        const simplified = Array.from({ length: 40 }, (_, i) => {
          const idx = Math.floor(i * (bufferLength / 40));
          return (dataArray[idx] / 255) * 100;
        });
        setWaveform(simplified);
        animationFrameRef.current = requestAnimationFrame(updateWaveform);
      };
      
      updateWaveform();

      mediaRecorder.current = new MediaRecorder(stream);
      const chunks: any[] = [];

      mediaRecorder.current.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.current.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setAudioBlob(blob);
        // Explicitly terminate tracks to clear hardware light
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }
      };

      mediaRecorder.current.start(200); // 200ms slices for better reliability
      setIsRecording(true);
      setRecordingTime(0);
      recordingInterval.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);
      
      toast({ title: "Signal Active", description: "Acoustic briefing is being captured." });
    } catch (e) {
      toast({ variant: "destructive", title: "Microphone Error", description: "Hardware coordinate access denied." });
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
      if (recordingInterval.current) clearInterval(recordingInterval.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    }
  };

  const handleSave = async () => {
    if (!audioBlob) return;
    setIsSaving(true);
    try {
      const signalId = `podcast_raw_${Date.now()}`;
      await storeMedia(signalId, audioBlob);
      
      // PROFESSIONAL PROTOCOL: Provide ID and Copy to Clipboard
      await navigator.clipboard.writeText(signalId);
      
      toast({ 
        title: "Intelligence Archived", 
        description: `Signal ID: ${signalId} has been copied to your clipboard. Use it to publish in the studio.` 
      });
      
      setTimeout(() => {
        router.push('/dashboard/admin/podcasts');
      }, 1000);
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed", description: "Grid synchronization encountered interference." });
    } finally {
      setIsSaving(false);
    }
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#020617] flex flex-col animate-fade-in overflow-hidden font-body text-white">
      <header className="h-20 px-8 flex items-center justify-between border-b border-white/5 bg-[#0b0e14]/80 backdrop-blur-xl shrink-0">
        <div className="flex items-center gap-6">
           <Button variant="ghost" size="icon" className="rounded-full text-white/40 hover:text-white" onClick={() => router.back()}>
             <ChevronLeft className="h-6 w-6" />
           </Button>
           <div className="space-y-1">
             <div className="flex items-center gap-2">
               <div className={cn("h-1.5 w-1.5 rounded-full", isRecording ? "bg-red-500 animate-pulse" : "bg-slate-700")} />
               <h2 className="text-xl font-black uppercase italic tracking-tighter">Acoustic Studio</h2>
             </div>
             <p className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em]">Recording Secure Briefing</p>
           </div>
        </div>
        <div className="flex items-center gap-4">
           <div className={cn(
             "px-6 py-2 rounded-full border font-mono text-xl font-black transition-all",
             isRecording ? "bg-emerald-500/10 border-emerald-500 text-emerald-400" : "bg-white/5 border-white/10 text-slate-500"
           )}>
             {formatTime(recordingTime)}
           </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-10 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
           <svg viewBox="0 0 1000 1000" className="w-full h-full fill-primary">
              <defs>
                 <radialGradient id="grad-mic-v2" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="hsl(var(--primary))" />
                    <stop offset="100%" stopColor="transparent" />
                 </radialGradient>
              </defs>
              <rect width="100%" height="100%" fill="url(#grad-mic-v2)" />
           </svg>
        </div>

        <div className="w-full max-w-5xl space-y-16 relative z-10">
           <div className="text-center space-y-6">
              <Badge className={cn(
                "border-none font-black text-[10px] uppercase tracking-[0.4em] px-6 py-2 rounded-full transition-all",
                isRecording ? "bg-red-600 text-white animate-pulse" : audioBlob ? "bg-emerald-500 text-white" : "bg-white/5 text-slate-500"
              )}>
                 {isRecording ? 'CAPTURING FREQUENCY' : audioBlob ? 'SIGNAL CAPTURED' : 'AWAITING START'}
              </Badge>
              <h3 className="text-4xl md:text-7xl font-black uppercase italic leading-none tracking-tighter">
                {isRecording ? 'Broadcasting Word' : 'Mission Voice'}
              </h3>
           </div>

           <BigRecordingWaveform isRecording={isRecording} analyzerData={waveform} />

           <div className="flex flex-col items-center gap-10">
              <div className="flex items-center gap-8">
                {audioBlob && !isRecording && (
                  <Button 
                    onClick={() => { setAudioBlob(null); setRecordingTime(0); }}
                    variant="ghost" 
                    className="h-16 w-16 rounded-full text-red-500 bg-red-500/10 hover:bg-red-500/20 transition-all"
                  >
                    <Trash2 className="h-6 w-6" />
                  </Button>
                )}

                <Button 
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={!!audioBlob && !isRecording}
                  className={cn(
                    "h-24 w-24 md:h-32 md:w-32 rounded-full shadow-2xl transition-all duration-500 hover:scale-110 active:scale-95 flex items-center justify-center p-0 border-none",
                    isRecording ? "bg-red-600 animate-pulse ring-8 ring-red-600/20" : "bg-white text-black"
                  )}
                >
                  {isRecording ? <Square className="h-8 w-8 md:h-10 md:w-10 fill-current" /> : <Mic className="h-8 w-8 md:h-10 md:w-10" />}
                </Button>

                {audioBlob && !isRecording && (
                   <Button 
                    onClick={handleSave}
                    disabled={isSaving}
                    className="h-16 px-10 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105"
                   >
                     {isSaving ? <Loader2 className="h-5 w-5 animate-spin mr-3" /> : <Save className="h-5 w-5 mr-3" />}
                     Archive Intelligence
                   </Button>
                )}
              </div>
              
              {!isRecording && !audioBlob && (
                <div className="flex items-center gap-3 text-slate-500">
                   <ShieldCheck className="h-5 w-5" />
                   <span className="text-[10px] font-black uppercase tracking-widest">End-to-End Encrypted Secure Line</span>
                </div>
              )}
           </div>
        </div>
      </main>

      <footer className="p-10 border-t border-white/5 bg-[#0b0e14]/80 backdrop-blur-xl flex flex-col md:flex-row justify-between items-center gap-6">
         <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center text-white">
               <Lock className="h-6 w-6" />
            </div>
            <div className="space-y-0.5">
               <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Security Protocol</span>
               <p className="text-xs font-bold uppercase italic text-white">Grid Isolated Session</p>
            </div>
         </div>
         <div className="flex items-center gap-3">
            <Activity className="h-4 w-4 text-primary animate-pulse" />
            <p className="text-[10px] font-medium text-slate-500 italic max-w-md text-center md:text-right">
              "Every spoken word in this studio is a strategic coordinate. Ensure your frequency is aligned before dispatching to the global grid."
            </p>
         </div>
      </footer>
    </div>
  );
}
