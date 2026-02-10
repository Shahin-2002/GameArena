'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Trophy,
  Search,
  ShieldCheck,
  Wallet,
  CalendarDays,
  Sparkles,
  Swords,
  Target,
  ClipboardList,
  ArrowUpRight,
} from 'lucide-react';
import { Vazirmatn } from 'next/font/google';
import { useAuth } from '../../context/AuthContext';

const vazirmatn = Vazirmatn({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
});

const gameFilters = [
  { key: 'ALL', label: 'همه بازی‌ها' },
  { key: 'Call of Duty', label: 'کالاف دیوتی' },
  { key: 'PUBG Mobile', label: 'پابجی' },
  { key: 'Clash Royale', label: 'کلش رویال' },
  { key: 'Clash of Clans', label: 'کلش آف کلنز' },
  { key: 'Plato', label: 'پلاتو' },
];

const statusFilters = [
  { key: 'ALL', label: 'همه' },
  { key: 'OPEN', label: 'ثبت‌نام باز' },
  { key: 'CLOSED', label: 'تکمیل ظرفیت' },
];

export default function TournamentsPage() {
  const searchParams = useSearchParams();
  const { user, walletBalance, isLoggedIn, setAuthFromData } = useAuth();
  const [tournaments, setTournaments] = useState([]);
  const [tournamentsLoading, setTournamentsLoading] = useState(true);
  const [tournamentsError, setTournamentsError] = useState('');
  const [search, setSearch] = useState('');
  const [gameFilter, setGameFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedId, setSelectedId] = useState(null);
  const [formState, setFormState] = useState({
    teamName: '',
    phoneNumber: '',
    gameId: '',
    acceptedRules: false,
  });
  const [formResult, setFormResult] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const formatCurrency = (value) =>
    new Intl.NumberFormat('fa-IR').format(Number.isFinite(value) ? value : 0);
  const formatNumber = (value) =>
    new Intl.NumberFormat('fa-IR').format(Number.isFinite(value) ? value : 0);

  const buildPrizeLabel = (tournament) => {
    if (!tournament) return 'اعلام نشده';
    const prizes = Array.isArray(tournament.prizes) ? tournament.prizes : [];
    if (prizes.length === 0) {
      return tournament.prize || 'اعلام نشده';
    }
    const typeLabel = tournament.prizeType === 'SCORE' ? 'امتیاز' : 'تومان';
    const formatAmount =
      tournament.prizeType === 'SCORE' ? formatNumber : formatCurrency;
    const parts = prizes
      .sort((a, b) => (a.place || 0) - (b.place || 0))
      .map((item) => `نفر ${item.place}: ${formatAmount(item.amount)} ${typeLabel}`);
    return parts.join(' / ');
  };

  const formatDateTime = (value) => {
    if (!value) return 'نامشخص';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'نامشخص';
    return new Intl.DateTimeFormat('fa-IR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  };

  useEffect(() => {
    let isMounted = true;

    const fetchTournaments = async () => {
      setTournamentsLoading(true);
      setTournamentsError('');
      try {
        const response = await fetch('http://localhost:5000/api/tournaments');
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.message || 'خطا در دریافت تورنمنت‌ها');
        }
        if (!isMounted) return;
        setTournaments(data.tournaments || []);
        if (data.tournaments?.[0]?.id) {
          setSelectedId((prev) => prev ?? data.tournaments[0].id);
        }
      } catch (error) {
        if (isMounted) {
          setTournamentsError(error?.message || 'خطا در دریافت تورنمنت‌ها');
        }
      } finally {
        if (isMounted) {
          setTournamentsLoading(false);
        }
      }
    };

    fetchTournaments();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const gameParam = searchParams.get('game');
    if (gameParam && gameFilters.some((filter) => filter.key === gameParam)) {
      setGameFilter(gameParam);
    }
  }, [searchParams]);

  const filteredTournaments = useMemo(() => {
    return tournaments.filter((item) => {
      const matchesSearch =
        item.title?.includes(search.trim()) ||
        item.game?.toLowerCase().includes(search.trim().toLowerCase());
      const matchesGame = gameFilter === 'ALL' || item.game === gameFilter;
      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
      return matchesSearch && matchesGame && matchesStatus;
    });
  }, [search, gameFilter, statusFilter, tournaments]);

  useEffect(() => {
    if (filteredTournaments.length === 0) {
      setSelectedId(null);
      return;
    }

    if (selectedId && filteredTournaments.some((item) => item.id === selectedId)) {
      return;
    }

    setSelectedId(filteredTournaments[0].id);
  }, [filteredTournaments, selectedId]);

  const selectedTournament = useMemo(
    () => tournaments.find((item) => item.id === selectedId) || tournaments[0],
    [selectedId, tournaments],
  );

  const handleFormChange = (event) => {
    const { name, value, type, checked } = event.target;
    setFormState((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedTournament || submitting) return;
    setFormResult({ type: '', message: '' });

    const isClosed =
      selectedTournament.status === 'CLOSED' ||
      (selectedTournament.filled || 0) >= selectedTournament.slots;
    if (isClosed) {
      setFormResult({
        type: 'error',
        message: 'ثبت‌نام این تورنمنت بسته شده است.',
      });
      return;
    }

    if (!formState.acceptedRules) {
      setFormResult({
        type: 'error',
        message: 'برای ثبت درخواست باید قوانین تورنمنت را بپذیرید.',
      });
      return;
    }

    if (!isLoggedIn) {
      setFormResult({
        type: 'error',
        message: 'ابتدا وارد حساب شوید.',
      });
      return;
    }

    if (
      !formState.teamName.trim() ||
      !formState.phoneNumber.trim() ||
      !formState.gameId.trim()
    ) {
      setFormResult({
        type: 'error',
        message: 'همه اطلاعات لازم را وارد کنید.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(
        `http://localhost:5000/api/tournaments/${selectedTournament.id}/register`,
        {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            teamName: formState.teamName.trim(),
            phoneNumber: formState.phoneNumber.trim(),
            gameId: formState.gameId.trim(),
          }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در ثبت درخواست');
      }

      setAuthFromData({ user, walletBalance: data.walletBalance });
      setTournaments((prev) =>
        prev.map((item) =>
          item.id === selectedTournament.id
            ? { ...item, filled: (item.filled || 0) + 1 }
            : item,
        ),
      );
      setFormResult({
        type: 'success',
        message: 'درخواست شما ثبت شد و منتظر تایید ادمین است.',
      });
      setFormState({
        teamName: '',
        phoneNumber: '',
        gameId: '',
        acceptedRules: false,
      });
    } catch (error) {
      setFormResult({
        type: 'error',
        message: error?.message || 'خطا در ثبت درخواست',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main
      className={`${vazirmatn.className} min-h-screen bg-gray-950 text-white dark-autofill`}
      dir="rtl"
    >
      <section className="relative overflow-hidden border-b border-gray-800">
        <div className="absolute inset-0">
          <div className="absolute -top-20 right-10 h-72 w-72 rounded-full bg-purple-600/25 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl" />
          <div className="absolute top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-fuchsia-500/10 blur-3xl" />
        </div>

        <div className="container mx-auto px-4 py-16 relative">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-2 text-sm text-purple-200">
              <Sparkles className="h-4 w-4" />
              مرکز تورنمنت‌های گیم‌آرنا
            </span>
            <h1 className="text-3xl md:text-5xl font-bold leading-tight">
              تورنمنت دلخواهتو پیدا کن، ثبت‌نام کن و با یک کلیک وارد رقابت شو
            </h1>
            <p className="text-gray-300 leading-relaxed">
              ادمین‌ها تورنمنت‌های متنوع ثبت می‌کنند و شما می‌توانید با جستجو،
              مقایسه و پرداخت از کیف پول، درخواست حضور در تورنمنت را ثبت کنید.
              همه چیز شفاف، سریع و حرفه‌ای.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/panel"
                className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-500"
              >
                مشاهده پنل کاربری
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/rules"
                className="inline-flex items-center gap-2 rounded-xl border border-gray-700 bg-gray-900/50 px-5 py-3 text-sm font-semibold text-gray-200 transition hover:border-purple-500"
              >
                قوانین تورنمنت‌ها
                <ShieldCheck className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-gray-800 bg-gray-900/60 p-4">
                <div className="flex items-center justify-between text-sm text-gray-400">
                  <span>تورنمنت فعال</span>
                  <Trophy className="h-4 w-4 text-purple-300" />
                </div>
                <p className="mt-3 text-2xl font-bold">
                  {tournaments.filter((item) => item.status === 'OPEN').length}
                </p>
              </div>
              <div className="rounded-2xl border border-gray-800 bg-gray-900/60 p-4">
                <div className="flex items-center justify-between text-sm text-gray-400">
                  <span>بازی‌های پوشش داده شده</span>
                  <Swords className="h-4 w-4 text-purple-300" />
                </div>
                <p className="mt-3 text-2xl font-bold">
                  {new Set(tournaments.map((item) => item.game)).size || 0}
                </p>
              </div>
              <div className="rounded-2xl border border-gray-800 bg-gray-900/60 p-4">
                <div className="flex items-center justify-between text-sm text-gray-400">
                  <span>میانگین ورودی</span>
                  <Wallet className="h-4 w-4 text-purple-300" />
                </div>
                <p className="mt-3 text-2xl font-bold">
                  {formatCurrency(
                    tournaments.length
                      ? Math.round(
                          tournaments.reduce(
                            (acc, item) => acc + (item.entryFee || 0),
                            0,
                          ) / tournaments.length,
                        )
                      : 0,
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-12">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold">لیست تورنمنت‌ها</h2>
                  <p className="text-sm text-gray-400">
                    تورنمنت مناسب را پیدا کن و با یک کلیک جزئیات را ببین.
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-gray-800 bg-gray-950/70 px-3 py-2">
                  <Search className="h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="جستجو بر اساس نام یا بازی"
                    className="w-52 bg-transparent text-sm text-gray-200 outline-none placeholder:text-gray-500"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {gameFilters.map((filter) => (
                  <button
                    key={filter.key}
                    type="button"
                    onClick={() => setGameFilter(filter.key)}
                    className={`rounded-full border px-3 py-1 text-xs transition ${
                      gameFilter === filter.key
                        ? 'border-purple-400 bg-purple-500/15 text-purple-100'
                        : 'border-gray-800 bg-gray-950/50 text-gray-400 hover:border-purple-500/60 hover:text-purple-200'
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {statusFilters.map((filter) => (
                  <button
                    key={filter.key}
                    type="button"
                    onClick={() => setStatusFilter(filter.key)}
                    className={`rounded-full border px-3 py-1 text-xs transition ${
                      statusFilter === filter.key
                        ? 'border-emerald-400 bg-emerald-500/15 text-emerald-100'
                        : 'border-gray-800 bg-gray-950/50 text-gray-400 hover:border-emerald-500/60 hover:text-emerald-200'
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {tournamentsError && (
                <div className="rounded-3xl border border-rose-500/40 bg-rose-500/10 p-6 text-sm text-rose-200">
                  {tournamentsError}
                </div>
              )}
              {tournamentsLoading && (
                <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6 text-sm text-gray-400">
                  در حال دریافت تورنمنت‌ها...
                </div>
              )}
              {filteredTournaments.map((item) => {
                const filledPercent = Math.round((item.filled / item.slots) * 100);
                const isSelected = item.id === selectedId;
                const isClosed =
                  item.status === 'CLOSED' || (item.filled || 0) >= item.slots;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full rounded-3xl border text-right transition ${
                      isSelected
                        ? 'border-purple-500/60 bg-purple-500/10'
                        : 'border-gray-800 bg-gray-900/60 hover:border-purple-500/40'
                    }`}
                  >
                    <div className="p-5 space-y-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="text-xs text-gray-400">{item.game}</p>
                          <h3 className="text-lg font-semibold">{item.title}</h3>
                          <div className="mt-2 flex flex-wrap gap-2 text-xs">
                            <span className="rounded-full border border-gray-700 bg-gray-950/60 px-3 py-1 text-gray-300">
                              {item.format || 'فرمت نامشخص'}
                            </span>
                            <span className="rounded-full border border-gray-700 bg-gray-950/60 px-3 py-1 text-gray-300">
                              سطح {item.level || 'عمومی'}
                            </span>
                          </div>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs ${
                            isClosed
                              ? 'bg-gray-700/60 text-gray-200'
                              : 'bg-emerald-500/15 text-emerald-200'
                          }`}
                        >
                          {isClosed ? 'تکمیل شده' : 'ثبت‌نام باز'}
                        </span>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3 text-sm text-gray-300">
                        <div className="flex items-center gap-2">
                          <CalendarDays className="h-4 w-4 text-purple-300" />
                          {formatDateTime(item.startAt)}
                        </div>
                        <div className="flex items-center gap-2">
                          <Wallet className="h-4 w-4 text-purple-300" />
                          {item.entryType === 'FREE' || item.entryFee === 0
                            ? 'ورودی رایگان'
                            : `ورودی ${formatCurrency(item.entryFee)} تومان`}
                        </div>
                        <div className="flex items-center gap-2">
                          <Trophy className="h-4 w-4 text-purple-300" />
                          جایزه {buildPrizeLabel(item)}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-gray-400">
                          <span>
                            ظرفیت: {item.filled}/{item.slots}
                          </span>
                          <span>{filledPercent}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-800">
                          <div
                            className="h-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                            style={{ width: `${filledPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}

              {!tournamentsLoading && filteredTournaments.length === 0 && (
                <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6 text-sm text-gray-400">
                  تورنمنتی با فیلترهای انتخابی پیدا نشد.
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold">جزئیات تورنمنت</h3>
                <ClipboardList className="h-5 w-5 text-purple-300" />
              </div>
              <div className="mt-5 space-y-3">
                <p className="text-sm text-gray-400">نام تورنمنت</p>
                <h4 className="text-lg font-semibold">
                  {selectedTournament?.title || 'انتخاب نشده'}
                </h4>
                <div className="grid gap-3 text-sm text-gray-300">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">بازی</span>
                    <span>{selectedTournament?.game || 'نامشخص'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">فرمت</span>
                    <span>{selectedTournament?.format || 'نامشخص'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">برگزارکننده</span>
                    <span>{selectedTournament?.organizer || 'اعلام نشده'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">زمان شروع</span>
                    <span>{formatDateTime(selectedTournament?.startAt)}</span>
                  </div>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3 text-sm">
                  <div className="rounded-2xl border border-gray-800 bg-gray-950/60 p-3 text-center">
                    <p className="text-xs text-gray-400">ورودی</p>
                    <p className="mt-2 text-lg font-semibold text-purple-200">
                      {selectedTournament?.entryType === 'FREE' ||
                      selectedTournament?.entryFee === 0
                        ? 'رایگان'
                        : `${formatCurrency(selectedTournament?.entryFee)} تومان`}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-gray-800 bg-gray-950/60 p-3 text-center">
                    <p className="text-xs text-gray-400">جایزه</p>
                    <p className="mt-2 text-lg font-semibold text-emerald-200">
                      {buildPrizeLabel(selectedTournament)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-gray-800 bg-gray-950/60 p-3 text-center">
                    <p className="text-xs text-gray-400">سطح</p>
                    <p className="mt-2 text-lg font-semibold">
                      {selectedTournament?.level || 'عمومی'}
                    </p>
                  </div>
                </div>
                <div className="mt-4 rounded-2xl border border-gray-800 bg-gray-950/60 p-4 text-sm text-gray-200">
                  <p className="text-xs text-gray-400">توضیحات</p>
                  <p className="mt-2 leading-relaxed">
                    {selectedTournament?.description ||
                      'توضیحی برای این تورنمنت ثبت نشده است.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold">ثبت درخواست حضور</h3>
                  <p className="text-xs text-gray-400">
                    اطلاعات لازم را وارد کنید تا درخواست برای ادمین ارسال شود.
                  </p>
                </div>
                <Target className="h-5 w-5 text-purple-300" />
              </div>

              {selectedTournament &&
                (selectedTournament.status === 'CLOSED' ||
                  (selectedTournament.filled || 0) >=
                    (selectedTournament.slots || 0)) && (
                  <div className="mt-4 rounded-2xl border border-gray-700 bg-gray-900/60 p-4 text-sm text-gray-200">
                    ظرفیت این تورنمنت تکمیل شده و ثبت‌نام بسته است.
                  </div>
                )}

              {!isLoggedIn && (
                <div className="mt-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
                  برای ثبت درخواست لازم است ابتدا وارد حساب خود شوید.
                </div>
              )}

              <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
                <div>
                  <label className="text-xs text-gray-400">نام تیم</label>
                  <input
                    type="text"
                    name="teamName"
                    value={formState.teamName}
                    onChange={handleFormChange}
                    placeholder="مثال: Team Phoenix"
                    className="mt-2 w-full rounded-xl border border-gray-800 bg-gray-950/60 px-4 py-3 text-sm outline-none transition focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400">شماره تماس</label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formState.phoneNumber}
                    onChange={handleFormChange}
                    placeholder="مثال: 09123456789"
                    className="mt-2 w-full rounded-xl border border-gray-800 bg-gray-950/60 px-4 py-3 text-sm outline-none transition focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400">آیدی داخل بازی</label>
                  <input
                    type="text"
                    name="gameId"
                    value={formState.gameId}
                    onChange={handleFormChange}
                    placeholder="شناسه یا آیدی بازی"
                    className="mt-2 w-full rounded-xl border border-gray-800 bg-gray-950/60 px-4 py-3 text-sm outline-none transition focus:border-purple-500"
                  />
                </div>

                {selectedTournament?.entryType === 'FREE' ||
                selectedTournament?.entryFee === 0 ? (
                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200">
                    این تورنمنت ورودی رایگان دارد و نیازی به پرداخت نیست.
                  </div>
                ) : (
                  <div className="rounded-2xl border border-gray-800 bg-gray-950/60 p-4 text-xs text-gray-300">
                    <div className="flex items-center justify-between">
                      <span>موجودی کیف پول شما</span>
                      <span className="text-purple-200">
                        {formatCurrency(walletBalance)} تومان
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span>هزینه ورودی تورنمنت</span>
                      <span className="text-emerald-200">
                        {formatCurrency(selectedTournament?.entryFee)} تومان
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between border-t border-gray-800 pt-2">
                      <span>مانده پس از پرداخت</span>
                      <span className="text-gray-200">
                        {formatCurrency(
                          (walletBalance || 0) - (selectedTournament?.entryFee || 0),
                        )}{' '}
                        تومان
                      </span>
                    </div>
                  </div>
                )}

                <label className="flex items-center gap-2 text-xs text-gray-300">
                  <input
                    type="checkbox"
                    name="acceptedRules"
                    checked={formState.acceptedRules}
                    onChange={handleFormChange}
                    className="h-4 w-4 rounded border-gray-700 bg-gray-900 text-purple-500"
                  />
                  قوانین و شرایط تورنمنت را می‌پذیرم.
                </label>

                {formResult.message && (
                  <div
                    className={`rounded-xl border px-4 py-3 text-xs ${
                      formResult.type === 'success'
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                        : 'border-red-500/40 bg-red-500/10 text-red-200'
                    }`}
                  >
                    {formResult.message}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={
                    !isLoggedIn ||
                    submitting ||
                    selectedTournament?.status === 'CLOSED' ||
                    (selectedTournament?.filled || 0) >=
                      (selectedTournament?.slots || 0)
                  }
                  className="w-full rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-600/30 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting
                    ? 'در حال ثبت...'
                    : selectedTournament?.status === 'CLOSED' ||
                        (selectedTournament?.filled || 0) >=
                          (selectedTournament?.slots || 0)
                      ? 'ثبت‌نام بسته شد'
                      : 'ثبت درخواست حضور'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
