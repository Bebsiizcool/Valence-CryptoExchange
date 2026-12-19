import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bell,
  CheckCircle2,
  KeyRound,
  Laptop,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { useValence } from '../context/ValenceContext';
import InfoTooltip from '../components/InfoTooltip';

export default function SecurityPage() {
  const { user, security, setSecurity, notify } = useValence();
  const [verificationCode, setVerificationCode] = useState('');
  const [show2FASetup, setShow2FASetup] = useState(false);

  const securityScore = useMemo(() => {
    let score = 40; // Baseline account
    if (security.twoFactorEnabled) score += 35;
    if (security.loginAlerts) score += 15;
    if (security.withdrawalConfirmation) score += 10;
    return score;
  }, [security]);

  function handleToggle2FA() {
    if (security.twoFactorEnabled) {
      setSecurity((prev) => ({ ...prev, twoFactorEnabled: false }));
      setShow2FASetup(false);
      notify({
        title: 'Demo 2FA Disabled',
        description: 'Two-factor authentication simulation turned off.',
        type: 'warning',
      });
    } else {
      setShow2FASetup(true);
    }
  }

  function handleConfirm2FASetup(e) {
    e.preventDefault();
    if (verificationCode.trim().length < 6) {
      notify({
        title: 'Enter 6-Digit Demo Code',
        description: 'Enter any 6 digits (e.g. 123456) to test the 2FA activation flow.',
        type: 'warning',
      });
      return;
    }
    setSecurity((prev) => ({ ...prev, twoFactorEnabled: true }));
    setShow2FASetup(false);
    setVerificationCode('');
    notify({
      title: 'Two-Factor Authentication Active (Demo)',
      description: 'Account protection status updated to reflect simulated 2FA.',
      type: 'success',
    });
  }

  function handleToggleAlerts() {
    const next = !security.loginAlerts;
    setSecurity((prev) => ({ ...prev, loginAlerts: next }));
    notify({
      title: next ? 'Login Alerts Enabled' : 'Login Alerts Paused',
      description: next
        ? 'You will see immediate status notifications on sign-in events.'
        : 'Demo login alert notifications paused.',
      type: 'info',
    });
  }

  function handleToggleWithdrawalConfirm() {
    const next = !security.withdrawalConfirmation;
    setSecurity((prev) => ({ ...prev, withdrawalConfirmation: next }));
    notify({
      title: next ? 'Confirmation Safeguard Active' : 'Safeguard Updated',
      description: next
        ? 'Extra review confirmation required before simulated transfers.'
        : 'Simulated transfer confirmation preference updated.',
      type: 'info',
    });
  }

  function handleRevokeSession(sessionId) {
    setSecurity((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== sessionId),
    }));
    notify({
      title: 'Demo Session Revoked',
      description: 'Selected device session removed from active sessions list.',
      type: 'info',
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E52B50]">
            Protection & Control
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#F5F1F2] sm:text-4xl">
            Account Security Settings
          </h1>
          <p className="mt-1.5 text-sm text-[#A49AA0]">
            Clear security visibility and user control designed to eliminate uncertainty for new
            crypto users.
          </p>
        </div>

        {!user && (
          <Link to="/signin" className="valence-btn-secondary">
            Sign In to Personalize
          </Link>
        )}
      </div>

      {/* HCI Prototype Disclaimer */}
      <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-[#C8103E]/30 bg-[#570019]/20 p-4 text-xs leading-relaxed text-[#F5F1F2]">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#E52B50]" />
        <p>
          <strong>Frontend Security Demonstration:</strong> These controls demonstrate how VALENCE
          communicates account security status, 2FA setup, login alerts, and session control. No
          real cryptographic 2FA secrets or backend authentication are enforced.
        </p>
      </div>

      {/* Security Status Card */}
      <div className="valence-card mt-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${
                securityScore >= 85
                  ? 'border-[#16C784]/45 bg-[#16C784]/15 text-[#16C784]'
                  : 'border-[#E52B50]/45 bg-[#C8103E]/15 text-[#E52B50]'
              }`}
            >
              <ShieldCheck className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A49AA0]">
                Account Security Status {user ? `• ${user.email}` : '• Guest Demo'}
              </p>
              <div className="mt-1 flex items-center gap-3">
                <h2 className="font-display text-2xl font-bold text-[#F5F1F2]">
                  {securityScore >= 85
                    ? 'Strong Protection'
                    : securityScore >= 60
                      ? 'Moderate Protection'
                      : 'Basic Protection'}
                </h2>
                <span className="rounded-full border border-[#C8103E]/35 bg-[#080508] px-3 py-0.5 font-mono text-xs font-bold text-[#F5F1F2]">
                  {securityScore}/100
                </span>
              </div>
            </div>
          </div>

          <div className="w-full max-w-xs">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#080508]">
              <div
                style={{ width: `${securityScore}%` }}
                className={`h-full rounded-full transition-all duration-300 ${
                  securityScore >= 85 ? 'bg-[#16C784]' : 'bg-[#E52B50]'
                }`}
              />
            </div>
            <p className="mt-1.5 text-right text-[11px] text-[#A49AA0]">
              {security.twoFactorEnabled
                ? 'All recommended demo safeguards active'
                : 'Enable 2FA below to reach Strong Protection'}
            </p>
          </div>
        </div>
      </div>

      {/* Security Controls Grid */}
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {/* 2FA Card */}
        <div className="valence-card flex flex-col justify-between p-6">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C8103E]/35 bg-[#570019]/30 text-[#E52B50]">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display text-base font-bold text-[#F5F1F2]">
                      Two-Factor Authentication (2FA)
                    </h3>
                    <InfoTooltip
                      term="Two-Factor Authentication"
                      explanation="Requires a temporary 6-digit code from an authenticator app in addition to your password."
                    />
                  </div>
                  <p className="text-xs text-[#A49AA0]">Authenticator app simulation</p>
                </div>
              </div>

              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  security.twoFactorEnabled
                    ? 'bg-[#16C784]/15 text-[#16C784]'
                    : 'bg-amber-500/15 text-amber-300'
                }`}
              >
                {security.twoFactorEnabled ? 'Enabled' : 'Disabled'}
              </span>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#A49AA0]">
              Protect simulated sign-ins and account changes with a second verification step.
            </p>

            {show2FASetup && !security.twoFactorEnabled && (
              <form
                onSubmit={handleConfirm2FASetup}
                className="mt-4 space-y-3 rounded-xl border border-[#C8103E]/35 bg-[#080508]/85 p-4"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F5F1F2]">
                  <KeyRound className="h-4 w-4 text-[#E52B50]" />
                  <span>Demo Setup Key: VALENCE-DEMO-2FA9</span>
                </div>
                <p className="text-[11px] text-[#A49AA0]">
                  Enter any 6-digit test code (e.g., <span className="font-mono text-[#F5F1F2]">482910</span>) to preview 2FA activation.
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="6-digit code"
                    className="valence-input font-mono tracking-widest"
                  />
                  <button type="submit" className="valence-btn-primary shrink-0">
                    Verify
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="mt-5">
            <button
              type="button"
              onClick={handleToggle2FA}
              className={security.twoFactorEnabled ? 'valence-btn-secondary w-full' : 'valence-btn-primary w-full'}
            >
              {security.twoFactorEnabled ? 'Disable Demo 2FA' : 'Set Up Two-Factor Auth'}
            </button>
          </div>
        </div>

        {/* Alerts & Safeguards Card */}
        <div className="valence-card flex flex-col justify-between p-6">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C8103E]/35 bg-[#570019]/30 text-[#E52B50]">
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#F5F1F2]">Login Alerts</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#A49AA0]">
                    Notify immediately whenever a new device or browser starts a session.
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={security.loginAlerts}
                onClick={handleToggleAlerts}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  security.loginAlerts ? 'bg-[#16C784]' : 'bg-[#570019]/60'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-[#F5F1F2] transition-transform ${
                    security.loginAlerts ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-start justify-between gap-4 border-t border-[#C8103E]/15 pt-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C8103E]/35 bg-[#570019]/30 text-[#E52B50]">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#F5F1F2]">
                    Order & Transfer Review Prompts
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#A49AA0]">
                    Display summary confirmation dialogs before any simulated action executes.
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={security.withdrawalConfirmation}
                onClick={handleToggleWithdrawalConfirm}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  security.withdrawalConfirmation ? 'bg-[#16C784]' : 'bg-[#570019]/60'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-[#F5F1F2] transition-transform ${
                    security.withdrawalConfirmation ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-[#C8103E]/20 bg-[#080508]/75 px-4 py-3 text-xs text-[#A49AA0]">
            Anti-phishing demo code:{' '}
            <span className="font-mono font-semibold text-[#F5F1F2]">
              {security.antiPhishingCode}
            </span>
          </div>
        </div>
      </div>

      {/* Session Management UI */}
      <div className="valence-card mt-6 p-6">
        <div className="flex items-center justify-between border-b border-[#C8103E]/15 pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F5F1F2]">
              Active Session Management
            </h2>
            <p className="mt-0.5 text-xs text-[#A49AA0]">
              Review devices connected to your demo profile and revoke unrecognized sessions.
            </p>
          </div>
          <span className="font-mono text-xs text-[#A49AA0]">
            {security.sessions.length} session{security.sessions.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="mt-4 divide-y divide-[#C8103E]/15">
          {security.sessions.map((sess) => (
            <div
              key={sess.id}
              className="flex flex-wrap items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C8103E]/25 bg-[#080508] text-[#A49AA0]">
                  <Laptop className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-[#F5F1F2]">{sess.device}</p>
                    {sess.current && (
                      <span className="rounded-full bg-[#16C784]/15 px-2 py-0.5 text-[10px] font-semibold text-[#16C784]">
                        Current
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#A49AA0]">
                    {sess.location} • {sess.lastActive}
                  </p>
                </div>
              </div>

              {!sess.current && (
                <button
                  type="button"
                  onClick={() => handleRevokeSession(sess.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#EA3943]/35 bg-[#EA3943]/10 px-3 py-1.5 text-xs font-semibold text-[#EA3943] transition-colors hover:bg-[#EA3943]/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Revoke</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
