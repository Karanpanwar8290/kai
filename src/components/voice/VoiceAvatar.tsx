
"use client"

import { cn } from '@/lib/utils';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';

interface VoiceAvatarProps {
  gender: 'male' | 'female';
  isSpeaking: boolean;
  isListening: boolean;
}

export function VoiceAvatar({ gender, isSpeaking, isListening }: VoiceAvatarProps) {
  const avatarId = gender === 'male' ? 'kai-avatar-male' : 'kai-avatar-female';
  const avatar = PlaceHolderImages.find(img => img.id === avatarId);

  return (
    <div className="relative w-64 h-64 mx-auto">
      {/* Background pulses */}
      {(isSpeaking || isListening) && (
        <div 
          className={cn(
            "absolute inset-0 rounded-full blur-3xl opacity-20 animate-pulse",
            isSpeaking ? "bg-primary" : "bg-accent"
          )} 
        />
      )}
      
      {/* Outer ring */}
      <div 
        className={cn(
          "absolute inset-0 rounded-full border-4 border-dashed transition-all duration-1000",
          isSpeaking ? "border-primary rotate-180 animate-spin-slow scale-110 opacity-60" : "border-muted scale-100 opacity-20",
          isListening ? "border-accent animate-spin-slow scale-105 opacity-40" : ""
        )} 
      />
      
      {/* Inner Avatar */}
      <div 
        className={cn(
          "relative z-10 w-full h-full rounded-full overflow-hidden border-8 border-white shadow-2xl transition-transform duration-500",
          isSpeaking ? "scale-105 pulsing-avatar" : "scale-100"
        )}
      >
        {avatar && (
          <Image
            src={avatar.imageUrl}
            alt={avatar.description}
            fill
            className="object-cover"
            data-ai-hint={avatar.imageHint}
          />
        )}
      </div>
      
      {/* Visual Indicator of Speech/Listening */}
      <div className="absolute -bottom-8 left-0 right-0 flex justify-center gap-1 h-8 items-center">
        {(isSpeaking || isListening) ? (
          <div className="flex gap-1 h-6 items-center">
            {[...Array(6)].map((_, i) => (
              <div 
                key={i} 
                className={cn(
                  "w-1.5 rounded-full bg-primary/60 transition-all duration-300",
                  isSpeaking ? "animate-bounce" : "animate-pulse"
                )} 
                style={{ height: `${Math.random() * 100}%`, animationDelay: `${i * 100}ms` }}
              />
            ))}
          </div>
        ) : (
          <span className="text-sm font-medium text-muted-foreground animate-pulse">Waiting for your command...</span>
        )}
      </div>
    </div>
  );
}
