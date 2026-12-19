import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ValenceProvider } from './context/ValenceContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ToastContainer from './components/ToastContainer';
import HomePage from './pages/HomePage';
import MarketsPage from './pages/MarketsPage';
import TradePage from './pages/TradePage';
import WalletPage from './pages/WalletPage';
import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';
import SecurityPage from './pages/SecurityPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ValenceProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div id="top" className="flex min-h-screen flex-col bg-[#080508] text-[#F5F1F2]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/markets" element={<MarketsPage />} />
              <Route path="/trade" element={<TradePage />} />
              <Route path="/wallet" element={<WalletPage />} />
              <Route path="/signin" element={<SignInPage />} />
              <Route path="/signup" element={<SignUpPage />} />
              <Route path="/security" element={<SecurityPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <ToastContainer />
        </div>
      </BrowserRouter>
    </ValenceProvider>
  );
}
