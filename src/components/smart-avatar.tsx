
'use client';

import React, { memo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useResolvedMedia } from "@/lib/media-vault";

interface SmartAvatarProps {
  src?: string;
  fallback?: string;
  className?: string;
}

/**
 * Institutional Smart Avatar
 * Memoized for world-class performance.
 * Automatically resolves profile photos from local vault or remote coordinates.
 */
export const SmartAvatar = memo(({ src, fallback, className }: SmartAvatarProps) => {
  const resolvedUrl = useResolvedMedia(src);

  return (
    <Avatar className={className}>
      <AvatarImage 
        src={resolvedUrl || src} 
        className="object-cover" 
        loading="lazy" // Optimized for feed lists
      />
      <AvatarFallback className="bg-primary text-white font-black">
        {fallback || '?'}
      </AvatarFallback>
    </Avatar>
  );
});

SmartAvatar.displayName = "SmartAvatar";
