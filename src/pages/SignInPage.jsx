import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Lock, Mail, ShieldAlert } from 'lucide-react';
import { useValence } from '../context/ValenceContext';

export default function SignInPage() {
  const { signInDemoUser, notify } = useValence();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');

  function validate() {
    const next = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (!password || password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSuccessMsg('');
    if (!validate()) return;

    signInDemoUser({
      name: email.split('@')[0],
      email: email.trim(),
      rememberMe,
    });
    setSuccessMsg('Demo sign-in successful. Redirecting to your Security & Wallet overview...');
    setTimeout(() => navigate('/security'), 750);
  }

  function handleForgotPassword() {
    setForgotNotice(true);
    notify({
      title: 'Demo Password Reset',
      description: 'In a live system, a recovery link would be sent to your verified email.',
      type: 'info',
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-md flex-col justify-center px-4 py-12"
    >
      <div className="valence-card p-6 sm:p-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C8103E]/35 bg-[#570019]/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#E52B50]">
            Valence Account
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#F5F1F2]">
            Sign In to Your Demo Session
          </h1>
          <p className="mt-1.5 text-xs text-[#A49AA0]">
            Access simulated portfolio tracking and security controls.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {/* Email */}
          <div>
            <label htmlFor="signin-email" className="mb-1.5 block text-xs font-medium text-[#F5F1F2]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A49AA0]" />
              <input
                id="signin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@university.edu"
                className="valence-input pl-10"
              />
            </div>
            {errors.email && (
              <p className="mt-1 flex items-center gap-1 text-xs text-[#EA3943]">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{errors.email}</span>
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="signin-password"
              className="mb-1.5 block text-xs font-medium text-[#F5F1F2]"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A49AA0]" />
              <input
                id="signin-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="valence-input pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A49AA0] hover:text-[#F5F1F2]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 flex items-center gap-1 text-xs text-[#EA3943]">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{errors.password}</span>
              </p>
            )}
          </div>

          {/* Remember Me + Forgot */}
          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex cursor-pointer items-center gap-2 text-[#A49AA0]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-[#C8103E]/40 bg-[#080508] accent-[#C8103E]"
              />
              <span>Remember me</span>
            </label>

            <button
              type="button"
              onClick={handleForgotPassword}
              className="font-medium text-[#E52B50] hover:underline"
            >
              Forgot password?
            </button>
          </div>

          {forgotNotice && (
            <div className="rounded-xl border border-[#C8103E]/25 bg-[#14090E] p-3 text-xs text-[#A49AA0]">
              Demo prototype note: password recovery emails are simulated and no real credentials are
              stored on a server.
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-[#16C784]/40 bg-[#16C784]/10 p-3 text-xs text-[#16C784]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <button type="submit" className="valence-btn-primary w-full py-2.5">
            Sign In
          </button>
        </form>

        <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#C8103E]/20 bg-[#080508]/70 p-3 text-[11px] leading-relaxed text-[#A49AA0]">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E52B50]" />
          <span>
            Frontend HCI demonstration only — no real authentication server or sensitive password
            storage is used.
          </span>
        </div>

        <p className="mt-5 text-center text-xs text-[#A49AA0]">
          New to VALENCE?{' '}
          <Link to="/signup" className="font-semibold text-[#E52B50] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </motion.div>
  );
}
