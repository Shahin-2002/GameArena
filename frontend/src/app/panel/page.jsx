'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  User,
  Wallet,
  ShieldCheck,
  Ticket,
  Trophy,
  ShoppingCart,
  Settings,
  ArrowUpRight,
  Clock,
  BadgeCheck,
  Bell,
  Sparkles,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Send,
  ClipboardList,
} from 'lucide-react';
import { Vazirmatn } from 'next/font/google';
import { useAuth } from '../../context/AuthContext';

const vazirmatn = Vazirmatn({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
});

const quickActions = [
  {
    title: 'شارژ کیف پول',
    desc: 'افزایش موجودی برای خرید و مسابقه',
    icon: <Wallet className="h-5 w-5" />,
    href: '/support',
  },
  {
    title: 'فروشگاه سریع',
    desc: 'خرید آسان آیتم‌ها و خدمات',
    icon: <ShoppingCart className="h-5 w-5" />,
    href: '/marketplace',
  },
  {
    title: 'تورنمنت‌های جدید',
    desc: 'برنامه و جوایز مسابقات',
    icon: <Trophy className="h-5 w-5" />,
    href: '/#tournaments',
  },
  {
    title: 'تیکت پشتیبانی',
    desc: 'پیگیری سریع سوالات و مشکلات',
    icon: <Ticket className="h-5 w-5" />,
    href: '/support',
  },
];

const scoreOptions = [
  { key: 'plato', label: 'پلاتو' },
  { key: 'pubg', label: 'پابجی' },
  { key: 'cod', label: 'کال اف دیوتی' },
  { key: 'clashRoyale', label: 'کلش رویال' },
  { key: 'clashOfClans', label: 'کلش آف کلنز' },
];

