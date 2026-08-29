'use client';

import React, { useState, useEffect } from 'react';
import { SplashScreen } from '@/components/splash/SplashScreen';
import { ChatInterface } from '@/components/chat/ChatInterface';

export default function HomePage() {
  const [isOnboarded, setIsOnboarded] = useState<boolean | null>(null);
  const [department, setDepartment] = useState<string>('General');

  useEffect(() => {
    const savedOnboarding = localStorage.getItem('campusmind_onboarded');
    const savedDept = localStorage.getItem('campusmind_department');
    if (savedDept) setDepartment(savedDept);
    setIsOnboarded(savedOnboarding === 'true');
  }, []);

  // Avoid flash before hydration check
  if (isOnboarded === null) {
    return (
      <div className="h-screen w-screen bg-background-dark flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {!isOnboarded && (
        <SplashScreen
          onComplete={(dept) => {
            setDepartment(dept);
            setIsOnboarded(true);
          }}
        />
      )}
      <ChatInterface initialDepartment={department} />
    </div>
  );
}
