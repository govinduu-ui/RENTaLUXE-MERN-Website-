import React, { useEffect } from 'react';

interface ErrorToastProps {
  message: string;
  visible: boolean;
  onHide: () => void;
}

export default function ErrorToast({ message, visible, onHide }: ErrorToastProps) {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(() => {
        onHide();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [visible, onHide]);

  if (!visible) return null;

  return (
    <div className="fixed top-0 left-1/2 -translate-x-1/2 z-[100] animate-slide-down">
      <div className="bg-[#ffdad6] border border-[#ba1a1a]/20 px-6 py-2 rounded-full flex items-center gap-2 shadow-xl">
        <span className="material-symbols-outlined text-[#ba1a1a] text-[20px] select-none">
          error
        </span>
        <span className="text-sm font-semibold text-[#93000a] tracking-wide font-sans">
          {message}
        </span>
      </div>
    </div>
  );
}
