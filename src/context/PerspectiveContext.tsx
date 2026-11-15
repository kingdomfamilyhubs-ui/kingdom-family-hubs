'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useUser, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, Timestamp } from 'firebase/firestore';
import { cn } from "@/lib/utils";

export type Perspective = 'VISITOR' | 'HUB' | 'CHURCH';

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

interface PerspectiveContextType {
  perspective: Perspective;
  setPerspective: (p: Perspective) => void;
  availablePerspectives: Perspective[];
  isSwitching: boolean;
  isAdmin: boolean;
  isEligible: boolean;
  eligibilityDate: Date | null;
  countdownText: string;
}

const PerspectiveContext = createContext<PerspectiveContextType | undefined>(undefined);

export function PerspectiveProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const [perspective, setPerspectiveState] = useState<Perspective>('VISITOR');
  const [isSwitching, setIsSwitching] = useState(false);
  const [countdownText, setCountdownText] = useState("");

  const userRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "users", user.uid) : null,
    [firestore, user]
  );
  const { data: userData } = useDoc(userRef);

  const profileRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const isAdmin = !!(
    profile?.roleId === "High Command" || 
    profile?.roleId === "Admin" || 
    (user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase()))
  );

  const createdAt = userData?.createdAt instanceof Timestamp 
    ? userData.createdAt.toDate() 
    : userData?.createdAt ? new Date(userData.createdAt) : null;
    
  const eligibilityDate = createdAt ? new Date(createdAt.getTime() + 30 * 24 * 60 * 60 * 1000) : null;
  
  const isCitizen = userData?.accountType === "CITIZEN" || profile?.accountType === "CITIZEN" || isAdmin;
  const isEligible = isCitizen || (eligibilityDate ? new Date() > eligibilityDate : false);

  const availablePerspectives: Perspective[] = ['VISITOR'];
  if (isEligible || isAdmin) {
    if (!availablePerspectives.includes('HUB')) availablePerspectives.push('HUB');
    if (!availablePerspectives.includes('CHURCH')) availablePerspectives.push('CHURCH');
  }

  useEffect(() => {
    const saved = localStorage.getItem('gifgc_perspective') as Perspective;
    
    if ((isCitizen || isAdmin) && perspective === 'VISITOR' && !saved) {
      setPerspectiveState('CHURCH');
    } else if (saved && availablePerspectives.includes(saved)) {
      setPerspectiveState(saved);
    } else if (!isEligible && !isAdmin && perspective !== 'VISITOR') {
      setPerspectiveState('VISITOR');
    }

    const updateCountdown = () => {
      if (!eligibilityDate || isEligible || isAdmin) {
        setCountdownText("");
        return;
      }

      const now = new Date().getTime();
      const diff = eligibilityDate.getTime() - now;
      
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      
      setCountdownText(`${days} days, ${hours} hours`);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 60000);

    return () => clearInterval(interval);
  }, [isEligible, eligibilityDate, availablePerspectives, isCitizen, isAdmin, perspective]);

  const setPerspective = (p: Perspective) => {
    if (!availablePerspectives.includes(p)) return;
    setIsSwitching(true);
    setPerspectiveState(p);
    localStorage.setItem('gifgc_perspective', p);
    setTimeout(() => setIsSwitching(false), 200);
  };

  return (
    <PerspectiveContext.Provider value={{ 
      perspective, 
      setPerspective, 
      availablePerspectives, 
      isSwitching, 
      isAdmin,
      isEligible,
      eligibilityDate,
      countdownText
    }}>
      <div className={cn("transition-all duration-300 min-h-screen", isSwitching ? "blur-md scale-95 opacity-50" : "blur-0 scale-100 opacity-100")}>
        {children}
      </div>
    </PerspectiveContext.Provider>
  );
}

export function usePerspective() {
  const context = useContext(PerspectiveContext);
  if (context === undefined) {
    throw new Error("usePerspective must be used within a PerspectiveProvider");
  }
  return context;
}