'use client';

import React, { useState } from 'react';
import {
  GraduationCap,
  Sparkles,
  Shield,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Layers,
  Cpu,
  Building2,
  Wrench,
  Radio,
} from 'lucide-react';
import Link from 'next/link';

interface SplashScreenProps {
  onComplete: (department: string) => void;
}

const DEPARTMENTS = [
  { id: 'General', name: 'General / All Programs', icon: Layers, desc: 'Admissions, overall fees, hostel, library, calendar' },
  { id: 'CSE', name: 'Computer Science (CSE)', icon: Cpu, desc: 'Curriculum, AI/ML labs, faculty coordinators' },
  { id: 'ECE', name: 'Electronics & Comm (ECE)', icon: Radio, desc: 'VLSI studio, IoT labs, robotics project details' },
  { id: 'Mechanical', name: 'Mechanical Engg', icon: Wrench, desc: 'CAD/CAM workshops, thermal labs, course info' },
  { id: 'Civil', name: 'Civil Engineering', icon: Building2, desc: 'Structural engineering, surveying labs' },
];

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedDept, setSelectedDept] = useState('General');

  const handleStudentContinue = () => {
    setStep(2);
  };

  const handleFinish = (deptToUse?: string) => {
    const finalDept = deptToUse || selectedDept;
    localStorage.setItem('campusmind_onboarded', 'true');
    localStorage.setItem('campusmind_department', finalDept);
    onComplete(finalDept);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background-dark/95 backdrop-blur-md p-4 transition-opacity duration-200">
      <div className="w-full max-w-lg bg-surface-dark border border-border-dark rounded-2xl p-6 sm:p-8 shadow-soft-dark space-y-6">
        {step === 1 ? (
          <div className="space-y-6 text-center">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary to-indigo-500 flex items-center justify-center shadow-lg">
              <GraduationCap className="w-9 h-9 text-white" />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-heading font-bold text-text-primaryDark tracking-tight">
                Welcome to Campus<span className="text-primary">Mind</span>
              </h1>
              <p className="text-sm text-text-secondary max-w-sm mx-auto leading-relaxed">
                Ashgrove Institute of Technology's grounded RAG assistant. Verified answers sourced directly from official college documents.
              </p>
            </div>

            <div className="pt-2 space-y-3">
              <button
                onClick={handleStudentContinue}
                className="w-full flex items-center justify-center space-x-2 py-3 px-5 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold text-sm shadow-md transition-all active:scale-[0.98]"
              >
                <span>Continue as Student</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => handleFinish('General')}
                  className="text-xs text-text-muted hover:text-text-primaryDark underline underline-offset-4 transition-colors"
                >
                  Skip setup & jump into chat
                </button>

                <Link
                  href="/admin"
                  className="flex items-center space-x-1.5 text-xs text-secondary hover:text-secondary-hover font-medium transition-colors"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Admin Login</span>
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-heading font-bold text-text-primaryDark">
                  Select Your Department
                </h2>
                <p className="text-xs text-text-secondary">
                  Optional: tailor your suggested questions and knowledge context.
                </p>
              </div>
              <button
                onClick={() => handleFinish('General')}
                className="text-xs text-text-muted hover:text-text-primaryDark transition-colors"
              >
                Skip
              </button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {DEPARTMENTS.map((dept) => {
                const Icon = dept.icon;
                const isSelected = selectedDept === dept.id;
                return (
                  <div
                    key={dept.id}
                    onClick={() => setSelectedDept(dept.id)}
                    className={`flex items-start space-x-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-primary/15 border-primary text-text-primaryDark'
                        : 'bg-surface-darkMuted/60 border-border-dark hover:border-text-muted text-text-secondary'
                    }`}
                  >
                    <div
                      className={`p-2 rounded-lg ${
                        isSelected ? 'bg-primary text-white' : 'bg-surface-dark text-text-muted'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-semibold text-text-primaryDark">
                        {dept.name}
                      </div>
                      <div className="text-[11px] text-text-muted mt-0.5">{dept.desc}</div>
                    </div>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-1" />}
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => handleFinish()}
              className="w-full flex items-center justify-center space-x-2 py-3 px-5 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold text-sm shadow-md transition-all active:scale-[0.98]"
            >
              <span>Enter CampusMind</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
