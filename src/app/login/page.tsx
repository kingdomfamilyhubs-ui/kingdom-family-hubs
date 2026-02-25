
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPhoneNumber, 
  RecaptchaVerifier,
  ConfirmationResult
} from "firebase/auth";
import { useAuth } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Mail, Phone, Shield, ArrowRight, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  
  // Email Auth State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Phone Auth State
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);

  useEffect(() => {
    if (auth) {
      (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible'
      });
    }
  }, [auth]);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setLoading(true);
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
        toast({ title: "Welcome, Citizen", description: "Your account has been established." });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        toast({ title: "Signal Received", description: "Access granted to the Hub." });
      }
      router.push("/dashboard");
    } catch (error: any) {
      toast({ variant: "destructive", title: "Authentication Failed", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!auth || !phoneNumber) return;
    setLoading(true);
    try {
      const verifier = (window as any).recaptchaVerifier;
      const result = await signInWithPhoneNumber(auth, phoneNumber, verifier);
      setConfirmationResult(result);
      toast({ title: "Code Dispatched", description: "Check your mobile device for the verification signal." });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Signal Blocked", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!confirmationResult || !verificationCode) return;
    setLoading(true);
    try {
      await confirmationResult.confirm(verificationCode);
      toast({ title: "Identity Verified", description: "Proceeding to Command Center." });
      router.push("/dashboard");
    } catch (error: any) {
      toast({ variant: "destructive", title: "Verification Error", description: "Invalid code provided." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 bg-gradient-to-b from-slate-50 to-white">
      <div id="recaptcha-container"></div>
      
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-primary rounded-2xl shadow-xl shadow-primary/20 mb-4">
            <Users className="h-8 w-8 text-white" />
          </div>
          <div className="space-y-1">
            <h1 className="text-4xl font-black uppercase tracking-tighter">Kingdom Hub</h1>
            <p className="text-[10px] font-black tracking-[0.4em] text-primary uppercase">Identity Verification</p>
          </div>
        </div>

        <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
            <Shield className="h-64 w-64" />
          </div>
          
          <CardHeader className="p-10 pb-0 relative z-10">
            <Tabs defaultValue="email" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-white/5 rounded-full p-1 h-12">
                <TabsTrigger value="email" className="rounded-full font-bold uppercase text-[10px] tracking-widest data-[state=active]:bg-white data-[state=active]:text-black">Email</TabsTrigger>
                <TabsTrigger value="phone" className="rounded-full font-bold uppercase text-[10px] tracking-widest data-[state=active]:bg-white data-[state=active]:text-black">Phone</TabsTrigger>
              </TabsList>
              
              <TabsContent value="email" className="mt-8 space-y-6">
                <form onSubmit={handleEmailAuth} className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Email Address</Label>
                    <Input 
                      type="email" 
                      placeholder="citizen@hub.net" 
                      className="bg-white/5 border-white/10 text-white h-12 rounded-xl focus-visible:ring-primary"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Access Key</Label>
                    <Input 
                      type="password" 
                      placeholder="••••••••" 
                      className="bg-white/5 border-white/10 text-white h-12 rounded-xl focus-visible:ring-primary"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" disabled={loading} className="w-full h-14 bg-white text-black hover:bg-slate-100 rounded-full font-black uppercase tracking-widest text-[11px] shadow-xl mt-4">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (isSignUp ? "Establish Citizenship" : "Establish Link")}
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="phone" className="mt-8 space-y-6">
                {!confirmationResult ? (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Global Phone Link</Label>
                      <Input 
                        type="tel" 
                        placeholder="+1 234 567 8900" 
                        className="bg-white/5 border-white/10 text-white h-12 rounded-xl focus-visible:ring-primary"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                      />
                    </div>
                    <Button onClick={handleSendOtp} disabled={loading || !phoneNumber} className="w-full h-14 bg-white text-black hover:bg-slate-100 rounded-full font-black uppercase tracking-widest text-[11px] shadow-xl">
                      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Dispatch Signal"}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Verification Signal</Label>
                      <Input 
                        type="text" 
                        placeholder="6-digit code" 
                        className="bg-white/5 border-white/10 text-white h-12 rounded-xl focus-visible:ring-primary text-center tracking-[0.5em]"
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value)}
                      />
                    </div>
                    <Button onClick={handleVerifyOtp} disabled={loading} className="w-full h-14 bg-white text-black hover:bg-slate-100 rounded-full font-black uppercase tracking-widest text-[11px] shadow-xl">
                      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify Identity"}
                    </Button>
                    <Button variant="link" onClick={() => setConfirmationResult(null)} className="w-full text-slate-500 text-[10px] font-black uppercase">Resend Signal</Button>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardHeader>
          
          <CardFooter className="p-10 pt-6 relative z-10 flex flex-col gap-4">
            <div className="w-full border-t border-white/5 pt-6">
              <Button 
                variant="link" 
                className="w-full text-slate-400 hover:text-white font-bold uppercase tracking-widest text-[10px]"
                onClick={() => setIsSignUp(!isSignUp)}
              >
                {isSignUp ? "Already a citizen? Login" : "New to the Vision? Apply Now"}
              </Button>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