export default function UserPanelPage() {
  const { user, walletBalance, isLoggedIn, setAuthFromData } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [tickets, setTickets] = useState([]);
  const [ticketsLoading, setTicketsLoading] = useState(true);
  const [ticketsError, setTicketsError] = useState('');
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [ticketDetails, setTicketDetails] = useState({});
  const [ticketDetailsLoading, setTicketDetailsLoading] = useState(false);
  const [ticketDetailsError, setTicketDetailsError] = useState('');
  const [replyMessage, setReplyMessage] = useState('');
  const [replyStatus, setReplyStatus] = useState({ type: '', message: '' });
  const [replyingTicketId, setReplyingTicketId] = useState(null);
  const [ticketFilter, setTicketFilter] = useState('ALL');
  const [ticketReadAt, setTicketReadAt] = useState({});
  const [registrations, setRegistrations] = useState([]);
  const [registrationsLoading, setRegistrationsLoading] = useState(true);
  const [registrationsError, setRegistrationsError] = useState('');
  const [redeemCode, setRedeemCode] = useState('');
  const [redeemStatus, setRedeemStatus] = useState({ type: '', message: '' });
  const [redeemLoading, setRedeemLoading] = useState(false);

  const gameOptions = useMemo(
    () => [
      'کال اف دیوتی',
      'پابجی',
      'کلش رویال',
      'کلش آف کلنز',
      'پلاتو',
    ],
    [],
  );

  const buildGameMap = (accounts = []) => {
    const map = {};
    gameOptions.forEach((game) => {
      map[game] = '';
    });

    accounts.forEach((account) => {
      if (account?.game && map.hasOwnProperty(account.game)) {
        map[account.game] = account?.accountName || '';
      }
    });

    return map;
  };

  const [formData, setFormData] = useState({
    username: '',
    displayName: '',
    phoneNumber: '',
    gameAccounts: buildGameMap(),
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);

  const displayName =
    user?.displayName || user?.username || user?.name || 'کاربر';

  useEffect(() => {
    if (!user) return;

    setFormData({
      username: user?.username || '',
      displayName: user?.displayName || user?.name || '',
      phoneNumber: user?.phoneNumber || '',
      gameAccounts: buildGameMap(user?.gameAccounts || []),
    });
    setAvatarFile(null);
    setRemoveAvatar(false);
  }, [user, gameOptions]);

  const fetchTickets = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setTicketsLoading(true);
    }
    setTicketsError('');
    try {
      const response = await fetch('http://localhost:5000/api/tickets/my', {
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در دریافت تیکت‌ها');
      }
      setTickets(data.tickets || []);
    } catch (error) {
      setTicketsError(error?.message || 'خطا در دریافت تیکت‌ها');
    } finally {
      if (!silent) {
        setTicketsLoading(false);
      }
    }
  }, []);

  const fetchRegistrations = useCallback(async () => {
    setRegistrationsLoading(true);
    setRegistrationsError('');
    try {
      const response = await fetch(
        'http://localhost:5000/api/tournaments/my-registrations',
        {
          credentials: 'include',
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در دریافت درخواست‌ها');
      }
      setRegistrations(data.registrations || []);
    } catch (error) {
      setRegistrationsError(error?.message || 'خطا در دریافت درخواست‌ها');
    } finally {
      setRegistrationsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoggedIn) {
      setTickets([]);
      setTicketsLoading(false);
      return;
    }

    fetchTickets();
  }, [isLoggedIn, fetchTickets]);

  useEffect(() => {
    if (!isLoggedIn) {
      setRegistrations([]);
      setRegistrationsLoading(false);
      return;
    }

    fetchRegistrations();
  }, [isLoggedIn, fetchRegistrations]);

  const formatCurrency = (value) =>
    new Intl.NumberFormat('fa-IR').format(Number.isFinite(value) ? value : 0);

  const formatNumber = (value) =>
    new Intl.NumberFormat('fa-IR').format(Number.isFinite(value) ? value : 0);

  const formatRelativeTime = (timestamp) => {
    if (!timestamp) return 'نامشخص';
    const createdAt = new Date(timestamp);
    if (Number.isNaN(createdAt.getTime())) return 'نامشخص';

    const diffMs = Date.now() - createdAt.getTime();
    const diffMinutes = Math.round(diffMs / (1000 * 60));
    const diffHours = Math.round(diffMs / (1000 * 60 * 60));
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

    const formatter = new Intl.RelativeTimeFormat('fa-IR', {
      numeric: 'auto',
    });

    if (Math.abs(diffMinutes) < 60) {
      return formatter.format(-diffMinutes, 'minute');
    }
    if (Math.abs(diffHours) < 24) {
      return formatter.format(-diffHours, 'hour');
    }
    if (Math.abs(diffDays) < 7) {
      return formatter.format(-diffDays, 'day');
    }

    return new Intl.DateTimeFormat('fa-IR').format(createdAt);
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

  const scoreLabelMap = useMemo(
    () =>
      scoreOptions.reduce((acc, option) => {
        acc[option.key] = option.label;
        return acc;
      }, {}),
    [],
  );

  const recentActivities = useMemo(() => {
    const scoreHistory = Array.isArray(user?.scoreHistory) ? user.scoreHistory : [];
    const walletHistory = Array.isArray(user?.walletHistory)
      ? user.walletHistory
      : [];

    const scoreItems = scoreHistory.map((entry) => {
      const amount = Number(entry?.amount || 0);
      if (!Number.isFinite(amount) || amount === 0) return null;
      const isPositive = amount >= 0;
      const absoluteAmount = Math.abs(amount);
      const label = scoreLabelMap[entry?.game] || 'بازی';

      return {
        createdAt: entry?.createdAt,
        title: isPositive
          ? `کاربر ${formatNumber(
              absoluteAmount,
            )} امتیاز برای ${label} رو گرفته`
          : `${formatNumber(absoluteAmount)} امتیاز برای ${label} کم شد`,
        time: formatRelativeTime(entry?.createdAt),
        status: isPositive ? 'افزایش امتیاز' : 'کاهش امتیاز',
        badge: isPositive
          ? 'bg-emerald-500/15 text-emerald-200'
          : 'bg-rose-500/15 text-rose-200',
      };
    });

    const walletItems = walletHistory.map((entry) => {
      const amount = Number(entry?.amount || 0);
      if (!Number.isFinite(amount) || amount === 0) return null;
      const isPositive = amount >= 0;
      const absoluteAmount = Math.abs(amount);

      return {
        createdAt: entry?.createdAt,
        title: isPositive
          ? `کیف پول کاربر ${formatCurrency(
              absoluteAmount,
            )} تومان شارژ شد`
          : `از کیف پول کاربر ${formatCurrency(
              absoluteAmount,
            )} تومان کم شد`,
        time: formatRelativeTime(entry?.createdAt),
        status: isPositive ? 'شارژ کیف پول' : 'کاهش کیف پول',
        badge: isPositive
          ? 'bg-emerald-500/15 text-emerald-200'
          : 'bg-rose-500/15 text-rose-200',
      };
    });

    return [...scoreItems, ...walletItems]
      .filter(Boolean)
      .sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 4);
  }, [
    formatCurrency,
    formatNumber,
    formatRelativeTime,
    scoreLabelMap,
    user?.scoreHistory,
    user?.walletHistory,
  ]);

  const getTicketStatusMeta = (status) => {
    switch (status) {
      case 'ANSWERED':
        return { label: 'پاسخ داده شد', tone: 'bg-emerald-500/15 text-emerald-200' };
      case 'CLOSED':
        return { label: 'بسته شد', tone: 'bg-gray-700/60 text-gray-200' };
      default:
        return { label: 'در انتظار پاسخ', tone: 'bg-amber-500/15 text-amber-200' };
    }
  };

  const getRegistrationStatusMeta = (status) => {
    switch (status) {
      case 'APPROVED':
        return { label: 'تایید شد', tone: 'bg-emerald-500/15 text-emerald-200' };
      case 'REJECTED':
        return { label: 'رد شد', tone: 'bg-rose-500/15 text-rose-200' };
      case 'CANCELLED':
        return { label: 'لغو شد', tone: 'bg-gray-700/60 text-gray-200' };
      default:
        return { label: 'در انتظار', tone: 'bg-amber-500/15 text-amber-200' };
    }
  };

  const getMessagePreview = (message) => {
    if (!message?.body) return 'بدون پیام';
    return message.body.length > 140
      ? `${message.body.slice(0, 140)}...`
      : message.body;
  };

  const getTicketTimestamp = (ticket) =>
    ticket?.lastMessageAt || ticket?.updatedAt || ticket?.createdAt;

  const toTime = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 0 : date.getTime();
  };

  const loadTicketDetails = async (id) => {
    setTicketDetailsLoading(true);
    setTicketDetailsError('');
    try {
      const response = await fetch(`http://localhost:5000/api/tickets/${id}`, {
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در دریافت جزئیات تیکت');
      }
      setTicketDetails((prev) => ({ ...prev, [id]: data.ticket }));
    } catch (error) {
      setTicketDetailsError(
        error?.message || 'خطا در دریافت جزئیات تیکت',
      );
    } finally {
      setTicketDetailsLoading(false);
    }
  };

  const handleToggleTicket = (ticket) => {
    if (selectedTicketId === ticket.id) {
      setSelectedTicketId(null);
      setReplyMessage('');
      setReplyStatus({ type: '', message: '' });
      setTicketDetailsError('');
      return;
    }
    setSelectedTicketId(ticket.id);
    setReplyMessage('');
    setReplyStatus({ type: '', message: '' });
    setTicketDetailsError('');
    setTicketReadAt((prev) => ({
      ...prev,
      [ticket.id]: getTicketTimestamp(ticket) || new Date().toISOString(),
    }));
    if (!ticketDetails[ticket.id]) {
      loadTicketDetails(ticket.id);
    }
  };

  const handleReply = async (ticket) => {
    const message = replyMessage.trim();
    if (!message) {
      setReplyStatus({ type: 'error', message: 'متن پیام را وارد کنید.' });
      return;
    }

    setReplyingTicketId(ticket.id);
    setReplyStatus({ type: '', message: '' });
    try {
      const response = await fetch(
        `http://localhost:5000/api/tickets/${ticket.id}/messages`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ message }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در ارسال پیام');
      }

      const newMessage = {
        sender: 'USER',
        body: message,
        createdAt: new Date().toISOString(),
      };

      setTicketDetails((prev) => {
        const existing = prev[ticket.id];
        if (!existing) return prev;
        return {
          ...prev,
          [ticket.id]: {
            ...existing,
            status: data?.ticket?.status || existing.status,
            lastMessageAt: data?.ticket?.lastMessageAt || newMessage.createdAt,
            messages: [...(existing.messages || []), newMessage],
          },
        };
      });

      setTickets((prev) =>
        prev.map((item) =>
          item.id === ticket.id
            ? {
                ...item,
                status: data?.ticket?.status || item.status,
                lastMessageAt:
                  data?.ticket?.lastMessageAt || newMessage.createdAt,
                lastMessage: newMessage,
              }
            : item,
        ),
      );

      setReplyMessage('');
      setReplyStatus({ type: 'success', message: 'پیام شما ارسال شد.' });
      fetchTickets({ silent: true });
    } catch (error) {
      setReplyStatus({
        type: 'error',
        message: error?.message || 'خطا در ارسال پیام',
      });
    } finally {
      setReplyingTicketId(null);
    }
  };

  const profileCompletion = useMemo(() => {
    const items = [
      { key: 'username', filled: !!formData.username.trim() },
      { key: 'displayName', filled: !!formData.displayName.trim() },
      { key: 'phoneNumber', filled: !!formData.phoneNumber.trim() },
      {
        key: 'avatar',
        filled: Boolean(avatarFile || (user?.avatarUrl && !removeAvatar)),
      },
      {
        key: 'gameAccounts',
        filled: Object.values(formData.gameAccounts || {}).some(
          (account) => account.trim().length > 0,
        ),
      },
    ];

    const filledCount = items.filter((item) => item.filled).length;
    const total = items.length;
    const percent = Math.round((filledCount / total) * 100);

    return { percent, filledCount, total };
  }, [formData, avatarFile, removeAvatar, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGameAccountChange = (game, value) => {
    setFormData((prev) => ({
      ...prev,
      gameAccounts: {
        ...prev.gameAccounts,
        [game]: value,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setFormError('');
    setFormSuccess('');

    const payload = new FormData();
    let hasPayload = false;

    if (formData.username.trim()) {
      payload.append('username', formData.username.trim());
      hasPayload = true;
    }
    if (formData.displayName.trim()) {
      payload.append('displayName', formData.displayName.trim());
      hasPayload = true;
    }
    if (formData.phoneNumber.trim()) {
      payload.append('phoneNumber', formData.phoneNumber.trim());
      hasPayload = true;
    }

    const gameAccounts = Object.entries(formData.gameAccounts)
      .filter(([, accountName]) => accountName.trim().length > 0)
      .map(([game, accountName]) => ({
        game,
        accountName: accountName.trim(),
      }));

    if (gameAccounts.length) {
      payload.append('gameAccounts', JSON.stringify(gameAccounts));
      hasPayload = true;
    }

    if (avatarFile) {
      payload.append('avatar', avatarFile);
      hasPayload = true;
    }
    if (removeAvatar) {
      payload.append('removeAvatar', 'true');
      hasPayload = true;
    }

    if (!hasPayload) {
      setFormError('تغییری برای ذخیره وجود ندارد.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/profile', {
        method: 'PATCH',
        credentials: 'include',
        body: payload,
      });

      const data = await response.json();

      if (!response.ok) {
        setFormError(data?.message || 'خطا در بروزرسانی پروفایل');
        return;
      }

      setAuthFromData(data);
      setFormSuccess('پروفایل با موفقیت بروزرسانی شد.');
      setAvatarFile(null);
      setRemoveAvatar(false);
    } catch (error) {
      setFormError('ارتباط با سرور برقرار نشد.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRedeemCode = async (event) => {
    event.preventDefault();
    if (redeemLoading) return;

    const code = redeemCode.trim();
    if (!code) {
      setRedeemStatus({ type: 'error', message: 'کد شارژ را وارد کنید.' });
      return;
    }

    setRedeemLoading(true);
    setRedeemStatus({ type: '', message: '' });

    try {
      const response = await fetch(
        'http://localhost:5000/api/recharge-codes/redeem',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ code }),
        },
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در استفاده از کد شارژ');
      }

      setAuthFromData(data, displayName);
      setRedeemStatus({
        type: 'success',
        message: `کیف پول شما ${formatCurrency(
          data?.recharge?.amount ?? 0,
        )} تومان شارژ شد.`,
      });
      setRedeemCode('');
    } catch (error) {
      setRedeemStatus({
        type: 'error',
        message: error?.message || 'خطا در استفاده از کد شارژ',
      });
    } finally {
      setRedeemLoading(false);
    }
  };

  const filteredTickets = useMemo(() => {
    if (ticketFilter === 'ALL') return tickets;
    return tickets.filter((ticket) => ticket.status === ticketFilter);
  }, [tickets, ticketFilter]);

  const ticketFilterOptions = [
    { key: 'ALL', label: 'همه' },
    { key: 'OPEN', label: 'باز' },
    { key: 'ANSWERED', label: 'پاسخ داده' },
    { key: 'CLOSED', label: 'بسته' },
  ];

  const hasTickets = filteredTickets.length > 0;

  return (
    <main
      className={`${vazirmatn.className} min-h-screen bg-gray-950 text-white dark-autofill`}
      dir="rtl"
    >
      <section className="relative overflow-hidden border-b border-gray-800">
        <div className="absolute inset-0">
          <div className="absolute -top-16 right-10 h-64 w-64 rounded-full bg-purple-600/20 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-pink-500/20 blur-3xl" />
        </div>

        <div className="container mx-auto px-4 py-16 relative">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-4 max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-2 text-sm text-purple-200">
                <Sparkles className="h-4 w-4" />
                پنل کاربری شما
              </span>
              <h1 className="text-3xl md:text-4xl font-bold">
                سلام {displayName}!
              </h1>
              <p className="text-gray-300 leading-relaxed">
                در این بخش می‌توانید وضعیت کیف پول، تیکت‌های پشتیبانی و اطلاعات
                حساب خود را مدیریت کنید. اگر موردی نیاز به پیگیری دارد همین‌جا
                شروع کنید.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-gray-800 bg-gray-900/70 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">موجودی کیف پول</span>
                  <Wallet className="h-5 w-5 text-purple-300" />
                </div>
                <p className="mt-4 text-2xl font-bold text-purple-200">
                  {formatCurrency(walletBalance)} تومان
                </p>
                <Link
                  href="/support"
                  className="mt-4 inline-flex items-center gap-2 text-sm text-purple-300 hover:text-purple-200"
                >
                  افزایش موجودی
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="rounded-2xl border border-gray-800 bg-gray-900/70 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">وضعیت حساب</span>
                  <BadgeCheck className="h-5 w-5 text-emerald-300" />
                </div>
                <p className="mt-4 text-lg font-semibold">
                  {isLoggedIn ? 'فعال و تایید شده' : 'نیاز به ورود'}
                </p>
                <p className="mt-2 text-sm text-gray-400">
                  اطلاعات حساب برای ارائه خدمات استفاده می‌شود.
                </p>
              </div>
            </div>
          </div>
          <div className="mt-6 rounded-2xl border border-gray-800 bg-gray-900/60 p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">شارژ با کد</h2>
                <p className="mt-1 text-sm text-gray-400">
                  کد شارژ را وارد کنید تا موجودی شما افزایش یابد.
                </p>
              </div>
              <ShieldCheck className="h-5 w-5 text-emerald-300" />
            </div>
            <form className="mt-4 flex flex-col gap-3 sm:flex-row" onSubmit={handleRedeemCode}>
              <input
                type="text"
                value={redeemCode}
                onChange={(event) => setRedeemCode(event.target.value.toUpperCase())}
                placeholder="مثلا: RC100K"
                className="flex-1 rounded-xl border border-gray-800 bg-gray-950/60 px-4 py-3 text-sm outline-none transition focus:border-purple-500"
              />
              <button
                type="submit"
                disabled={redeemLoading}
                className="rounded-xl bg-purple-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-purple-500 disabled:opacity-60"
              >
                {redeemLoading ? 'در حال بررسی...' : 'اعمال کد'}
              </button>
            </form>
            {redeemStatus.message && (
              <div
                className={`mt-3 rounded-xl border px-4 py-3 text-sm ${
                  redeemStatus.type === 'success'
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                    : 'border-red-500/40 bg-red-500/10 text-red-200'
                }`}
              >
                {redeemStatus.message}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-12">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-6">
            <div
              id="scores"
              className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-purple-200">
                    <ClipboardList className="h-5 w-5" />
                    <h2 className="text-xl font-bold">درخواست‌های تورنمنت</h2>
                  </div>
                  <p className="text-sm text-gray-400">
                    وضعیت درخواست‌های ثبت‌شده شما برای تورنمنت‌ها
                  </p>
                </div>
                <Link
                  href="/tournaments"
                  className="inline-flex items-center justify-center rounded-xl border border-gray-700 bg-gray-900/60 px-4 py-2 text-sm font-semibold text-gray-200 transition hover:border-purple-500"
                >
                  مشاهده تورنمنت‌ها
                </Link>
              </div>
              <div className="mt-5 space-y-4">
                {registrationsError && (
                  <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                    {registrationsError}
                  </div>
                )}
                {registrationsLoading && (
                  <div className="rounded-2xl border border-gray-800 bg-gray-950/60 p-4 text-sm text-gray-300">
                    در حال دریافت درخواست‌ها...
                  </div>
                )}
                {!registrationsLoading &&
                  registrations.length === 0 &&
                  !registrationsError && (
                    <div className="rounded-2xl border border-gray-800 bg-gray-950/60 p-4 text-sm text-gray-300">
                      درخواستی برای نمایش وجود ندارد.
                    </div>
                  )}
                {registrations.map((registration) => {
                  const statusMeta = getRegistrationStatusMeta(
                    registration.status,
                  );
                  return (
                    <div
                      key={registration.id}
                      className="rounded-2xl border border-gray-800 bg-gray-950/60 p-4"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-1">
                          <p className="text-xs text-gray-500">
                            {registration.tournament?.game || 'بازی نامشخص'}
                          </p>
                          <p className="text-sm font-semibold text-white">
                            {registration.tournament?.title || 'تورنمنت'}
                          </p>
                          <p className="text-xs text-gray-400">
                            نام تیم: {registration.teamName}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs ${statusMeta.tone}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                      <div className="mt-3 grid gap-3 sm:grid-cols-3 text-xs text-gray-400">
                        <div className="flex items-center gap-2">
                          <Trophy className="h-3.5 w-3.5 text-purple-300" />
                          شروع: {formatDateTime(registration.tournament?.startAt)}
                        </div>
                        <div className="flex items-center gap-2">
                          <Wallet className="h-3.5 w-3.5 text-purple-300" />
                          ورودی: {formatCurrency(registration.entryFee)} تومان
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 text-purple-300" />
                          ثبت درخواست: {formatRelativeTime(registration.createdAt)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">اقدامات سریع</h2>
                <Link
                  href="/rules"
                  className="text-sm text-gray-400 hover:text-purple-200"
                >
                  مشاهده همه
                </Link>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {quickActions.map((action) => (
                  <Link
                    key={action.title}
                    href={action.href}
                    className="group rounded-2xl border border-gray-800 bg-gray-950/60 p-4 transition hover:-translate-y-1 hover:border-purple-500/40 hover:shadow-lg hover:shadow-purple-500/10"
                  >
                    <div className="flex items-center gap-3 text-purple-300">
                      <span className="rounded-lg bg-purple-500/15 p-2">
                        {action.icon}
                      </span>
                      <h3 className="font-semibold text-white">{action.title}</h3>
                    </div>
                    <p className="mt-3 text-sm text-gray-400">{action.desc}</p>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">امتیازها</h2>
                <Trophy className="h-5 w-5 text-amber-300" />
              </div>
              <div className="mt-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
                <p className="text-sm text-amber-200">امتیاز کلی</p>
                <p className="mt-2 text-2xl font-bold text-amber-100">
                  {formatNumber(user?.scores?.total ?? 0)}
                </p>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {scoreOptions.map((option) => (
                  <div
                    key={option.key}
                    className="rounded-2xl border border-gray-800 bg-gray-950/60 p-4"
                  >
                    <p className="text-xs text-gray-400">{option.label}</p>
                    <p className="mt-2 text-lg font-semibold text-gray-100">
                      {formatNumber(user?.scores?.[option.key] ?? 0)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">فعالیت‌های اخیر</h2>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-purple-200"
                >
                  <Bell className="h-4 w-4" />
                  مشاهده اعلان‌ها
                </button>
              </div>
              <div className="mt-6 space-y-4">
                {recentActivities.length === 0 ? (
                  <div className="rounded-2xl border border-gray-800 bg-gray-950/60 p-4 text-sm text-gray-300">
                    فعالیتی برای نمایش وجود ندارد.
                  </div>
                ) : (
                  recentActivities.map((activity, index) => (
                    <div
                      key={`${activity.title}-${index}`}
                      className="flex flex-col gap-3 rounded-2xl border border-gray-800 bg-gray-950/60 p-4 md:flex-row md:items-center md:justify-between"
                    >
                      <div>
                        <h3 className="font-semibold">{activity.title}</h3>
                        <p className="mt-1 text-sm text-gray-400">
                          {activity.time}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs ${activity.badge}`}
                      >
                        {activity.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-gray-800 bg-gradient-to-b from-gray-900 to-gray-950 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">پروفایل</h2>
                <Settings className="h-5 w-5 text-gray-400" />
              </div>
              <div className="mt-6 flex items-center gap-4">
                <div className="h-14 w-14 overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-lg font-bold">
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    (displayName || '?').slice(0, 1)
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-semibold">
                    {displayName || 'بدون نام'}
                  </h3>
                  <p className="text-sm text-gray-400">نوع کاربر: معمولی</p>
                </div>
              </div>
              <div className="mt-6 space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-xl border border-gray-800 bg-gray-900/60 px-4 py-3">
                  <span className="text-gray-400">احراز هویت</span>
                  <span className="text-emerald-300">فعال</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-gray-800 bg-gray-900/60 px-4 py-3">
                  <span className="text-gray-400">تکمیل پروفایل</span>
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-10">
                      <svg
                        viewBox="0 0 36 36"
                        className="h-10 w-10 -rotate-90"
                      >
                        <circle
                          cx="18"
                          cy="18"
                          r="15.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          className="text-gray-700"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="15.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeDasharray={`${Math.min(
                            Math.max(profileCompletion.percent, 0),
                            100,
                          )}, 100`}
                          className="text-amber-300 transition-all duration-500"
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-[10px] text-amber-200">
                        {profileCompletion.percent}%
                      </span>
                    </div>
                    <span className="text-xs text-amber-200">
                      {profileCompletion.filledCount} از {profileCompletion.total}
                    </span>
                  </div>
                </div>
              </div>
              <Link
                href="/support"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-700 bg-gray-900/50 px-4 py-3 text-sm font-semibold text-gray-200 transition hover:border-purple-500"
              >
                ارتباط با پشتیبانی
                <ShieldCheck className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">ویرایش اطلاعات</h2>
                <Settings className="h-5 w-5 text-gray-400" />
              </div>
              <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                <div>
                  <label className="text-sm text-gray-400">نام کاربری</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="username"
                    className="mt-2 w-full rounded-xl border border-gray-800 bg-gray-950/60 px-4 py-3 text-sm outline-none transition focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-400">نام نمایشی</label>
                  <input
                    type="text"
                    name="displayName"
                    value={formData.displayName}
                    onChange={handleChange}
                    placeholder="مثال: علی رضایی"
                    className="mt-2 w-full rounded-xl border border-gray-800 bg-gray-950/60 px-4 py-3 text-sm outline-none transition focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-400">تصویر پروفایل</label>
                  <div className="mt-2 space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <label
                        htmlFor="avatar"
                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-purple-500/40 bg-purple-500/10 px-4 py-2 text-sm font-semibold text-purple-200 transition hover:border-purple-400 hover:bg-purple-500/20"
                      >
                        انتخاب عکس
                      </label>
                      <input
                        id="avatar"
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          setAvatarFile(e.target.files?.[0] || null);
                          setRemoveAvatar(false);
                        }}
                        className="sr-only"
                      />
                      <span className="text-xs text-gray-400">
                        {avatarFile
                          ? avatarFile.name
                          : user?.avatarUrl
                          ? 'تصویر فعلی انتخاب شده'
                          : 'تصویری انتخاب نشده'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      {(user?.avatarUrl || avatarFile) && !removeAvatar && (
                        <button
                          type="button"
                          onClick={() => {
                            setAvatarFile(null);
                            setRemoveAvatar(true);
                          }}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-200 transition hover:border-red-400/50 hover:bg-red-500/15"
                        >
                          حذف تصویر
                        </button>
                      )}
                      {removeAvatar && (
                        <button
                          type="button"
                          onClick={() => setRemoveAvatar(false)}
                          className="inline-flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-900/60 px-3 py-2 text-xs font-semibold text-gray-200 transition hover:border-purple-500/60"
                        >
                          لغو حذف
                        </button>
                      )}
                      {removeAvatar && (
                        <span className="text-xs text-amber-200">
                          پس از ذخیره، تصویر حذف خواهد شد.
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-400">شماره تماس</label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    placeholder="مثال: +989121234567"
                    className="mt-2 w-full rounded-xl border border-gray-800 bg-gray-950/60 px-4 py-3 text-sm outline-none transition focus:border-purple-500"
                  />
                </div>

                <div>
                  <p className="text-sm text-gray-400">اکانت‌های بازی</p>
                  <div className="mt-3 grid gap-3">
                    {gameOptions.map((game) => (
                      <div key={game} className="flex flex-col gap-2">
                        <span className="text-xs text-gray-400">{game}</span>
                        <input
                          type="text"
                          value={formData.gameAccounts[game] || ''}
                          onChange={(e) =>
                            handleGameAccountChange(game, e.target.value)
                          }
                          placeholder="شناسه داخل بازی"
                          className="w-full rounded-xl border border-gray-800 bg-gray-950/60 px-4 py-3 text-sm outline-none transition focus:border-purple-500"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {(formError || formSuccess) && (
                  <div
                    className={`rounded-xl border px-4 py-3 text-sm ${
                      formError
                        ? 'border-red-500/40 bg-red-500/10 text-red-200'
                        : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                    }`}
                  >
                    {formError || formSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center rounded-xl bg-purple-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-purple-500 disabled:opacity-60"
                >
                  {isSubmitting ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
                </button>
              </form>
            </div>

            <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-purple-200">
                    <MessageSquare className="h-5 w-5" />
                    <h2 className="text-xl font-bold">تیکت‌های پشتیبانی</h2>
                  </div>
                  <p className="text-sm text-gray-400">
                    جزئیات کامل تیکت‌ها، پیام‌های جدید پشتیبانی و امکان پاسخ‌دهی
                  </p>
                </div>
                <Link
                  href="/support"
                  className="inline-flex items-center justify-center rounded-xl border border-gray-700 bg-gray-900/60 px-4 py-2 text-sm font-semibold text-gray-200 transition hover:border-purple-500"
                >
                  ثبت تیکت جدید
                </Link>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {ticketFilterOptions.map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setTicketFilter(option.key)}
                    className={`rounded-full border px-3 py-1 text-xs transition ${
                      ticketFilter === option.key
                        ? 'border-purple-400 bg-purple-500/15 text-purple-100'
                        : 'border-gray-800 bg-gray-950/60 text-gray-400 hover:border-purple-500/60 hover:text-purple-200'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <div className="mt-5 space-y-4">
                {ticketsError && (
                  <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                    {ticketsError}
                  </div>
                )}
                {ticketsLoading && (
                  <div className="rounded-2xl border border-gray-800 bg-gray-950/60 p-4 text-sm text-gray-300">
                    در حال دریافت تیکت‌ها...
                  </div>
                )}
                {!ticketsLoading && !hasTickets && !ticketsError && (
                  <div className="rounded-2xl border border-gray-800 bg-gray-950/60 p-4 text-sm text-gray-300">
                    تیکتی برای نمایش وجود ندارد.
                  </div>
                )}
                {filteredTickets.map((ticket) => {
                  const statusMeta = getTicketStatusMeta(ticket.status);
                  const isOpen = selectedTicketId === ticket.id;
                  const hasSupportReply = ticket.lastMessage?.sender === 'SUPPORT';
                  const lastTicketTime = getTicketTimestamp(ticket);
                  const isUnread =
                    hasSupportReply &&
                    toTime(lastTicketTime) > toTime(ticketReadAt[ticket.id]);
                  const detail = ticketDetails[ticket.id];
                  const messages = detail?.messages || [];

                  return (
                    <div
                      key={ticket.id}
                      className="rounded-2xl border border-gray-800 bg-gray-950/60 p-4"
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleTicket(ticket)}
                        className="w-full text-right"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="space-y-1">
                            <p className="text-xs text-gray-500">
                              شناسه تیکت: {ticket.id}
                            </p>
                            <p className="text-sm font-semibold text-white">
                              {ticket.subject}
                            </p>
                            <p className="text-xs text-gray-400">
                              {getMessagePreview(ticket.lastMessage)}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {isUnread && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-3 py-1 text-xs text-sky-200">
                                پیام جدید ادمین
                              </span>
                            )}
                            <span
                              className={`rounded-full px-3 py-1 text-xs ${statusMeta.tone}`}
                            >
                              {statusMeta.label}
                            </span>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400">
                          <span className="inline-flex items-center gap-2">
                            <Clock className="h-3.5 w-3.5" />
                            آخرین بروزرسانی: {formatRelativeTime(lastTicketTime)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-purple-300">
                            {isOpen ? 'بستن گفتگو' : 'مشاهده گفتگو'}
                            {isOpen ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </span>
                        </div>
                      </button>

                      <div
                        aria-hidden={!isOpen}
                        className={`mt-4 overflow-hidden transition-[max-height,opacity] duration-500 ease-in-out ${
                          isOpen
                            ? 'max-h-[2000px] opacity-100'
                            : 'max-h-0 opacity-0 pointer-events-none'
                        }`}
                      >
                        <div className="border-t border-gray-800 pt-4">
                          {ticketDetailsError && (
                            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
                              {ticketDetailsError}
                            </div>
                          )}
                          {ticketDetailsLoading && !detail && (
                            <div className="rounded-xl border border-gray-800 bg-gray-900/60 p-3 text-xs text-gray-300">
                              در حال دریافت گفتگو...
                            </div>
                          )}
                          {!ticketDetailsLoading && detail && (
                            <>
                              <div className="space-y-3">
                                {messages.length === 0 ? (
                                  <p className="text-xs text-gray-400">
                                    پیامی برای نمایش وجود ندارد.
                                  </p>
                                ) : (
                                  messages.map((message, index) => {
                                    const isSupport =
                                      message.sender === 'SUPPORT';
                                    return (
                                      <div
                                        key={`${ticket.id}-${index}`}
                                        className={`flex ${
                                          isSupport
                                            ? 'justify-start'
                                            : 'justify-end'
                                        }`}
                                      >
                                        <div
                                          className={`max-w-[85%] rounded-2xl border px-4 py-3 text-xs leading-relaxed ${
                                            isSupport
                                              ? 'border-gray-800 bg-gray-900/70 text-gray-200'
                                              : 'border-purple-500/30 bg-purple-500/10 text-purple-100'
                                          }`}
                                        >
                                          <div className="mb-1 text-[11px] text-gray-400">
                                            {isSupport ? 'پشتیبانی' : 'شما'} ·{' '}
                                            {formatRelativeTime(message.createdAt)}
                                          </div>
                                          <div className="text-sm text-gray-100">
                                            {message.body}
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })
                                )}
                              </div>
                              <div className="mt-4">
                                {detail.status === 'CLOSED' ? (
                                  <div className="rounded-xl border border-gray-800 bg-gray-900/60 p-3 text-xs text-gray-300">
                                    این تیکت بسته شده است و امکان ارسال پیام جدید وجود ندارد.
                                  </div>
                                ) : (
                                  <div className="space-y-3">
                                    <textarea
                                      rows={3}
                                      value={replyMessage}
                                      onChange={(event) =>
                                        setReplyMessage(event.target.value)
                                      }
                                      placeholder="پیام پاسخ شما به پشتیبانی..."
                                      className="w-full rounded-xl border border-gray-800 bg-gray-950/60 px-4 py-3 text-sm text-gray-100 outline-none transition focus:border-purple-500"
                                    />
                                    {replyStatus.message && (
                                      <div
                                        className={`rounded-xl border px-4 py-3 text-xs ${
                                          replyStatus.type === 'success'
                                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                                            : 'border-red-500/40 bg-red-500/10 text-red-200'
                                        }`}
                                      >
                                        {replyStatus.message}
                                      </div>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => handleReply(ticket)}
                                      disabled={replyingTicketId === ticket.id}
                                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-600/30 transition hover:-translate-y-0.5 hover:shadow-purple-500/40 disabled:opacity-60"
                                    >
                                      <Send className="h-4 w-4" />
                                      {replyingTicketId === ticket.id
                                        ? 'در حال ارسال...'
                                        : 'ارسال پیام'}
                                    </button>
                                  </div>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
