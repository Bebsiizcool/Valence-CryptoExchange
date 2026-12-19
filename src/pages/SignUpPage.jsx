import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldAlert,
  User,
} from 'lucide-react';
import { useValence } from '../context/ValenceContext';

export default function SignUpPage() {
  const { signInDemoUser } = useValence();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');

  const passwordStrength = useMemo(() => {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
  }, [password]);

  function validate() {
    const next = {};
    if (!name.trim() || name.trim().length < 2) {
      next.name = 'Enter your full name (at least 2 characters).';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Enter a valid email address.';
    }
    if (!password || password.length < 8) {
      next.password = 'Use at least 8 characters for your demo password.';
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSuccessMsg('');
    if (!validate()) return;

    signInDemoUser({ name: name.trim(), email: email.trim() });
    setSuccessMsg('Demo account created! Redirecting to Security & 2FA setup...');
    setTimeout(() => navigate('/security'), 800);
  }

  const strengthLabel = ['Too short', 'Weak', 'Fair', 'Strong', 'Very Strong'][passwordStrength];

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
            Step 1 of Journey
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#F5F1F2]">
            Create Your VALENCE Account
          </h1>
          <p className="mt-1.5 text-xs text-[#A49AA0]">
            Start exploring live crypto markets with a clean, guided HCI workflow.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {/* Name */}
          <div>
            <label htmlFor="signup-name" className="mb-1.5 block text-xs font-medium text-[#F5F1F2]">
              Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A49AA0]" />
              <input
                id="signup-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Zohaib ul Hassan"
                className="valence-input pl-10"
              />
            </div>
            {errors.name && (
              <p className="mt-1 flex items-center gap-1 text-xs text-[#EA3943]">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{errors.name}</span>
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="signup-email" className="mb-1.5 block text-xs font-medium text-[#F5F1F2]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A49AA0]" />
              <input
                id="signup-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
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
              htmlFor="signup-password"
              className="mb-1.5 block text-xs font-medium text-[#F5F1F2]"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A49AA0]" />
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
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

            {password && (
              <div className="mt-2">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((level) => (
                    <span
                      key={level}
                      className={`h-1 flex-1 rounded-full transition-colors ${
                        passwordStrength >= level
                          ? passwordStrength >= 3
                            ? 'bg-[#16C784]'
                            : 'bg-[#E52B50]'
                          : 'bg-[#570019]/35'
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1 text-[11px] text-[#A49AA0]">
                  Strength: <span className="font-semibold text-[#F5F1F2]">{strengthLabel}</span>
                </p>
              </div>
            )}

            {errors.password && (
              <p className="mt-1 flex items-center gap-1 text-xs text-[#EA3943]">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{errors.password}</span>
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="signup-confirm"
              className="mb-1.5 block text-xs font-medium text-[#F5F1F2]"
            >
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A49AA0]" />
              <input
                id="signup-confirm"
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="valence-input pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A49AA0] hover:text-[#F5F1F2]"
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="mt-1 flex items-center gap-1 text-xs text-[#EA3943]">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{errors.confirmPassword}</span>
              </p>
            )}
          </div>

          {successMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-[#16C784]/40 bg-[#16C784]/10 p-3 text-xs text-[#16C784]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <button type="submit" className="valence-btn-primary w-full py-2.5">
            Create Demo Account
          </button>
        </form>

        <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#C8103E]/20 bg-[#080508]/70 p-3 text-[11px] leading-relaxed text-[#A49AA0]">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E52B50]" />
          <span>
            Frontend HCI demonstration only — accounts are stored locally in browser storage and do
            not connect to a backend authentication server.
          </span>
        </div>

        <p className="mt-5 text-center text-xs text-[#A49AA0]">
          Already have an account?{' '}
          <Link to="/signin" className="font-semibold text-[#E52B50] hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </motion.div>
  );
}
