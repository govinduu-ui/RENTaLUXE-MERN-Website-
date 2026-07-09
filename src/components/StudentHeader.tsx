import React, { useEffect, useState } from 'react';
import { DBStatus } from '../types.ts';

interface StudentHeaderProps {
  onResetSuccess: () => void;
  triggerError: (msg: string) => void;
}

export default function StudentHeader({ onResetSuccess, triggerError }: StudentHeaderProps) {
  const [dbStatus, setDbStatus] = useState<DBStatus | null>(null);
  const [resetting, setResetting] = useState(false);
  const [visible, setVisible] = useState(true);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/system/status');
      if (res.ok) {
        const data = await res.json();
        setDbStatus(data);
      }
    } catch {
    }
  };

  useEffect(() => {
    fetchStatus();
    const timer = setInterval(fetchStatus, 10000);
    return () => clearInterval(timer);
  }, []);

  const handleReset = async () => {
    if (!window.confirm('Are you sure you want to restore the database to the initial student seed state? This will clear all custom bookings.')) {
      return;
    }

    setResetting(true);
    try {
      const res = await fetch('/api/system/reset', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      alert('Database successfully refreshed! Default cars & users re-loaded.');
      onResetSuccess();
      await fetchStatus();
    } catch (err: any) {
      triggerError(err.message || 'Failed to reset database.');
    } finally {
      setResetting(false);
    }
  };

  if (!visible) return (
    <div className="bg-primary/95 text-white py-1 px-4 text-center text-xs flex justify-between items-center select-none shadow-sm">
      <span>🎓 CS-301 Web Systems Project: LuxuryDrive India</span>
      <button 
        onClick={() => setVisible(true)}
        className="underline font-bold text-[10px] hover:text-white/80 cursor-pointer"
      >
        Expand Submission Details
      </button>
    </div>
  );

  return (
    <div className="bg-slate-900 text-white py-3.5 px-6 border-b border-[#eceef0] relative shadow-md">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        
        {/* Course Info */}
        <div className="flex items-start gap-3">
          <div className="p-2 bg-primary/20 text-primary-fixed-dim rounded-lg flex items-center justify-center border border-primary/20">
            <span className="material-symbols-outlined select-none text-[28px]">school</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs bg-[#bbce96]/20 text-[#bbce96] border border-[#bbce96]/30 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider select-none">
                Lab Coursework Submission
              </span>
              <span className="text-[10px] bg-slate-800 text-slate-300 font-bold px-2 py-0.5 rounded-full select-none">
                Group Project
              </span>
            </div>
            <h1 className="font-headline text-base font-extrabold tracking-tight text-white mt-1">
              LuxuryDrive India: Vehicle Rental Platform (v1.0.4)
            </h1>
            <p className="text-slate-400 text-xs">
              Developed by <strong className="text-white">Govinda K.</strong> (Student ID: CS301-2026) for <span className="italic">Advanced Web Development with Express & React</span>.
            </p>
          </div>
        </div>

        {/* Database Status & Diagnostic Panel */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Connection Status indicator */}
          <div className="bg-slate-800/80 px-4 py-2 rounded-xl border border-slate-700/60 text-left">
            <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 select-none">
              DB Connection Status:
            </div>
            <div className="text-xs font-bold flex items-center gap-1.5 mt-0.5">
              <span className={`h-2 w-2 rounded-full inline-block animate-pulse ${dbStatus?.envVarDetected ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
              <span className="text-slate-100 font-mono">
                {dbStatus?.databaseMode || 'Checking connections...'}
              </span>
            </div>
          </div>

          {/* Quick Resetter */}
          <button
            onClick={handleReset}
            disabled={resetting}
            className="h-10 px-4 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer disabled:opacity-50 select-none"
          >
            <span className="material-symbols-outlined text-[16px] select-none">restart_alt</span>
            {resetting ? 'Resetting DB...' : 'Reset Seeds'}
          </button>

          {/* Close Banner */}
          <button
            onClick={() => setVisible(false)}
            className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
            title="Minimize student banner"
          >
            <span className="material-symbols-outlined text-[20px] select-none">keyboard_double_arrow_up</span>
          </button>
        </div>

      </div>
    </div>
  );
}
