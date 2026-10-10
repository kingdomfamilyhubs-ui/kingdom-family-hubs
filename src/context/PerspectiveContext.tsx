'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useUser, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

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
}

const PerspectiveContext = createContext<PerspectiveContextType | undefined>(undefined);

export function PerspectiveProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const [perspective, setPerspectiveState] = useState<Perspective>('HUB');
  const [isSwitching, setIsSwitching] = useState(false);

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

  const isCitizen = profile?.accountType === "CITIZEN" || isAdmin;

  const availablePerspectives: Perspective[] = ['VISITOR', 'HUB'];
  if (isCitizen) availablePerspectives.push('CHURCH');

  useEffect(() => {
    // Persistence Protocol: Recover last perspective from local storage
    const saved = localStorage.getItem('gifgc_perspective') as Perspective;
    if (saved && availablePerspectives.includes(saved)) {
      setPerspectiveState(saved);
    } else if (profile?.accountType === 'VISITOR') {
      setPerspectiveState('VISITOR');
    }
  }, [profile, isCitizen]);

  const setPerspective = (p: Perspective) => {
    if (!availablePerspectives.includes(p)) return;
    setIsSwitching(true);
    setPerspectiveState(p);
    localStorage.setItem('gifgc_perspective', p);
    setTimeout(() => setIsSwitching(false), 600);
  };

  return (
    <PerspectiveContext.Provider value={{ perspective, setPerspective, availablePerspectives, isSwitching, isAdmin }}>
      {children}
    </PerspectiveContext.Provider>
  );
}

export function usePerspective() {
  const context = useContext(PerspectiveContext);
  if (!context) throw new Error("usePerspective must be used within a PerspectiveProvider");
  return context;
}
