'use client';

import React from 'react';
import { VideoConference, LiveKitRoom } from '@livekit/components-react';
import '@livekit/components-styles';
import { Loader2 } from 'lucide-react';

interface LiveKitPlayerProps {
  token: string;
  onDisconnected: () => void;
}

/**
 * Institutional LiveKit Theater
 * Professional surface for real-time video synchronization.
 */
export function LiveKitPlayer({ token, onDisconnected }: LiveKitPlayerProps) {
  const serverUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL;

  if (!serverUrl) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center bg-[#0b0e14] text-white">
        <p className="text-[10px] font-black uppercase text-red-500">LiveKit Coordinate Missing</p>
      </div>
    );
  }

  return (
    <LiveKitRoom
      video={true}
      audio={true}
      token={token}
      serverUrl={serverUrl}
      onDisconnected={onDisconnected}
      data-lk-theme="default"
      className="h-full w-full"
    >
      <VideoConference />
    </LiveKitRoom>
  );
}
