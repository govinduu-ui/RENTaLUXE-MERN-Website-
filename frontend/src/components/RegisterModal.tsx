import React, { useState } from 'react';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (token: string, user: { id: string; name: string; email: string; role: 'admin' | 'user' }) => void;
  onToggleLogin: () => void;
  triggerError: (msg: string) => void;
}

export default function RegisterModal({
  isOpen,
  onClose,
  onSuccess,
  onToggleLogin,
  triggerError
}: RegisterModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      triggerError('Please fill out all registration fields.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to register account.');
      }

      onSuccess(data.token, data.user);
      onClose();
    } catch (err: any) {
      triggerError(err.message || 'Failed to sign up.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#191c1e]/40 backdrop-blur-md flex items-center justify-center p-5">
      <div className="w-full max-w-[440px] glass-morphism rounded-xl shadow-2xl p-8 relative animate-in fade-in zoom-in duration-300">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-[#45483d] hover:text-[#191c1e] transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined select-none">close</span>
        </button>

        {/* Brand Header */}
        <div className="text-center mb-6">
          <h2 className="font-headline text-2xl font-bold text-[#191c1e] mb-1">
            Create Account
          </h2>
          <p className="text-xs text-[#45483d]">
            Join RENTaLUXE & make online reservations
          </p>
        </div>

        {/* Register Form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Name Field */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#45483d] ml-1" htmlFor="reg-name">
              Full Name
            </label>
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#76786c] group-focus-within:text-primary transition-colors select-none text-[20px]">
                person
              </span>
              <input
                id="reg-name"
                type="text"
                className="w-full h-11 pl-10 pr-4 bg-white border border-[#c6c8ba] rounded-lg focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none text-sm text-[#191c1e] placeholder:text-[#76786c]/50"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          {/* Email Field */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#45483d] ml-1" htmlFor="reg-email">
              Email Address
            </label>
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#76786c] group-focus-within:text-primary transition-colors select-none text-[20px]">
                mail
              </span>
              <input
                id="reg-email"
                type="email"
                className="w-full h-11 pl-10 pr-4 bg-white border border-[#c6c8ba] rounded-lg focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none text-sm text-[#191c1e] placeholder:text-[#76786c]/50"
                placeholder="yourname@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#45483d] ml-1" htmlFor="reg-password">
              Choose Password
            </label>
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#76786c] group-focus-within:text-primary transition-colors select-none text-[20px]">
                lock
              </span>
              <input
                id="reg-password"
                type="password"
                className="w-full h-11 pl-10 pr-4 bg-white border border-[#c6c8ba] rounded-lg focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none text-sm text-[#191c1e] placeholder:text-[#76786c]/50"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {/* Register Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 bg-primary text-on-primary font-semibold text-sm rounded-lg shadow-lg shadow-primary/25 hover:scale-[1.01] active:scale-[0.98] transition-all duration-200 mt-2 flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Registering...' : 'Create Account'}
            <span className="material-symbols-outlined text-[18px] select-none">arrow_forward</span>
          </button>
        </form>

        {/* Footer Link */}
        <p className="mt-6 text-center text-xs text-[#45483d]">
          Already have an account?
          <button
            onClick={onToggleLogin}
            className="text-primary font-bold hover:underline transition-all ml-1 cursor-pointer"
          >
            Sign in instead
          </button>
        </p>

      </div>
    </div>
  );
}
