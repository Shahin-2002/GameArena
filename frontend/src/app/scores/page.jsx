'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Trophy, Crown, Sparkles, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';

const tabs = [
  { key: 'total', label: 'امتیاز کل' },
  { key: 'plato', label: 'پلاتو' },
  { key: 'pubg', label: 'پابجی' },
  { key: 'cod', label: 'کال اف دیوتی' },
  { key: 'clashRoyale', label: 'کلش رویال' },
  { key: 'clashOfClans', label: 'کلش آف کلنز' },
];


const scoreBoards = {
  total: {
    title: 'رنکینگ امتیاز کل',
    subtitle: 'جمع امتیاز همه بازی‌ها',
    unit: 'امتیاز',
    items: [
      { name: 'آریا ملکی', score: 9850 },
      { name: 'پارسا نعمتی', score: 9480 },
      { name: 'نازنین احمدی', score: 9320 },
      { name: 'محمد صادقی', score: 9010 },
      { name: 'مهسا صالحی', score: 8760 },
      { name: 'سجاد عظیمی', score: 8540 },
      { name: 'لیلا مرادی', score: 8320 },
      { name: 'آرمان حسینی', score: 8150 },
      { name: 'نگار حسینی', score: 7990 },
      { name: 'علی رضایی', score: 7730 },
    ],
  },
  plato: {
    title: 'رنکینگ پلاتو',
    subtitle: 'عملکرد در مسابقات پلاتو',
    unit: 'امتیاز',
    items: [
      { name: 'سینا طاهری', score: 3220 },
      { name: 'نرگس یوسفی', score: 3050 },
      { name: 'آریا ملکی', score: 2980 },
      { name: 'مهسا صالحی', score: 2870 },
      { name: 'آرمان حسینی', score: 2710 },
      { name: 'پارسا نعمتی', score: 2650 },
      { name: 'محمد صادقی', score: 2590 },
      { name: 'لیلا مرادی', score: 2520 },
    ],
  },
  pubg: {
    title: 'رنکینگ پابجی',
    subtitle: 'امتیاز رقابت‌های پابجی',
    unit: 'امتیاز',
    items: [
      { name: 'پارسا نعمتی', score: 4120 },
      { name: 'آریا ملکی', score: 4010 },
      { name: 'سجاد عظیمی', score: 3920 },
      { name: 'نگار حسینی', score: 3810 },
      { name: 'علی رضایی', score: 3660 },
      { name: 'محمد صادقی', score: 3520 },
      { name: 'لیلا مرادی', score: 3380 },
      { name: 'مهسا صالحی', score: 3290 },
    ],
  },
  cod: {
    title: 'رنکینگ کال اف دیوتی',
    subtitle: 'جدول امتیاز COD',
    unit: 'امتیاز',
    items: [
      { name: 'نازنین احمدی', score: 3780 },
      { name: 'آریا ملکی', score: 3650 },
      { name: 'پارسا نعمتی', score: 3530 },
      { name: 'سجاد عظیمی', score: 3410 },
      { name: 'علی رضایی', score: 3320 },
      { name: 'محمد صادقی', score: 3270 },
      { name: 'نگار حسینی', score: 3180 },
      { name: 'لیلا مرادی', score: 3090 },
    ],
  },
  clashRoyale: {
    title: 'رنکینگ کلش رویال',
    subtitle: 'امتیاز رقابت‌های کلش رویال',
    unit: 'امتیاز',
    items: [
      { name: 'مهسا صالحی', score: 2840 },
      { name: 'آریا ملکی', score: 2760 },
      { name: 'پارسا نعمتی', score: 2680 },
      { name: 'نازنین احمدی', score: 2590 },
      { name: 'علی رضایی', score: 2480 },
      { name: 'سجاد عظیمی', score: 2410 },
    ],
  },
  clashOfClans: {
    title: 'رنکینگ کلش آف کلنز',
    subtitle: 'امتیاز رقابت‌های کلش آف کلنز',
    unit: 'امتیاز',
    items: [
      { name: 'آرمان حسینی', score: 2950 },
      { name: 'لیلا مرادی', score: 2860 },
      { name: 'نازنین احمدی', score: 2780 },
      { name: 'محمد صادقی', score: 2710 },
      { name: 'سجاد عظیمی', score: 2650 },
      { name: 'پارسا نعمتی', score: 2590 },
    ],
  },
};

