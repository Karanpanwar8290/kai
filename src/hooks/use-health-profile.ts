
"use client"

import { useState, useEffect } from 'react';

export type HealthProfile = {
  name?: string;
  age?: number;
  gender?: string;
  medicalConditions: string[];
  medications: string[];
  allergies: string[];
  lifestyleFactors: string[];
  mentalWellbeingNotes?: string;
  healthGoals: string[];
  onboardingCompleted: boolean;
};

export type Message = {
  role: 'user' | 'model';
  message: string;
  id: string;
};

const DEFAULT_PROFILE: HealthProfile = {
  medicalConditions: [],
  medications: [],
  allergies: [],
  lifestyleFactors: [],
  healthGoals: [],
  onboardingCompleted: false,
};

export function useHealthProfile() {
  const [profile, setProfile] = useState<HealthProfile>(DEFAULT_PROFILE);
  const [chatHistory, setChatHistory] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedProfile = localStorage.getItem('kai_health_profile');
    const savedHistory = localStorage.getItem('kai_chat_history');

    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }
    if (savedHistory) {
      setChatHistory(JSON.parse(savedHistory));
    }
    setLoading(false);
  }, []);

  const updateProfile = (newProfile: Partial<HealthProfile>) => {
    const updated = { ...profile, ...newProfile };
    setProfile(updated);
    localStorage.setItem('kai_health_profile', JSON.stringify(updated));
  };

  const addChatMessage = (role: 'user' | 'model', message: string) => {
    const newMessage: Message = {
      role,
      message,
      id: Math.random().toString(36).substr(2, 9),
    };
    const updatedHistory = [...chatHistory, newMessage];
    setChatHistory(updatedHistory);
    localStorage.setItem('kai_chat_history', JSON.stringify(updatedHistory));
  };

  const clearChat = () => {
    setChatHistory([]);
    localStorage.removeItem('kai_chat_history');
  };

  return {
    profile,
    chatHistory,
    loading,
    updateProfile,
    addChatMessage,
    clearChat,
  };
}
