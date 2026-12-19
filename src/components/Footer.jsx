import { Link } from 'react-router-dom';
import { Github, Globe, Linkedin, ShieldAlert, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-[#C8103E]/25 bg-[#080508] pt-14 pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E52B50]/45 bg-gradient-to-br from-[#C8103E] to-[#570019]">
                <span className="font-display text-sm font-bold text-[#F5F1F2]">V</span>
              </div>
              <span className="font-display text-base font-bold tracking-[0.16em] text-[#F5F1F2]">
                VALENCE
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#A49AA0]">
              A clarity-first cryptocurrency exchange interface built around beginner guidance,
              transparent order reviews, and real-time market visibility.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {[
                { label: 'Website', icon: Globe },
                { label: 'X / Twitter', icon: Twitter },
                { label: 'GitHub', icon: Github },
                { label: 'LinkedIn', icon: Linkedin },
              ].map(({ label, icon: Icon }) => (
                <a
                  key={label}
                  href="#top"
                  onClick={(e) => {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  aria-label={`${label} (demo link)`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#C8103E]/25 bg-[#10070B] text-[#A49AA0] transition-colors hover:border-[#E52B50]/60 hover:text-[#F5F1F2]"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-[#F5F1F2]">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A49AA0]">
              <li>
                <Link to="/" className="transition-colors hover:text-[#E52B50]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/markets" className="transition-colors hover:text-[#E52B50]">
                  Live Markets
                </Link>
              </li>
              <li>
                <Link to="/trade" className="transition-colors hover:text-[#E52B50]">
                  Simulated Trade
                </Link>
              </li>
              <li>
                <Link to="/wallet" className="transition-colors hover:text-[#E52B50]">
                  Portfolio Wallet
                </Link>
              </li>
            </ul>
          </div>

          {/* Product & Account */}
          <div>
            <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-[#F5F1F2]">
              Account & Security
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A49AA0]">
              <li>
                <Link to="/signin" className="transition-colors hover:text-[#E52B50]">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/signup" className="transition-colors hover:text-[#E52B50]">
                  Create Demo Account
                </Link>
              </li>
              <li>
                <Link to="/security" className="transition-colors hover:text-[#E52B50]">
                  Security & 2FA Settings
                </Link>
              </li>
              <li>
                <a
                  href="https://docs.coingecko.com/reference/introduction"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-[#E52B50]"
                >
                  CoinGecko API Docs
                </a>
              </li>
            </ul>
          </div>

          {/* HCI Disclaimer Box */}
          <div className="rounded-2xl border border-[#C8103E]/30 bg-[#12070C]/90 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E52B50]">
              <ShieldAlert className="h-4 w-4" />
              <span>Educational / HCI Prototype</span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#A49AA0]">
              VALENCE is an academic Human-Computer Interaction (HCI) frontend prototype. Live
              market prices are sourced from CoinGecko, while trading orders, wallet balances, and
              authentication/2FA controls are simulated locally for usability demonstration. No real
              funds, blockchain wallets, or financial transactions occur.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#C8103E]/15 pt-6 text-xs text-[#A49AA0] sm:flex-row">
          <p>© {new Date().getFullYear()} VALENCE Crypto Exchange Prototype — University HCI Project.</p>
          <p>Market data powered by CoinGecko API • Designed with clarity & error prevention</p>
        </div>
      </div>
    </footer>
  );
}
