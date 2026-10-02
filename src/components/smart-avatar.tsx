
'use client';

import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useResolvedMedia } from "@/lib/media-vault";

interface SmartAvatarProps {
  src?: string;
  fallback?: string;
  className?: string;
}

/**
 * Institutional Smart Avatar
 * Automatically resolves profile photos from local vault or remote coordinates.
 */
export function SmartAvatar({ src, fallback, className }: SmartAvatarProps) {
  const resolvedUrl = useResolvedMedia(src);

  return (
    <Avatar className={className}>
      <AvatarImage src={resolvedUrl || src} className="object-cover" />
      <AvatarFallback className="bg-primary text-white font-black">
        {fallback || '?'}
      </AvatarFallback>
    </Avatar>
  );
}
