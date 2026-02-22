
"use client"

import { useState, useEffect } from 'react';

export type HealthProfile = {
  name?: string;
  age?: number;
  gender?: string;
  height?: string;
  weight?: string;
  medicalConditions: string[];
  medications: string[];
  allergies: string[];
  lifestyleFactors: string[];
  mentalWellbeingNotes?: string;
  healthGoals: string[];
  onboardingCompleted: boolean;
  // Deep Health Audit fields
  sleepData?: {
    hours: number;
    quality: string;
    screenTime: string;
    wakeTime: string;
  };
  stressData?: {
    level: number;
    triggers: string;
    coping: string;
    resilience: string;
  };
  nutritionData?: {
    diet: string;
    water: string;
    caffeine: string;
    sugarIntake: string;
  };
  fitnessData?: {
    frequency: string;
    intensity: string;
    sedentaryHours: number;
    primaryGoal: string;
  };
  cognitiveData?: {
    mentalFog: string;
    attentionSpan: string;
    screenTimeTotal: string;
  };
  digestiveData?: {
    bloating: string;
    regularity: string;
    sensitivities: string;
  };
  environmentalData?: {
    morningSun: string;
    workspaceLight: string;
    noiseLevels: string;
  };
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
      try {
        const parsed = JSON.parse(savedProfile);
        setProfile({ ...DEFAULT_PROFILE, ...parsed });
      } catch (e) {
        console.error("Failed to parse profile", e);
        setProfile(DEFAULT_PROFILE);
      }
    }
    
    if (savedHistory) {
      try {
        setChatHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
        setChatHistory([]);
      }
    }
    setLoading(false);
  }, []);

  const updateProfile = (newProfile: Partial<HealthProfile>) => {
    setProfile((prev) => {
      const updated = { ...prev, ...newProfile };
      localStorage.setItem('kai_health_profile', JSON.stringify(updated));
      return updated;
    });
  };

  const addChatMessage = (role: 'user' | 'model', message: string) => {
    const newMessage: Message = {
      role,
      message,
      id: Math.random().toString(36).substring(2, 11),
    };
    setChatHistory((prev) => {
      const updatedHistory = [...prev, newMessage];
      localStorage.setItem('kai_chat_history', JSON.stringify(updatedHistory));
      return updatedHistory;
    });
  };

  const clearChat = () => {
    setChatHistory([]);
    localStorage.removeItem('kai_chat_history');
  };

  const resetProfile = () => {
    setProfile(DEFAULT_PROFILE);
    localStorage.removeItem('kai_health_profile');
    localStorage.removeItem('kai_chat_history');
    setChatHistory([]);
  };

  return {
    profile,
    chatHistory,
    loading,
    updateProfile,
    addChatMessage,
    clearChat,
    resetProfile,
  };
}
