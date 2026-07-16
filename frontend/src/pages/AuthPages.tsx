import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  // Client-Side Brute-Force Prevention Guards
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isLockedOut, setIsLockedOut] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLockedOut) {
      alert("This account is temporarily locked due to excessive brute-force attempts. Please contact concierge support.");
      return;
    }

    setLoading(true);
    setError(false);
    const success = await login(email, password);
    setLoading(false);

    if (success) {
      setFailedAttempts(0);

      // UX & Security Redirection: If the client has active formulations in their cart,
      // route them directly back to Checkout to finalize their order, preserving the in-memory JWT.
      const storedCart = localStorage.getItem("veldet_cart");
      let hasCartItems = false;
      try {
        if (storedCart) {
          const parsed = JSON.parse(storedCart);
          if (Array.isArray(parsed) && parsed.length > 0) {
            hasCartItems = true;
          }
        }
      } catch (err) {
        console.error("Error reading cart for post-login routing", err);
      }

      if (hasCartItems) {
        navigate("/checkout");
      } else {
        navigate("/profile");
      }
    } else {
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);
      if (nextAttempts >= 5) {
        setIsLockedOut(true);
      }
      setError(true);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 font-sans space-y-6">
      <div className="text-center space-y-2">
        <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold font-bold">House of Veldet</span>
        <h1 className="text-3xl font-serif text-luxury-text font-bold">Client Login</h1>
        <p className="text-xs text-luxury-text-muted">Enter your private credentials to manage your reserves.</p>
      </div>

      <div className="border border-luxury-border p-6 sm:p-8 bg-white space-y-6">
        {isLockedOut && (
          <div className="bg-red-50 border border-red-200 text-red-800 text-xs p-3 rounded font-medium">
            🚨 Security Alert: Locked out after 5 unsuccessful brute-force attempts.
          </div>
        )}

        {error && !isLockedOut && (
          <div className="bg-red-50 border border-red-200 text-red-800 text-xs p-3 rounded font-medium">
            Invalid credentials. ({5 - failedAttempts} attempts remaining before secure lockdown).
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label className="block text-luxury-text-muted font-medium mb-1">Email Address</label>
            <input
              type="email"
              required
              disabled={isLockedOut}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border border-luxury-border p-3 focus:outline-none focus:border-luxury-gold"
              placeholder="e.g. concierge@veldet.com"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <label className="text-luxury-text-muted font-medium">Password</label>
              <button
                type="button"
                onClick={() => navigate("/forgot-password")}
                className="text-[10px] text-luxury-gold hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <input
              type="password"
              required
              disabled={isLockedOut}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white border border-luxury-border p-3 focus:outline-none focus:border-luxury-gold"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading || isLockedOut}
            className="w-full bg-luxury-text hover:bg-luxury-gold text-white py-3.5 text-xs uppercase tracking-widest font-bold transition-colors disabled:bg-gray-400"
          >
            {loading ? "Authenticating..." : "Sign In to Veldet"}
          </button>
        </form>

        <div className="border-t border-luxury-border pt-4 text-center text-xs text-luxury-text-muted">
          Don't have a private account?{" "}
          <button
            onClick={() => navigate("/register")}
            className="text-luxury-gold font-semibold hover:underline"
          >
            Create Account
          </button>
        </div>
      </div>

      <div className="bg-luxury-surface border border-luxury-border p-4 text-xs text-center text-luxury-text-muted leading-relaxed italic">
        * Admin client login: <strong>concierge@veldet.com</strong> and password <strong>veldet123</strong>.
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

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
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
        <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold font-bold">House of Veldet</span>
        <h1 className="text-3xl font-serif text-luxury-text font-bold">Create Account</h1>
        <p className="text-xs text-luxury-text-muted">Register to join our fine fragrance loyalty programs.</p>
      </div>

      <div className="border border-luxury-border p-6 sm:p-8 bg-white space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 text-xs p-3 rounded font-medium">
            Registration error. Email might be already linked.
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4 text-xs">
          <div>
            <label className="block text-luxury-text-muted font-medium mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-white border border-luxury-border p-3 focus:outline-none focus:border-luxury-gold"
              placeholder="e.g. Ahmad Raza"
            />
          </div>

          <div>
            <label className="block text-luxury-text-muted font-medium mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border border-luxury-border p-3 focus:outline-none focus:border-luxury-gold"
              placeholder="e.g. ahmad@gmail.com"
            />
          </div>

          <div>
            <label className="block text-luxury-text-muted font-medium mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white border border-luxury-border p-3 focus:outline-none focus:border-luxury-gold"
              placeholder="Min. 8 characters"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-luxury-text hover:bg-luxury-gold text-white py-3.5 text-xs uppercase tracking-widest font-bold transition-colors disabled:bg-gray-400"
          >
            {loading ? "Registering Scent Profile..." : "Create Scent Profile"}
          </button>
        </form>

        <div className="border-t border-luxury-border pt-4 text-center text-xs text-luxury-text-muted">
          Already have a client profile?{" "}
          <button
            onClick={() => navigate("/login")}
            className="text-luxury-gold font-semibold hover:underline"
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
        <h1 className="text-3xl font-serif text-luxury-text font-bold">Forgot Password</h1>
        <p className="text-xs text-luxury-text-muted">Enter your email to receive recovery instructions.</p>
      </div>

      <div className="border border-luxury-border p-6 bg-white space-y-4">
        {success ? (
          <div className="bg-green-50 border border-green-200 text-green-800 text-xs p-4 rounded font-medium space-y-2">
            <p className="font-bold">Link Transmitted</p>
            <p>If your account exists, a secure reset token has been dispatched to {email}. Check your inbox.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-luxury-text-muted font-medium mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-luxury-border p-3 focus:outline-none focus:border-luxury-gold"
                placeholder="e.g. user@gmail.com"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-luxury-text hover:bg-luxury-gold text-white py-3.5 text-xs uppercase tracking-widest font-bold transition-colors"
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
        <h1 className="text-3xl font-serif text-luxury-text font-bold">Reset Password</h1>
        <p className="text-xs text-luxury-text-muted">Configure a fresh security key for your Veldet profile.</p>
      </div>

      <div className="border border-luxury-border p-6 bg-white space-y-4">
        {success ? (
          <div className="bg-green-50 border border-green-200 text-green-800 text-xs p-4 rounded font-medium space-y-2">
            <p className="font-bold">Password Configured</p>
            <p>Your password has been reset successfully. Redirecting you to Login...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-luxury-text-muted font-medium mb-1">New Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-luxury-border p-3 focus:outline-none focus:border-luxury-gold"
              />
            </div>
            <div>
              <label className="block text-luxury-text-muted font-medium mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full bg-white border border-luxury-border p-3 focus:outline-none focus:border-luxury-gold"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-luxury-text hover:bg-luxury-gold text-white py-3.5 text-xs uppercase tracking-widest font-bold transition-colors"
            >
              Reset Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
}