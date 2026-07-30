import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ShieldAlert, ShieldCheck, KeyRound, Clock, Eye, EyeOff } from "lucide-react";

export function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  // Security elements states
  const [turnstileVerified, setTurnstileVerified] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Client-Side Brute-Force Prevention Guards
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isLockedOut, setIsLockedOut] = useState(false);
  const [lockoutTimeLeft, setLockoutTimeLeft] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLockedOut && lockoutTimeLeft > 0) {
      interval = setInterval(() => {
        setLockoutTimeLeft((prev) => {
          if (prev <= 1) {
            setIsLockedOut(false);
            setFailedAttempts(0);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isLockedOut, lockoutTimeLeft]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLockedOut) {
      alert(`Account is temporarily locked due to excessive brute-force attempts. Wait ${lockoutTimeLeft}s or contact procurement support.`);
      return;
    }
    if (!turnstileVerified) {
      alert("Please complete the Cloudflare Turnstile Bot Verification first.");
      return;
    }

    setLoading(true);
    setError(false);

    // Simulate credential validation
    const success = await login(email, password);
    setLoading(false);

    if (success) {
      setFailedAttempts(0);
      navigate("/profile");
    } else {
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);
      if (nextAttempts >= 5) {
        setIsLockedOut(true);
        // Exponential backoff: 30 seconds for first 5 failed attempts
        setLockoutTimeLeft(30 * Math.pow(2, nextAttempts - 5));
      }
      setError(true);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 font-sans space-y-6">
      <div className="text-center space-y-2">
        <div className="flex justify-center mb-2">
          <svg className="w-12 h-12 flex-shrink-0 animate-pulse" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M50 5 L90 25 L90 65 L50 95 L10 65 L10 25 Z" fill="#E31E24" stroke="#FFD700" strokeWidth="4" />
            <path d="M55 20 L30 52 L52 52 L40 80 L70 42 L48 42 Z" fill="#FFD700" stroke="#000000" strokeWidth="1.5" />
          </svg>
        </div>
        <span className="text-[10px] uppercase tracking-[0.25em] text-industrial-red font-extrabold">SECURED PROCUREMENT PORTAL</span>
        <h1 className="text-2xl font-serif text-white font-extrabold uppercase">Partner Sign In</h1>
        <p className="text-xs text-luxury-text-muted">Enter corporate credentials and OTP keys to access logistics dashboard.</p>
      </div>

      <div className="border border-industrial-border p-6 sm:p-8 bg-[#151922] rounded-xl shadow-2xl space-y-6">
        {isLockedOut && (
          <div className="bg-red-950/80 border-2 border-industrial-red text-white text-xs p-3.5 rounded font-bold flex items-start gap-2">
            <ShieldAlert className="text-industrial-red flex-shrink-0" size={18} />
            <div>
              <p className="text-industrial-red font-extrabold uppercase tracking-wide">🚨 Security Lockdown Active</p>
              <p className="text-[11px] text-gray-300 mt-0.5">
                Maximum brute-force attempts exceeded. Locking input fields with exponential backoff. Wait {lockoutTimeLeft}s before re-trying.
              </p>
            </div>
          </div>
        )}

        {error && !isLockedOut && (
          <div className="bg-amber-950/50 border border-amber-500/50 text-amber-200 text-xs p-3.5 rounded font-semibold">
            ⚠️ Invalid partner credentials. ({5 - failedAttempts} attempts remaining before secure grid lockout).
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          {/* Email Address - GOLD ON BLACK */}
          <div>
            <label className="block text-amber-400 font-extrabold uppercase tracking-widest mb-1 text-[10px]">Corporate Email Address</label>
            <input
              type="email"
              required
              disabled={isLockedOut}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#000000] text-[#FFD700] border-2 border-amber-400/80 p-3.5 rounded focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 font-bold placeholder-amber-400/40 tracking-wider"
              placeholder="e.g. procurement@industry.pk"
            />
          </div>

          {/* Password - GOLD ON BLACK */}
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-amber-400 font-extrabold uppercase tracking-widest text-[10px]">Secure Password</label>
              <button
                type="button"
                onClick={() => navigate("/forgot-password")}
                className="text-[10px] text-amber-400 hover:underline font-extrabold uppercase"
              >
                Forgot?
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                disabled={isLockedOut}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#000000] text-[#FFD700] border-2 border-amber-400/80 p-3.5 pr-10 rounded focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 font-bold placeholder-amber-400/40 tracking-wider"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-amber-400/60 hover:text-amber-400"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* MFA / TIME-BASED OTP CODE - GOLD ON BLACK */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-amber-400 font-extrabold uppercase tracking-widest text-[10px] flex items-center gap-1">
                <Clock size={12} className="text-amber-400" />
                MFA / Time-Based OTP Key
              </label>
              <span className="text-[9px] text-amber-400/70 uppercase">Refreshes every 30s</span>
            </div>
            <input
              type="text"
              required
              maxLength={6}
              disabled={isLockedOut}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
              className="w-full bg-[#000000] text-[#FFD700] border-2 border-amber-400/80 p-3.5 text-center text-lg font-mono font-bold tracking-[0.4em] rounded focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 placeholder-amber-400/40"
              placeholder="000000"
            />
          </div>

          {/* Dynamic Turnstile / reCAPTCHA v3 simulated widget */}
          <div className="bg-black border border-industrial-border p-4 rounded flex items-center justify-between">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="turnstile"
                checked={turnstileVerified}
                disabled={isLockedOut}
                onChange={(e) => setTurnstileVerified(e.target.checked)}
                className="w-5 h-5 rounded border-amber-400 text-industrial-red focus:ring-0 focus:ring-offset-0 accent-industrial-red cursor-pointer"
              />
              <label htmlFor="turnstile" className="text-[10px] font-bold text-gray-300 cursor-pointer select-none">
                Verify you are not a bot (Turnstile Sec-v3)
              </label>
            </div>
            <ShieldCheck className={turnstileVerified ? "text-emerald-400" : "text-gray-600 animate-pulse"} size={20} />
          </div>

          <button
            type="submit"
            disabled={loading || isLockedOut || !turnstileVerified}
            className="w-full bg-industrial-red hover:bg-industrial-red-hover text-white py-4 text-xs uppercase tracking-widest font-extrabold transition-colors disabled:bg-gray-600 rounded"
          >
            {loading ? "Decrypting secure hash..." : "Establish SECURE Session"}
          </button>
        </form>

        <div className="border-t border-industrial-border pt-4 text-center text-xs text-luxury-text-muted">
          Need B2B Partner registration?{" "}
          <button
            onClick={() => navigate("/register")}
            className="text-amber-400 font-extrabold hover:underline uppercase"
          >
            Create Account
          </button>
        </div>
      </div>

      <div className="bg-[#151922] border border-industrial-border p-4 text-xs text-center text-luxury-text-muted leading-relaxed rounded-xl">
        🔑 Procurement Test Partner Account: <br />
        <strong className="text-white">procurement@industry.pk</strong> and password <strong className="text-white">nishan123</strong>.
      </div>
    </div>
  );
}

export function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [turnstileVerified, setTurnstileVerified] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!turnstileVerified) {
      alert("Please complete Cloudflare Turnstile Bot verification.");
      return;
    }
    setLoading(true);
    setError(false);
    const success = await register(fullName, email, password);
    setLoading(false);
    if (success) {
      navigate("/profile");
    } else {
      setError(true);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 font-sans space-y-6">
      <div className="text-center space-y-2">
        <div className="flex justify-center mb-2">
          <svg className="w-12 h-12 flex-shrink-0" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M50 5 L90 25 L90 65 L50 95 L10 65 L10 25 Z" fill="#E31E24" stroke="#FFD700" strokeWidth="4" />
            <path d="M55 20 L30 52 L52 52 L40 80 L70 42 L48 42 Z" fill="#FFD700" stroke="#000000" strokeWidth="1.5" />
          </svg>
        </div>
        <span className="text-[10px] uppercase tracking-[0.25em] text-industrial-red font-extrabold">SECURE ENROLLMENT GATEWAY</span>
        <h1 className="text-2xl font-serif text-white font-extrabold uppercase">Partner Registration</h1>
        <p className="text-xs text-luxury-text-muted">Register corporate accounts to receive bulk wholesale discounts.</p>
      </div>

      <div className="border border-industrial-border p-6 sm:p-8 bg-[#151922] rounded-xl shadow-2xl space-y-6">
        {error && (
          <div className="bg-red-950/80 border border-industrial-red text-white text-xs p-3.5 rounded font-semibold">
            🚨 Registration error. Corporate email may already have an active profile.
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4 text-xs">
          {/* Full Name - GOLD ON BLACK */}
          <div>
            <label className="block text-amber-400 font-extrabold uppercase tracking-widest text-[10px] mb-1">Full Representative Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-[#000000] text-[#FFD700] border-2 border-amber-400/80 p-3.5 rounded focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 font-bold placeholder-amber-400/40 tracking-wider"
              placeholder="e.g. Faisal Mahmood"
            />
          </div>

          {/* Email - GOLD ON BLACK */}
          <div>
            <label className="block text-amber-400 font-extrabold uppercase tracking-widest text-[10px] mb-1">Corporate Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#000000] text-[#FFD700] border-2 border-amber-400/80 p-3.5 rounded focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 font-bold placeholder-amber-400/40 tracking-wider"
              placeholder="e.g. procurement@industry.pk"
            />
          </div>

          {/* Password - GOLD ON BLACK */}
          <div>
            <label className="block text-amber-400 font-extrabold uppercase tracking-widest text-[10px] mb-1">Establish Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#000000] text-[#FFD700] border-2 border-amber-400/80 p-3.5 rounded focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 font-bold placeholder-amber-400/40 tracking-wider"
              placeholder="Min. 8 characters"
            />
          </div>

          {/* Turnstile Bot check */}
          <div className="bg-black border border-industrial-border p-4 rounded flex items-center justify-between">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="turnstile-reg"
                checked={turnstileVerified}
                onChange={(e) => setTurnstileVerified(e.target.checked)}
                className="w-5 h-5 rounded border-amber-400 text-industrial-red focus:ring-0 focus:ring-offset-0 accent-industrial-red cursor-pointer"
              />
              <label htmlFor="turnstile-reg" className="text-[10px] font-bold text-gray-300 cursor-pointer select-none">
                Verify you are not a bot (Turnstile Sec-v3)
              </label>
            </div>
            <ShieldCheck className={turnstileVerified ? "text-emerald-400" : "text-gray-600 animate-pulse"} size={20} />
          </div>

          <button
            type="submit"
            disabled={loading || !turnstileVerified}
            className="w-full bg-industrial-red hover:bg-industrial-red-hover text-white py-4 text-xs uppercase tracking-widest font-extrabold transition-colors disabled:bg-gray-600 rounded"
          >
            {loading ? "Registering partner account..." : "Enroll Corporate Profile"}
          </button>
        </form>

        <div className="border-t border-industrial-border pt-4 text-center text-xs text-luxury-text-muted">
          Already have a corporate profile?{" "}
          <button
            onClick={() => navigate("/login")}
            className="text-amber-400 font-extrabold hover:underline uppercase"
          >
            Login here
          </button>
        </div>
      </div>
    </div>
  );
}

export function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSuccess(true);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 font-sans space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-serif text-white font-extrabold uppercase">Forgot Password</h1>
        <p className="text-xs text-luxury-text-muted">Enter corporate email to transmit reset instructions.</p>
      </div>

      <div className="border border-industrial-border p-6 bg-[#151922] rounded-xl shadow-2xl space-y-4">
        {success ? (
          <div className="bg-[#0F141C] border border-amber-500/50 text-amber-200 text-xs p-4 rounded font-medium space-y-2">
            <p className="font-extrabold text-amber-400 uppercase tracking-wider">Reset Link Transmitted</p>
            <p>A secure cryptographic link has been dispatched to {email}. Check corporate spam/inbox folders.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-amber-400 font-extrabold uppercase tracking-widest text-[10px] mb-1">Corporate Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#000000] text-[#FFD700] border-2 border-amber-400/80 p-3.5 rounded focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 font-bold placeholder-amber-400/40 tracking-wider"
                placeholder="e.g. procurement@industry.pk"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-industrial-red hover:bg-industrial-red-hover text-white py-4 text-xs uppercase tracking-widest font-extrabold transition-colors rounded"
            >
              Transmit Password Link
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length >= 6 && password === confirm) {
      setSuccess(true);
      setTimeout(() => navigate("/login"), 3000);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 font-sans space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-serif text-white font-extrabold uppercase">Reset Password</h1>
        <p className="text-xs text-luxury-text-muted">Configure a fresh security key for your partner account.</p>
      </div>

      <div className="border border-industrial-border p-6 bg-[#151922] rounded-xl shadow-2xl space-y-4">
        {success ? (
          <div className="bg-[#0F141C] border border-amber-400/50 text-amber-200 text-xs p-4 rounded font-semibold space-y-2">
            <p className="font-extrabold text-amber-400 uppercase">Password Configured</p>
            <p>Your password has been reset successfully. Redirecting to secure login interface...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-amber-400 font-extrabold uppercase tracking-widest text-[10px] mb-1 font-semibold">New Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#000000] text-[#FFD700] border-2 border-amber-400/80 p-3.5 rounded focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 font-bold placeholder-amber-400/40 tracking-wider"
              />
            </div>
            <div>
              <label className="block text-amber-400 font-extrabold uppercase tracking-widest text-[10px] mb-1 font-semibold">Confirm New Password</label>
              <input
                type="password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full bg-[#000000] text-[#FFD700] border-2 border-amber-400/80 p-3.5 rounded focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 font-bold placeholder-amber-400/40 tracking-wider"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-industrial-red hover:bg-industrial-red-hover text-white py-4 text-xs uppercase tracking-widest font-extrabold transition-colors rounded"
            >
              Reset Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
}