export default function ScoresPage() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const tab = searchParams.get('tab') || 'total';
  const board = scoreBoards[tab] || scoreBoards.total;
  const [leaderboard, setLeaderboard] = useState({
    items: [],
    totalParticipants: 0,
    userRank: null,
    userScore: null,
    viewerId: null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchLeaderboard = async () => {
      setIsLoading(true);
      setLoadError('');
      try {
        const response = await fetch(
          `http://localhost:5000/api/scores/leaderboard?tab=${tab}&limit=10`,
          {
            credentials: 'include',
          },
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.message || 'خطا در دریافت لیدربورد');
        }
        if (isMounted) {
          setLeaderboard({
            items: data.items || [],
            totalParticipants: data.totalParticipants || 0,
            userRank: data.userRank ?? null,
            userScore: data.userScore ?? null,
            viewerId: data.viewerId ?? null,
          });
        }
      } catch (error) {
        if (isMounted) {
          setLoadError(error?.message || 'خطا در دریافت لیدربورد');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchLeaderboard();

    return () => {
      isMounted = false;
    };
  }, [tab]);

  const items = useMemo(() => {
    return (leaderboard.items || []).map((item) => ({
      ...item,
      isYou: leaderboard.viewerId && item.id === leaderboard.viewerId,
    }));
  }, [leaderboard]);

  const maxScore = Math.max(1, ...items.map((item) => item.score));
  const topItems = useMemo(() => items.slice(0, 10), [items]);
  const totalParticipants = leaderboard.totalParticipants || 0;
  const userScore = leaderboard.userScore;
  const userRank = leaderboard.userRank;
  const displayName = user?.displayName || user?.username || 'شما';
  const avatarFallback = displayName?.trim()?.[0] || '؟';
  const getRank = (score) =>
    topItems.filter((item) => item.score > score).length + 1;

  return (
    <div className="min-h-screen bg-[#0b0f17] text-white" dir="rtl">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(124,58,237,0.25),transparent_55%),radial-gradient(circle_at_20%_80%,_rgba(16,185,129,0.18),transparent_55%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(9,12,20,0.6),rgba(9,12,20,0.95))]" />
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-purple-500/20 blur-3xl" />
        <div className="absolute -right-16 top-32 h-64 w-64 rounded-full bg-emerald-400/15 blur-3xl" />
        <div className="relative container mx-auto px-4 py-16">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300 backdrop-blur hover:border-purple-400/60 hover:text-purple-200 transition"
          >
            <ChevronLeft className="h-4 w-4" />
            بازگشت به خانه
          </Link>
          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/40 bg-purple-500/10 px-3 py-1 text-xs text-purple-100 shadow-[0_0_18px_rgba(139,92,246,0.25)]">
                <Sparkles className="h-3 w-3" />
                رقابت هفتگی گیم آرنا
              </div>
              <h1 className="mt-4 text-3xl font-black tracking-tight lg:text-5xl">
                {board.title}
              </h1>
              <p className="mt-2 text-slate-300/80">{board.subtitle}</p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-amber-400/30 bg-gradient-to-r from-amber-500/15 to-purple-500/10 px-4 py-3 text-amber-100 shadow-[0_0_25px_rgba(251,191,36,0.2)]">
              <Crown className="h-5 w-5" />
              <div>
                <p className="text-xs text-amber-200/80">نفر اول</p>
                <p className="font-semibold">{items[0]?.name}</p>
              </div>
              <span className="text-sm text-amber-100">
                {items[0]?.score.toLocaleString('fa-IR')} {board.unit}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {tabs.map((item) => {
              const isActive = item.key === tab;
              return (
                <Link
                  key={item.key}
                  href={`/scores?tab=${item.key}`}
                  className={`rounded-full border px-4 py-2 text-sm transition ${
                    isActive
                      ? 'border-purple-400/70 bg-purple-500/25 text-purple-50 shadow-[0_0_18px_rgba(139,92,246,0.35)]'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:border-purple-400/60 hover:text-purple-200'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-12">
        <div className="grid gap-8 lg:grid-cols-[1.25fr_0.95fr]">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">نمودار رقابت</h2>
              <div className="text-xs text-slate-400">
                <span>
                  کل شرکت‌کننده‌ها: {totalParticipants.toLocaleString('fa-IR')}
                </span>
              </div>
            </div>
            {loadError && (
              <div className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                {loadError}
              </div>
            )}
            {isLoading && (
              <div className="mt-4 space-y-4">
                <div className="h-3 w-40 rounded-full bg-white/10 animate-pulse" />
                <div className="space-y-3 rounded-2xl border border-white/10 bg-[#0a0f1b] px-4 py-5">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <div key={`chart-skel-${index}`} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="h-3 w-32 rounded-full bg-white/10 animate-pulse" />
                        <div className="h-3 w-16 rounded-full bg-white/10 animate-pulse" />
                      </div>
                      <div className="h-3 w-full rounded-full bg-white/5">
                        <div
                          className="h-3 rounded-full bg-white/10 animate-pulse"
                          style={{ width: `${70 - index * 6}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="relative mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#0a0f1b] px-3 py-4 sm:px-4 sm:py-6">
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(transparent_0%,rgba(124,58,237,0.07)_45%,transparent_100%)]" />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(56,189,248,0.16),transparent_45%)]" />
              <div className="relative space-y-3">
                {!isLoading &&
                  topItems.map((item, index) => {
                  const rawWidth = (item.score / maxScore) * 100;
                  const width = item.score <= 0 ? 0 : Math.max(6, rawWidth);
                  const rank = getRank(item.score);
                  return (
                    <div key={item.name} className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] sm:text-xs text-slate-300">
                        <div className="flex items-center gap-3">
                          <span className="w-6 text-center text-slate-400">
                            {rank}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="h-7 w-7 overflow-hidden rounded-full border border-white/10 bg-white/5 text-[11px] flex items-center justify-center text-slate-200">
                              {item.avatarUrl ? (
                                <img
                                  src={item.avatarUrl}
                                  alt={item.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                item.name?.trim()?.[0] || '؟'
                              )}
                            </span>
                            <span className="font-semibold">{item.name}</span>
                          </div>
                        </div>
                        <span className="text-slate-400">
                          {item.score.toLocaleString('fa-IR')}
                        </span>
                      </div>
                      <div className="h-3 w-full rounded-full bg-white/5">
                        <div
                          style={{
                            width: `${width}%`,
                            animationDelay: `${index * 0.06}s`,
                          }}
                          className={`h-3 rounded-full origin-right score-fill ${
                            item.isYou
                              ? 'bg-gradient-to-l from-emerald-400 to-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.45)]'
                              : index === 0
                                ? 'bg-gradient-to-l from-amber-400 to-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.45)]'
                                : 'bg-gradient-to-l from-purple-500 to-indigo-300'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">لیست رتبه‌ها</h2>
              <Trophy className="h-5 w-5 text-amber-300" />
            </div>
            <div className="mt-6 space-y-3">
              {isLoading &&
                Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={`list-skel-${index}`}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#0a0f1b] px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-3 w-6 rounded-full bg-white/10 animate-pulse" />
                      <div className="h-8 w-8 rounded-full bg-white/10 animate-pulse" />
                      <div className="space-y-2">
                        <div className="h-3 w-24 rounded-full bg-white/10 animate-pulse" />
                        <div className="h-2 w-16 rounded-full bg-white/10 animate-pulse" />
                      </div>
                    </div>
                    <div className="h-3 w-16 rounded-full bg-white/10 animate-pulse" />
                  </div>
                ))}
              {!isLoading &&
                topItems.map((item, index) => {
                  const rank = getRank(item.score);
                  return (
                <div
                  key={`${item.name}-${index}`}
                  className={`flex items-center justify-between rounded-2xl border px-4 py-3 transition ${
                    item.isYou
                      ? 'border-emerald-400/60 bg-emerald-500/10 text-emerald-50 shadow-[0_0_18px_rgba(16,185,129,0.35)]'
                      : 'border-white/10 bg-[#0a0f1b] text-slate-200 hover:border-purple-400/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 sm:w-8 text-center text-xs sm:text-sm text-slate-400">
                      {rank}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="h-8 w-8 overflow-hidden rounded-full border border-white/10 bg-white/5 text-xs flex items-center justify-center text-slate-200">
                          {item.avatarUrl ? (
                            <img
                              src={item.avatarUrl}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            item.name?.trim()?.[0] || '؟'
                          )}
                        </span>
                        <p className="text-sm font-semibold">{item.name}</p>
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-500">
                        {item.isYou ? 'این شما هستید' : 'رقیب'}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs sm:text-sm font-semibold">
                    {item.score.toLocaleString('fa-IR')} {board.unit}
                  </span>
                </div>
                  );
                })}
              {!isLoading && user && userRank && (
                <>
                  <div className="mt-4 h-px w-full bg-white/10" />
                  <div className="flex items-center justify-between rounded-2xl border border-emerald-400/30 bg-emerald-500/5 px-4 py-3 text-emerald-50">
                    <div className="flex items-center gap-3">
                      <span className="w-8 text-center text-sm text-emerald-200">
                        {userRank || getRank(userScore ?? 0)}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="h-8 w-8 overflow-hidden rounded-full border border-emerald-400/30 bg-emerald-500/10 text-xs flex items-center justify-center text-emerald-100">
                            {user?.avatarUrl ? (
                              <img
                                src={user.avatarUrl}
                                alt={displayName}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              avatarFallback
                            )}
                          </span>
                          <p className="text-sm font-semibold">{displayName}</p>
                        </div>
                        <p className="text-[11px] text-emerald-200/70">
                          رتبه شما در {board.title}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs sm:text-sm font-semibold">
                      {Number(userScore ?? 0).toLocaleString('fa-IR')} {board.unit}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <style jsx>{`
        @keyframes floaty {
          0% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-6px);
          }
          100% {
            transform: translateY(0px);
          }
        }
        @keyframes scoreFill {
          from {
            transform: scaleX(0);
          }
          to {
            transform: scaleX(1);
          }
        }
        .score-fill {
          animation: scoreFill 0.9s ease-out both;
        }
      `}</style>
    </div>
  );
}
