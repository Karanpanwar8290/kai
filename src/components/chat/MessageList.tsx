
"use client"

import { Message } from '@/hooks/use-health-profile';
import { cn } from '@/lib/utils';
import { Sparkles, User } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface MessageListProps {
  messages: Message[];
  isTyping?: boolean;
}

export function MessageList({ messages, isTyping }: MessageListProps) {
  return (
    <div className="space-y-6 pb-24">
      {messages.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 opacity-60">
          <div className="p-6 bg-primary/10 rounded-full">
            <Sparkles className="w-12 h-12 text-primary" />
          </div>
          <p className="text-lg font-medium">How can I help you today?</p>
          <p className="text-sm text-muted-foreground max-w-xs">Ask me anything about your health, mental wellbeing, or wellness goals.</p>
        </div>
      )}
      
      {messages.map((msg, idx) => {
        const isKai = msg.role === 'model';
        return (
          <div
            key={msg.id || idx}
            className={cn(
              "flex items-start gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300",
              isKai ? "justify-start" : "justify-end flex-row-reverse"
            )}
          >
            <Avatar className={cn("w-10 h-10 border-2", isKai ? "border-primary/20" : "border-accent/20")}>
              {isKai ? (
                <>
                  <AvatarImage src="https://picsum.photos/seed/kai-bot/100" />
                  <AvatarFallback className="bg-primary text-white"><Sparkles className="w-5 h-5" /></AvatarFallback>
                </>
              ) : (
                <AvatarFallback className="bg-accent text-accent-foreground"><User className="w-5 h-5" /></AvatarFallback>
              )}
            </Avatar>
            <div
              className={cn(
                "max-w-[80%] md:max-w-[70%] p-4 rounded-3xl shadow-sm text-sm md:text-base leading-relaxed whitespace-pre-wrap",
                isKai 
                  ? "bg-white text-foreground rounded-tl-none border border-primary/5" 
                  : "bg-primary text-white rounded-tr-none"
              )}
            >
              {msg.message}
            </div>
          </div>
        );
      })}
      
      {isTyping && (
        <div className="flex items-start gap-3 animate-pulse">
          <Avatar className="w-10 h-10 border-2 border-primary/20">
            <AvatarFallback className="bg-primary text-white"><Sparkles className="w-5 h-5" /></AvatarFallback>
          </Avatar>
          <div className="bg-white border border-primary/5 p-4 rounded-3xl rounded-tl-none space-x-1 flex items-center shadow-sm">
            <div className="w-2 h-2 rounded-full bg-primary/40 animate-bounce" />
            <div className="w-2 h-2 rounded-full bg-primary/40 animate-bounce delay-150" />
            <div className="w-2 h-2 rounded-full bg-primary/40 animate-bounce delay-300" />
          </div>
        </div>
      )}
    </div>
  );
}
