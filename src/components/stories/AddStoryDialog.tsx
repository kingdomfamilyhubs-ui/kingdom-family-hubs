"use client";

import React, { useState, useRef } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Camera, 
  Video, 
  Mic, 
  Type, 
  Loader2, 
  Zap, 
  CheckCircle2, 
  X,
  Square,
  Volume2
} from "lucide-react";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { storeMedia } from "@/lib/media-vault";
import { createStory } from "@/lib/social";
import { cn } from "@/lib/utils";

interface AddStoryDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddStoryDialog({ isOpen, onOpenChange }: AddStoryDialogProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [type, setType] = useState<"IMAGE" | "VIDEO" | "NOTE">("IMAGE");
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const recordingInterval = useRef<NodeJS.Timeout | null>(null);

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setMediaFile(file);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      mediaRecorder.current.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.current.onstop = () => {
        setAudioBlob(new Blob(chunks, { type: 'audio/webm' }));
      };
      mediaRecorder.current.start();
      setIsRecording(true);
      setRecordingTime(0);
      recordingInterval.current = setInterval(() => setRecordingTime(p => p + 1), 1000);
    } catch (e) {
      toast({ variant: "destructive", title: "Microphone Access Denied" });
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
      if (recordingInterval.current) clearInterval(recordingInterval.current);
    }
  };

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);
    try {
      let mediaId = "";
      let audioId = "";

      if (mediaFile) {
        mediaId = `story_${type.toLowerCase()}_${Date.now()}`;
        await storeMedia(mediaId, mediaFile);
      }

      if (audioBlob) {
        audioId = `story_audio_${Date.now()}`;
        await storeMedia(audioId, audioBlob);
      }

      await createStory(firestore, {
        userId: user.uid,
        userName: profile?.fullName || user.displayName || "Member",
        userAvatar: profile?.photoURL || user.photoURL || "",
        type,
        text,
        mediaId,
        audioId,
      });

      toast({ title: "Story Dispatched", description: "Your signal is live for 24 hours." });
      onOpenChange(false);
      resetForm();
    } catch (e) {
      toast({ variant: "destructive", title: "Dispatch Failed" });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setText("");
    setMediaFile(null);
    setAudioBlob(null);
    setType("IMAGE");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] tracking-widest mb-2">
            <Zap className="h-4 w-4" /> Strategic Dispatch
          </div>
          <DialogTitle className="text-3xl font-black uppercase italic">Share Story</DialogTitle>
          <DialogDescription className="text-slate-500">Post a 24-hour multimedia update to the grid.</DialogDescription>
        </DialogHeader>

        <div className="space-y-8 pt-6">
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: "IMAGE", label: "Photo", icon: Camera },
              { id: "VIDEO", label: "Video", icon: Video },
              { id: "NOTE", label: "Note + Sound", icon: Mic }
            ].map((t) => (
              <Button 
                key={t.id}
                variant="ghost"
                onClick={() => { setType(t.id as any); resetForm(); }}
                className={cn(
                  "flex flex-col items-center justify-center gap-2 h-24 rounded-2xl transition-all",
                  type === t.id ? "bg-primary text-white shadow-lg" : "bg-white/5 text-slate-500 hover:bg-white/10"
                )}
              >
                <t.icon className="h-6 w-6" />
                <span className="text-[9px] font-black uppercase">{t.label}</span>
              </Button>
            ))}
          </div>

          <div className="space-y-4">
            {type !== 'NOTE' ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="aspect-square rounded-3xl border-2 border-dashed border-white/10 bg-white/5 flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-white/10 transition-all overflow-hidden relative"
              >
                {mediaFile ? (
                  <div className="flex flex-col items-center gap-2">
                    <CheckCircle2 className="h-10 w-10 text-emerald-500" />
                    <span className="text-[10px] font-black uppercase truncate px-8 w-full text-center">{mediaFile.name}</span>
                  </div>
                ) : (
                  <>
                    <ImageIcon className="h-12 w-12 text-slate-700" />
                    <span className="text-[10px] font-black uppercase text-slate-500">Tap to select {type.toLowerCase()}</span>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                <Textarea 
                  placeholder="Type your reflection briefing..." 
                  className="bg-white/5 border-white/10 min-h-[120px] rounded-2xl text-white text-sm p-6"
                  value={text}
                  onChange={e => setText(e.target.value)}
                />
                <div className="bg-white/5 p-6 rounded-2xl border border-white/10 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Acoustic Impartation</span>
                    {audioBlob && <Badge className="bg-emerald-500 text-white text-[8px] font-black uppercase">Captured</Badge>}
                  </div>
                  <Button 
                    type="button" 
                    onClick={isRecording ? stopRecording : startRecording}
                    className={cn(
                      "w-full h-14 rounded-xl font-black uppercase text-[10px] gap-2",
                      isRecording ? "bg-red-600 animate-pulse" : "bg-white/10 text-white"
                    )}
                  >
                    {isRecording ? <><Square className="h-4 w-4" /> Stop ({recordingTime}s)</> : <><Mic className="h-4 w-4" /> Capture Voice</>}
                  </Button>
                </div>
              </div>
            )}
          </div>

          <input ref={fileInputRef} type="file" className="hidden" accept={type === 'VIDEO' ? 'video/*' : 'image/*'} onChange={handleFileSelect} />

          <Button 
            onClick={handleSubmit} 
            disabled={loading || (type !== 'NOTE' && !mediaFile) || (type === 'NOTE' && !text && !audioBlob)}
            className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl transition-all active:scale-95"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Zap className="h-5 w-5 text-primary mr-2" />}
            Establish Story
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ImageIcon({ className }: { className?: string }) {
  return <Camera className={className} />;
}
