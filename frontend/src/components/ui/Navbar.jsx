'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Zap,
  Menu,
  X,
  ShoppingCart,
  Trophy,
  FileText,
  HelpCircle,
  MessageCircle,
  User,
  Wallet,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileUserMenuOpen, setIsMobileUserMenuOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isScoresDropdownOpen, setIsScoresDropdownOpen] = useState(false);
  const closeTimerRef = useRef(null);
  const scoresCloseTimerRef = useRef(null);
  const router = useRouter();
  const { user, walletBalance, isLoggedIn, clearAuth } = useAuth();
  const displayName = user?.displayName || user?.username || user?.name || 'کاربر';
  const totalScore =
    user?.scores?.total ?? user?.totalScore ?? user?.score ?? 0;
  const isAdmin =
    ['ADMIN', 'SUPER_ADMIN'].includes(user?.role?.toUpperCase?.() || '');
  const [isScoresMenuOpen, setIsScoresMenuOpen] = useState(false);

  const formatCurrency = (value) =>
    new Intl.NumberFormat('fa-IR').format(
      Number.isFinite(value) ? value : 0,
    );
  const formatNumber = (value) =>
    new Intl.NumberFormat('fa-IR').format(
      Number.isFinite(value) ? value : 0,
    );

  const openUserMenu = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setIsUserMenuOpen(true);
  };

  const scheduleCloseUserMenu = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = setTimeout(() => {
      setIsUserMenuOpen(false);
    }, 250);
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
      if (scoresCloseTimerRef.current) {
        clearTimeout(scoresCloseTimerRef.current);
      }
    };
  }, []);

  const openScoresMenu = () => {
    if (scoresCloseTimerRef.current) {
      clearTimeout(scoresCloseTimerRef.current);
      scoresCloseTimerRef.current = null;
    }
    setIsScoresDropdownOpen(true);
  };

  const scheduleCloseScoresMenu = () => {
    if (scoresCloseTimerRef.current) {
      clearTimeout(scoresCloseTimerRef.current);
    }
    scoresCloseTimerRef.current = setTimeout(() => {
      setIsScoresDropdownOpen(false);
    }, 300);
  };

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    // Cleanup: وقتی کامپوننت unmount میشه
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);

  const menuItems = [
    { label: 'خانه', href: '/', icon: <Zap className="w-5 h-5" /> },
    {
      label: 'مارکت‌پلیس',
      href: '/marketplace',
      icon: <ShoppingCart className="w-5 h-5" />,
    },
    {
      label: 'تورنمنت‌ها',
      href: '/tournaments',
      icon: <Trophy className="w-5 h-5" />,
    },
    {
      label: 'قوانین و مقررات',
      href: '/rules',
      icon: <FileText className="w-5 h-5" />,
    },
    { label: 'راهنما', href: '#guide', icon: <HelpCircle className="w-5 h-5" /> },
    {
      label: 'پشتیبانی',
      href: '/support',
      icon: <MessageCircle className="w-5 h-5" />,
    },
    { label: 'درباره ما', href: '/about', icon: <User className="w-5 h-5" /> },
  ];
  const scoreMenuItems = [
    { label: 'امتیاز کل', href: '/scores?tab=total' },
    { label: 'پلاتو', href: '/scores?tab=plato' },
    { label: 'پابجی', href: '/scores?tab=pubg' },
    { label: 'کال اف دیوتی', href: '/scores?tab=cod' },
    { label: 'کلش رویال', href: '/scores?tab=clashRoyale' },
    { label: 'کلش آف کلنز', href: '/scores?tab=clashOfClans' },
  ];

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      await fetch('http://localhost:5000/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });
    } catch (error) {
      console.error('Error logging out:', error);
    } finally {
      clearAuth();
      setIsLoggingOut(false);
      setIsUserMenuOpen(false);
      setIsMobileUserMenuOpen(false);
      setIsLogoutModalOpen(false);
      router.push('/');
    }
  };

  const openLogoutModal = () => {
    setIsLogoutModalOpen(true);
  };

  const closeLogoutModal = () => {
    if (isLoggingOut) return;
    setIsLogoutModalOpen(false);
  };

  const toggleMobileUserMenu = () => {
    setIsMobileUserMenuOpen((prev) => !prev);
  };
  const toggleMobileScoresMenu = () => {
    setIsScoresMenuOpen((prev) => !prev);
  };

  return (
    <>
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
                  <Zap className="w-6 h-6" />
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">
                  گیم آرنا
                </span>
              </div>
            </Link>

            {/* Desktop Menu */}
            <nav className="hidden md:flex gap-6">
              <Link href="/" className="hover:text-purple-400 transition">
                خانه
              </Link>
              <Link href="/marketplace" className="hover:text-purple-400 transition">
                مارکت‌پلیس
              </Link>
              <Link href="/tournaments" className="hover:text-purple-400 transition">
                تورنمنت‌ها
              </Link>
              <div
                className="relative"
                onMouseEnter={openScoresMenu}
                onMouseLeave={scheduleCloseScoresMenu}
              >
                <button
                  type="button"
                  className="flex items-center gap-1 hover:text-purple-400 transition"
                >
                  امتیازها
                  <ChevronDown className="w-4 h-4" />
                </button>
                <div
                  className={`absolute right-0 mt-2 w-44 transition ${
                    isScoresDropdownOpen
                      ? 'opacity-100 translate-y-0 pointer-events-auto'
                      : 'opacity-0 translate-y-1 pointer-events-none'
                  }`}
                  onMouseEnter={openScoresMenu}
                  onMouseLeave={scheduleCloseScoresMenu}
                >
                  <div className="rounded-lg border border-gray-800 bg-gray-900 shadow-xl overflow-hidden">
                    {scoreMenuItems.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        className="block px-4 py-2 text-sm hover:bg-gray-800 transition"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
              <Link href="/rules" className="hover:text-purple-400 transition">
                قوانین
              </Link>
              <Link href="/support" className="hover:text-purple-400 transition">
                پشتیبانی
              </Link>
              <Link href="/about" className="hover:text-purple-400 transition">
                درباره ما
              </Link>
            </nav>

            {/* Desktop Auth Buttons */}
            {isLoggedIn ? (
              <div className="hidden md:flex items-center gap-3">
                <div
                  className="relative"
                  onMouseEnter={openUserMenu}
                  onMouseLeave={scheduleCloseUserMenu}
                >
                  <button className="px-4 py-2 cursor-pointer text-sm border border-gray-700 rounded-lg hover:border-purple-500 transition flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span className="flex items-center gap-2">
                      <span>{displayName}</span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-purple-400/30 bg-purple-500/10 px-2 py-0.5 text-xs text-purple-200">
                        <Trophy className="h-3 w-3 text-purple-300" />
                        {formatNumber(totalScore)}
                      </span>
                    </span>
                  </button>
                  <div
                    className={`absolute right-0 mt-2 w-48 transition ${
                      isUserMenuOpen
                        ? 'opacity-100 translate-y-0 pointer-events-auto'
                        : 'opacity-0 translate-y-1 pointer-events-none'
                    }`}
                    onMouseEnter={openUserMenu}
                    onMouseLeave={scheduleCloseUserMenu}
                  >
                    <div className="bg-gray-900 border border-gray-800 rounded-lg shadow-xl overflow-hidden">
                      <Link
                        href="/panel"
                        className="block px-4 py-3 text-sm hover:bg-gray-800 transition cursor-pointer"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        ورود به پنل کاربر
                      </Link>
                      {isAdmin && (
                        <Link
                          href="/admin"
                          className="block px-4 py-3 text-sm hover:bg-gray-800 transition cursor-pointer"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          ورود به پنل مدیریت
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={openLogoutModal}
                        disabled={isLoggingOut}
                        className="w-full text-right cursor-pointer px-4 py-3 text-sm hover:bg-gray-800 transition disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        خروج از حساب کاربری
                      </button>
                    </div>
                  </div>
                </div>
                <div className="px-4 py-2 text-sm bg-gray-800/60 border border-gray-700 rounded-lg flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-purple-300" />
                  <span>کیف پول: {formatCurrency(walletBalance)} تومان</span>
                </div>
              </div>
            ) : (
              <div className="hidden md:flex gap-3">
                <Link href="/login">
                  <button className="px-4 py-2 text-sm border border-gray-700 rounded-lg hover:border-purple-500 transition cursor-pointer">
                    ورود
                  </button>
                </Link>
                <Link href="/register">
                  <button className="px-4 py-2 text-sm bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg hover:from-purple-700 hover:to-pink-700 transition cursor-pointer">
                    ثبت‌نام
                  </button>
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 hover:bg-gray-800 rounded-lg transition"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            isMenuOpen ? 'max-h-[80vh] opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="container mx-auto px-4 pb-4 border-t border-gray-800 max-h-[70vh] overflow-y-auto">
            <nav className="space-y-1 pt-4">
              {menuItems.map((item, index) => (
                <a
                  key={index}
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-800 transition group"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <span className="text-gray-400 group-hover:text-purple-400 transition">
                    {item.icon}
                  </span>
                  <span className="group-hover:text-purple-400 transition">
                    {item.label}
                  </span>
                </a>
              ))}
              <button
                type="button"
                onClick={toggleMobileScoresMenu}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg hover:bg-gray-800 transition"
              >
                <span className="flex items-center gap-3">
                  <Trophy className="w-5 h-5 text-gray-400" />
                  <span>امتیازها</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition ${
                    isScoresMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 ${
                  isScoresMenuOpen ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'
                }`}
              >
                <div className="mt-1 space-y-1 pr-2">
                  {scoreMenuItems.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setIsMenuOpen(false)}
                      className="block rounded-lg px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 transition"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            </nav>

            {/* Mobile Auth Buttons */}
            {isLoggedIn ? (
              <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-gray-800">
                <button
                  className="w-full px-4 py-3 text-sm border border-gray-700 rounded-lg hover:border-purple-500 transition flex items-center justify-between gap-2"
                  onClick={toggleMobileUserMenu}
                >
                  <span className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span className="flex items-center gap-2">
                      <span>{displayName}</span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-purple-400/30 bg-purple-500/10 px-2 py-0.5 text-xs text-purple-200">
                        <Trophy className="h-3 w-3 text-purple-300" />
                        {formatNumber(totalScore)}
                      </span>
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition ${
                      isMobileUserMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ${
                    isMobileUserMenuOpen ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="mt-2 bg-gray-900/60 border border-gray-800 rounded-lg p-2 flex flex-col gap-2 max-h-40 overflow-y-auto">
                    <Link href="/panel" onClick={() => setIsMenuOpen(false)}>
                      <button className="w-full px-4 py-3 text-sm border border-gray-700 rounded-lg hover:border-purple-500 transition">
                        ورود به پنل کاربر
                      </button>
                    </Link>
                    {isAdmin && (
                      <Link href="/admin" onClick={() => setIsMenuOpen(false)}>
                        <button className="w-full px-4 py-3 text-sm border border-gray-700 rounded-lg hover:border-purple-500 transition">
                          ورود به پنل مدیریت
                        </button>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        openLogoutModal();
                      }}
                      disabled={isLoggingOut}
                      className="w-full px-4 py-3 text-sm border border-gray-700 rounded-lg hover:border-purple-500 transition disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      خروج از حساب کاربری
                    </button>
                  </div>
                </div>
                <div className="w-full px-4 py-3 text-sm bg-gray-800/60 border border-gray-700 rounded-lg flex items-center justify-center gap-2">
                  <Wallet className="w-4 h-4 text-purple-300" />
                  <span>کیف پول: {formatCurrency(walletBalance)} تومان</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-gray-800">
                <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                  <button className="w-full px-4 py-3 text-sm border border-gray-700 rounded-lg hover:border-purple-500 transition">
                    ورود به حساب کاربری
                  </button>
                </Link>
                <Link href="/register" onClick={() => setIsMenuOpen(false)}>
                  <button className="w-full px-4 py-3 text-sm bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg hover:from-purple-700 hover:to-pink-700 transition font-semibold">
                    ثبت‌نام رایگان
                  </button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-[60] flex items-center justify-center px-4 transition-all duration-300 ${
          isLogoutModalOpen ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
        aria-hidden={!isLogoutModalOpen}
      >
        <div
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
            isLogoutModalOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={closeLogoutModal}
        />
        <div
          className={`relative w-full max-w-md rounded-2xl border border-gray-800 bg-gradient-to-b from-gray-900 to-gray-950 p-6 shadow-2xl transition-all duration-300 ${
            isLogoutModalOpen
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-2 scale-95'
          }`}
        >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  خروج از حساب کاربری
                </h3>
                <p className="mt-2 text-sm text-gray-400 leading-relaxed">
                  مطمئنی می‌خوای از حساب کاربری خارج بشی؟
                </p>
              </div>
              <button
                type="button"
                onClick={closeLogoutModal}
                className="cursor-pointer rounded-lg p-2 text-gray-400 hover:text-white hover:bg-gray-800 transition"
                aria-label="بستن"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={closeLogoutModal}
                disabled={isLoggingOut}
                className="cursor-pointer flex-1 rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-200 hover:border-gray-500 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                منصرف شدم
              </button>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="cursor-pointer flex-1 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2 text-sm font-semibold text-white hover:from-purple-500 hover:to-pink-500 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoggingOut ? 'در حال خروج...' : 'بله، خارج شو'}
              </button>
            </div>
          </div>
        </div>
      
    </>
  );
}

export default Navbar;
