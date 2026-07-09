import React, { useState } from 'react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (token: string, user: { id: string; name: string; email: string; role: 'admin' | 'user' }) => void;
  onToggleRegister: () => void;
  triggerError: (msg: string) => void;
}

export default function LoginModal({
  isOpen,
  onClose,
  onSuccess,
  onToggleRegister,
  triggerError
}: LoginModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [socialProvider, setSocialProvider] = useState<'Google' | 'Apple' | null>(null);
  const [socialEmail, setSocialEmail] = useState('');
  const [socialName, setSocialName] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      triggerError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'not authorized');
      }

      onSuccess(data.token, data.user);
      onClose();
    } catch (err: any) {
      triggerError(err.message || 'not authorized');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!socialEmail) {
      triggerError('Please enter your email address.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/social-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: socialEmail,
          name: socialName || socialEmail.split('@')[0],
          provider: socialProvider?.toLowerCase()
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to authorize social account');
      }

      onSuccess(data.token, data.user);
      onClose();
      setSocialProvider(null);
      setSocialEmail('');
      setSocialName('');
    } catch (err: any) {
      triggerError(err.message || 'Failed to authorize social account');
    } finally {
      setLoading(false);
    }
  };

  if (socialProvider === 'Google') {
    return (
      <div className="fixed inset-0 z-50 bg-[#191c1e]/40 backdrop-blur-md flex items-center justify-center p-5">
        <div className="w-full max-w-[440px] bg-white rounded-xl shadow-2xl p-8 relative animate-in fade-in zoom-in duration-300 border border-[#eceef0]">
          {/* Close Button */}
          <button 
            onClick={() => {
              setSocialProvider(null);
              onClose();
            }}
            className="absolute top-4 right-4 text-[#45483d] hover:text-[#191c1e] transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined select-none">close</span>
          </button>

          {/* Google Header */}
          <div className="text-center mb-6">
            <div className="flex justify-center mb-3">
              <svg className="w-10 h-10" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                ></path>
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                ></path>
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  fill="#FBBC05"
                ></path>
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                ></path>
              </svg>
            </div>
            <h2 className="text-xl font-bold text-[#191c1e] mb-1">
              Sign in with Google
            </h2>
            <p className="text-xs text-[#5f6368]">
              to continue to <span className="text-primary font-bold">RENTaLUXE</span>
            </p>
          </div>

          <form onSubmit={handleSocialSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#5f6368]" htmlFor="social-email">
                Google Email
              </label>
              <input
                id="social-email"
                type="email"
                required
                className="w-full h-11 px-3 bg-white border border-[#dadce0] rounded-md focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8] transition-all outline-none text-sm text-[#202124] placeholder:text-[#5f6368]/40"
                placeholder="you@gmail.com"
                value={socialEmail}
                onChange={(e) => setSocialEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#5f6368]" htmlFor="social-name">
                Your Name (optional)
              </label>
              <input
                id="social-name"
                type="text"
                className="w-full h-11 px-3 bg-white border border-[#dadce0] rounded-md focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8] transition-all outline-none text-sm text-[#202124] placeholder:text-[#5f6368]/40"
                placeholder="John Doe"
                value={socialName}
                onChange={(e) => setSocialName(e.target.value)}
              />
            </div>

            <div className="flex justify-between items-center pt-4">
              <button
                type="button"
                onClick={() => setSocialProvider(null)}
                className="text-sm font-semibold text-[#1a73e8] hover:bg-[#1a73e8]/5 px-3 h-10 rounded transition-colors cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-[#1a73e8] hover:bg-[#1557b0] text-white text-sm font-semibold px-6 h-10 rounded shadow transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center"
              >
                {loading ? 'Connecting...' : 'Next'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (socialProvider === 'Apple') {
    return (
      <div className="fixed inset-0 z-50 bg-[#191c1e]/40 backdrop-blur-md flex items-center justify-center p-5">
        <div className="w-full max-w-[440px] bg-[#111111] text-white rounded-xl shadow-2xl p-8 relative animate-in fade-in zoom-in duration-300">
          {/* Close Button */}
          <button 
            onClick={() => {
              setSocialProvider(null);
              onClose();
            }}
            className="absolute top-4 right-4 text-[#888888] hover:text-white transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined select-none">close</span>
          </button>

          {/* Apple Header */}
          <div className="text-center mb-6">
            <div className="flex justify-center mb-3 text-white">
              <span className="material-symbols-outlined text-[36px] select-none" style={{ fontVariationSettings: "'FILL' 1" }}>
                apps
              </span>
            </div>
            <h2 className="text-xl font-bold mb-1">
              Sign in with Apple ID
            </h2>
            <p className="text-xs text-[#888888]">
              Use your Apple ID to sign in to RENTaLUXE.
            </p>
          </div>

          <form onSubmit={handleSocialSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#888888]" htmlFor="apple-email">
                Apple ID (Email)
              </label>
              <input
                id="apple-email"
                type="email"
                required
                className="w-full h-11 px-3 bg-[#222222] border border-[#444444] rounded-md focus:border-[#0070c9] focus:ring-1 focus:ring-[#0070c9] transition-all outline-none text-sm text-white placeholder:text-[#888888]/40"
                placeholder="name@icloud.com"
                value={socialEmail}
                onChange={(e) => setSocialEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#888888]" htmlFor="apple-name">
                Full Name (optional)
              </label>
              <input
                id="apple-name"
                type="text"
                className="w-full h-11 px-3 bg-[#222222] border border-[#444444] rounded-md focus:border-[#0070c9] focus:ring-1 focus:ring-[#0070c9] transition-all outline-none text-sm text-white placeholder:text-[#888888]/40"
                placeholder="John Doe"
                value={socialName}
                onChange={(e) => setSocialName(e.target.value)}
              />
            </div>

            <div className="flex justify-between items-center pt-4">
              <button
                type="button"
                onClick={() => setSocialProvider(null)}
                className="text-sm font-semibold text-[#0070c9] hover:bg-[#0070c9]/10 px-3 h-10 rounded transition-colors cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-white text-black hover:bg-[#e1e1e1] text-sm font-semibold px-6 h-10 rounded transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center"
              >
                {loading ? 'Connecting...' : 'Continue'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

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
            Welcome Back
          </h2>
          <p className="text-xs text-[#45483d]">
            Sign in to your RENTaLUXE account
          </p>
        </div>

        {/* Login Form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Email Field */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#45483d] ml-1" htmlFor="email">
              Email Address
            </label>
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#76786c] group-focus-within:text-primary transition-colors select-none text-[20px]">
                mail
              </span>
              <input
                id="email"
                type="email"
                className="w-full h-12 pl-10 pr-4 bg-white border border-[#c6c8ba] rounded-lg focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none text-sm text-[#191c1e] placeholder:text-[#76786c]/50"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-1">
            <div className="flex justify-between items-center px-1">
              <label className="text-xs font-semibold text-[#45483d]" htmlFor="password">
                Password
              </label>
              <button
                type="button"
                onClick={() => triggerError('Forgotten passwords feature is disabled for security reasons.')}
                className="text-xs font-semibold text-primary hover:underline transition-all cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#76786c] group-focus-within:text-primary transition-colors select-none text-[20px]">
                lock
              </span>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="w-full h-12 pl-10 pr-10 bg-white border border-[#c6c8ba] rounded-lg focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none text-sm text-[#191c1e] placeholder:text-[#76786c]/50"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#76786c] hover:text-[#191c1e] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px] select-none">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 bg-primary text-on-primary font-semibold text-sm rounded-lg shadow-lg shadow-primary/25 hover:scale-[1.01] active:scale-[0.98] transition-all duration-200 mt-2 flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login'}
            <span className="material-symbols-outlined text-[18px] select-none">arrow_forward</span>
          </button>
        </form>

        {/* Social Login / Divider */}
        <div className="mt-5">
          <div className="relative flex items-center gap-3 mb-4">
            <div className="flex-grow h-px bg-[#c6c8ba]"></div>
            <span className="text-[10px] font-semibold text-[#76786c] uppercase tracking-widest select-none">
              or continue with
            </span>
            <div className="flex-grow h-px bg-[#c6c8ba]"></div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setSocialProvider('Google')}
              className="h-10 border border-[#c6c8ba] rounded-lg flex items-center justify-center gap-2 hover:bg-[#eceef0] transition-colors active:scale-[0.97] cursor-pointer text-xs font-semibold"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                ></path>
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                ></path>
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  fill="#FBBC05"
                ></path>
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                ></path>
              </svg>
              <span className="text-[#191c1e]">Google</span>
            </button>
            <button
              onClick={() => setSocialProvider('Apple')}
              className="h-10 border border-[#c6c8ba] rounded-lg flex items-center justify-center gap-2 hover:bg-[#eceef0] transition-colors active:scale-[0.97] cursor-pointer text-xs font-semibold"
            >
              <span className="material-symbols-outlined text-[#191c1e] text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                apps
              </span>
              <span className="text-[#191c1e]">Apple</span>
            </button>
          </div>
        </div>

        {/* Footer Link */}
        <p className="mt-6 text-center text-xs text-[#45483d]">
          New to RENTaLUXE?
          <button
            onClick={onToggleRegister}
            className="text-primary font-bold hover:underline transition-all ml-1 cursor-pointer"
          >
            Create an account
          </button>
        </p>

      </div>
    </div>
  );
}
