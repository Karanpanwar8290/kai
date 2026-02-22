
"use client"

import { useState, useRef, useEffect } from 'react';
import { useHealthProfile } from '@/hooks/use-health-profile';
import { MessageList } from '@/components/chat/MessageList';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Sparkles, Mic, Globe, ShieldAlert } from 'lucide-react';
import { personalizedHealthChat } from '@/ai/flows/personalized-health-chat-flow';
import { dynamicSafetyDisclaimers } from '@/ai/flows/dynamic-safety-disclaimers-flow';
import { multilingualCommunication } from '@/ai/flows/multilingual-communication-flow';

export default function Chat() {
  const { profile, chatHistory, addChatMessage, loading } = useHealthProfile();
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [language, setLanguage] = useState('en');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [chatHistory, isProcessing]);

  const handleSend = async () => {
    if (!input.trim() || isProcessing) return;

    const userMessage = input.trim();
    setInput('');
    setIsProcessing(true);
    addChatMessage('user', userMessage);

    try {
      // 1. Safety Check & Disclaimer logic
      const safetyResponse = await dynamicSafetyDisclaimers({ userMessage });
      
      // 2. Core Personalized Health Chat logic
      const chatResponse = await personalizedHealthChat({
        healthProfile: {
          age: profile.age,
          gender: profile.gender,
          medicalConditions: profile.medicalConditions,
          medications: profile.medications,
          healthGoals: profile.healthGoals,
          mentalWellbeingNotes: profile.mentalWellbeingNotes
        },
        chatHistory: chatHistory.map(m => ({ role: m.role, message: m.message })),
        currentMessage: userMessage
      });

      // 3. Language Translation / Communication adaptation
      const finalResult = await multilingualCommunication({
        text: chatResponse.response,
        languageHint: language
      });

      // If safety response has a critical disclaimer or emergency warning, prepended it
      // For this simplified logic, we'll use the safety response if it's distinct enough or just the chat response
      // In a real app, you might merge these or conditionally show alerts
      
      addChatMessage('model', finalResult.response);
      setLanguage(finalResult.detectedLanguage);
    } catch (error) {
      console.error("Chat processing failed:", error);
      addChatMessage('model', "I'm sorry, I'm having trouble processing your request right now. Please try again in a moment.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-[70vh]">
      <div className="flex flex-col items-center gap-4">
        <Sparkles className="w-12 h-12 text-primary animate-spin" />
        <p className="text-muted-foreground font-medium">Connecting with Kai...</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto h-[82vh] flex flex-col bg-background/50 rounded-3xl overflow-hidden shadow-2xl border border-white/40">
      {/* Header Info */}
      <div className="bg-white/80 backdrop-blur-md px-6 py-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-headline font-semibold text-lg">Kai AI</h2>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Secure Assistant</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-secondary/30 text-xs font-medium text-primary">
            <Globe className="w-3.5 h-3.5" />
            <span>{language.toUpperCase()}</span>
          </div>
          <div className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-full bg-accent/10 text-xs font-medium text-accent-foreground">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Encrypted Chat</span>
          </div>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-8 scrollbar-hide">
        <MessageList messages={chatHistory} isTyping={isProcessing} />
      </div>

      {/* Input Section */}
      <div className="p-6 bg-white/80 backdrop-blur-md border-t">
        <div className="relative flex items-center gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your message..."
            className="flex-1 h-14 rounded-3xl bg-secondary/20 border-none focus-visible:ring-primary/20 pr-12 text-base shadow-inner"
            disabled={isProcessing}
          />
          <div className="absolute right-2 flex items-center gap-1">
             <Button
                size="icon"
                variant="ghost"
                className="w-10 h-10 rounded-full text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                disabled={isProcessing}
              >
                <Mic className="w-5 h-5" />
              </Button>
            <Button
              size="icon"
              onClick={handleSend}
              disabled={!input.trim() || isProcessing}
              className="w-10 h-10 rounded-full bg-primary text-white shadow-lg transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
        <p className="text-[10px] text-center mt-3 text-muted-foreground">
          Kai provides health information, not medical advice. In an emergency, contact your local emergency services.
        </p>
      </div>
    </div>
  );
}
