'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  UserCheck,
  Wallet,
  ShoppingBag,
  ShieldCheck,
  Bell,
  MessageSquare,
  Send,
  AlertTriangle,
  ArrowUpRight,
  FileText,
  Trophy,
  CalendarDays,
  ClipboardList,
} from 'lucide-react';
import { Vazirmatn } from 'next/font/google';
import { useAuth } from '../../context/AuthContext';

const vazirmatn = Vazirmatn({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
});

const kpis = [
  {
    title: 'کاربران فعال',
    value: '۱۲,۴۵۰',
    trend: '+۸٪',
    icon: <Users className="h-5 w-5" />,
    tone: 'text-emerald-300',
  },
  {
    title: 'تایید هویت',
    value: '۹۴٪',
    trend: '+۲٪',
    icon: <UserCheck className="h-5 w-5" />,
    tone: 'text-sky-300',
  },
  {
    title: 'گردش مالی',
    value: '۳.۲B تومان',
    trend: '+۱۲٪',
    icon: <Wallet className="h-5 w-5" />,
    tone: 'text-amber-300',
  },
  {
    title: 'سفارش‌های امروز',
    value: '۳۸۶',
    trend: '-۳٪',
    icon: <ShoppingBag className="h-5 w-5" />,
    tone: 'text-rose-300',
  },
];

const recentOrders = [
  {
    id: 'ORD-5841',
    user: 'آرمان حسینی',
    amount: '۲۹۰,۰۰۰ تومان',
    status: 'موفق',
    tone: 'bg-emerald-500/15 text-emerald-200',
  },
  {
    id: 'ORD-5832',
    user: 'لیلا مرادی',
    amount: '۱۱۰,۰۰۰ تومان',
    status: 'در انتظار',
    tone: 'bg-amber-500/15 text-amber-200',
  },
  {
    id: 'ORD-5820',
    user: 'سجاد عظیمی',
    amount: '۵۶۰,۰۰۰ تومان',
    status: 'ناموفق',
    tone: 'bg-rose-500/15 text-rose-200',
  },
];

const scoreOptions = [
  { key: 'plato', label: 'پلاتو' },
  { key: 'pubg', label: 'پابجی' },
  { key: 'cod', label: 'کال اف دیوتی' },
  { key: 'clashRoyale', label: 'کلش رویال' },
  { key: 'clashOfClans', label: 'کلش آف کلنز' },
];

const tournamentGames = [
  'Call of Duty',
  'PUBG Mobile',
  'Clash Royale',
  'Clash of Clans',
  'Plato',
];

const tournamentLevels = ['عمومی', 'نیمه‌حرفه‌ای', 'حرفه‌ای'];

export default function AdminPanelPage() {
  const router = useRouter();
  const { user: currentUser, isLoading } = useAuth();
  const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(
    currentUser?.role?.toUpperCase?.(),
  );
  const isSuperAdmin =
    currentUser?.role?.toUpperCase?.() === 'SUPER_ADMIN';

  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState('');
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentLoading, setRecentLoading] = useState(true);
  const [recentError, setRecentError] = useState('');
  const [tickets, setTickets] = useState([]);
  const [ticketsLoading, setTicketsLoading] = useState(true);
  const [ticketsError, setTicketsError] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [notificationsError, setNotificationsError] = useState('');
  const [notificationsOpenCount, setNotificationsOpenCount] = useState(0);
  const [selectedTicketId, setSelectedTicketId] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketLoading, setTicketLoading] = useState(false);
  const [ticketError, setTicketError] = useState('');
  const [replyMessage, setReplyMessage] = useState('');
  const [replyStatus, setReplyStatus] = useState({
    loading: false,
    error: '',
    success: '',
  });
  const [tournaments, setTournaments] = useState([]);
  const [tournamentsLoading, setTournamentsLoading] = useState(true);
  const [tournamentsError, setTournamentsError] = useState('');
  const [selectedTournamentId, setSelectedTournamentId] = useState('');
  const [registrations, setRegistrations] = useState([]);
  const [registrationsLoading, setRegistrationsLoading] = useState(false);
  const [registrationsError, setRegistrationsError] = useState('');
  const [registrationActionId, setRegistrationActionId] = useState('');
  const [editingTournamentId, setEditingTournamentId] = useState('');
  const [archiveActionId, setArchiveActionId] = useState('');
  const [tournamentForm, setTournamentForm] = useState({
    title: '',
    game: tournamentGames[0],
    format: '',
    entryFee: '',
    entryType: 'PAID',
    prize: '',
    prizeType: 'CASH',
    winnersCount: '1',
    prizes: {
      1: '',
      2: '',
      3: '',
    },
    startAt: '',
    slots: '',
    level: tournamentLevels[0],
    organizer: '',
    description: '',
    status: 'OPEN',
  });
  const [tournamentStatus, setTournamentStatus] = useState({
    loading: false,
    error: '',
    success: '',
  });
  const [actionLoadingId, setActionLoadingId] = useState('');
  const [roleActionId, setRoleActionId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [userCodeQuery, setUserCodeQuery] = useState('');
  const [walletActionId, setWalletActionId] = useState('');
  const [walletActionError, setWalletActionError] = useState('');
  const [walletActionSuccess, setWalletActionSuccess] = useState('');
  const [walletCreditAmount, setWalletCreditAmount] = useState({});
  const [scoreActionId, setScoreActionId] = useState('');
  const [scoreActionError, setScoreActionError] = useState('');
  const [scoreActionSuccess, setScoreActionSuccess] = useState('');
  const [scoreDelta, setScoreDelta] = useState({});
  const [scoreGame, setScoreGame] = useState({});
  const [createForm, setCreateForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    isAdmin: false,
  });
  const [createStatus, setCreateStatus] = useState({
    loading: false,
    error: '',
    success: '',
  });
  const [rechargeForm, setRechargeForm] = useState({
    code: '',
    amount: '',
    maxUses: '1',
    expiresInDays: '',
  });
  const [rechargeStatus, setRechargeStatus] = useState({
    loading: false,
    error: '',
    success: '',
  });
  const [rechargeCodes, setRechargeCodes] = useState([]);
  const [rechargeCodesLoading, setRechargeCodesLoading] = useState(true);
  const [rechargeCodesError, setRechargeCodesError] = useState('');
  const [rechargeDeleteId, setRechargeDeleteId] = useState('');

  const adminShortcuts = useMemo(() => {
    const priority = { SUPER_ADMIN: 0, ADMIN: 1, USER: 2 };
    return (users || [])
      .filter((user) => ['ADMIN', 'SUPER_ADMIN'].includes(user.role))
      .sort((a, b) => (priority[a.role] ?? 9) - (priority[b.role] ?? 9))
      .slice(0, 8);
  }, [users]);

  const formatCurrency = (value) =>
    new Intl.NumberFormat('fa-IR').format(
      Number.isFinite(value) ? value : 0,
    );

  const formatNumber = (value) =>
    new Intl.NumberFormat('fa-IR').format(
      Number.isFinite(value) ? value : 0,
    );

  const toAsciiDigits = (value) =>
    String(value ?? '')
      .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
      .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));

  const normalizeNumericInput = (value, { allowNegative = false } = {}) => {
    const raw = toAsciiDigits(value).trim();
    const isNegative = allowNegative && raw.startsWith('-');
    const digits = raw.replace(/\D/g, '');
    return `${isNegative ? '-' : ''}${digits}`;
  };

  const formatNumericInput = (value) => {
    if (value === '' || value === '-') return value;
    const raw = toAsciiDigits(value);
    const isNegative = raw.startsWith('-');
    const digits = raw.replace(/\D/g, '');
    if (!digits) return isNegative ? '-' : '';
    const formatted = new Intl.NumberFormat('fa-IR').format(Number(digits));
    return isNegative ? `-${formatted}` : formatted;
  };

  const getRemainingDays = (expiresAt) => {
    if (!expiresAt) return null;
    const end = new Date(expiresAt);
    if (Number.isNaN(end.getTime())) return null;
    const diffMs = end.getTime() - Date.now();
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  };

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

  const getUserBadge = (role) => {
    if (role === 'SUPER_ADMIN') return 'سوپر ادمین';
    if (role === 'ADMIN') return 'ادمین';
    return 'تازه‌وارد';
  };

  const getTicketStatus = (status) => {
    switch (status) {
      case 'ANSWERED':
        return { label: 'پاسخ داده شد', tone: 'bg-emerald-500/15 text-emerald-200' };
      case 'CLOSED':
        return { label: 'بسته شده', tone: 'bg-slate-700/50 text-slate-200' };
      default:
        return { label: 'باز', tone: 'bg-amber-500/15 text-amber-200' };
    }
  };

  const getTournamentStatusMeta = (status) => {
    switch (status) {
      case 'OPEN':
        return { label: 'ثبت‌نام باز', tone: 'bg-emerald-500/15 text-emerald-200' };
      case 'CLOSED':
        return { label: 'تکمیل ظرفیت', tone: 'bg-slate-700/50 text-slate-200' };
      case 'ARCHIVED':
        return { label: 'آرشیو شده', tone: 'bg-slate-800/70 text-slate-200' };
      default:
        return { label: 'پیش‌نویس', tone: 'bg-amber-500/15 text-amber-200' };
    }
  };

  const getRegistrationStatusMeta = (status) => {
    switch (status) {
      case 'APPROVED':
        return { label: 'تایید شد', tone: 'bg-emerald-500/15 text-emerald-200' };
      case 'REJECTED':
        return { label: 'رد شد', tone: 'bg-rose-500/15 text-rose-200' };
      case 'CANCELLED':
        return { label: 'لغو شد', tone: 'bg-slate-700/50 text-slate-200' };
      default:
        return { label: 'در انتظار', tone: 'bg-amber-500/15 text-amber-200' };
    }
  };

  const getNotificationMeta = (notification) => {
    if (notification.type === 'TICKET') {
      return {
        title: 'تیکت جدید',
        detail: notification.ticket?.subject || 'تیکت بدون عنوان',
        tone: 'border-amber-500/40 bg-amber-500/10 text-amber-100',
      };
    }
    return {
      title: 'ثبت‌نام تورنومنت',
      detail:
        notification.tournament?.title ||
        notification.registration?.teamName ||
        'ثبت‌نام جدید',
      tone: 'border-sky-500/40 bg-sky-500/10 text-sky-100',
    };
  };

  const fetchUsers = async (codeOverride) => {
    setUsersLoading(true);
    setUsersError('');
    try {
      const targetCode =
        typeof codeOverride === 'string' ? codeOverride : userCodeQuery;
      const query = new URLSearchParams();
      if (targetCode.trim()) {
        query.set('userCode', targetCode.trim());
      }
      const response = await fetch(
        `http://localhost:5000/api/admin/users${query.toString() ? `?${query}` : ''}`,
        {
          credentials: 'include',
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در دریافت کاربران');
      }
      setUsers(data.users || []);
      setTotalUsers(data.totalUsers || 0);
    } catch (error) {
      setUsersError(error?.message || 'خطا در دریافت کاربران');
    } finally {
      setUsersLoading(false);
    }
  };

  const fetchRecentUsers = async () => {
    setRecentLoading(true);
    setRecentError('');
    try {
      const response = await fetch(
        'http://localhost:5000/api/admin/users/recent',
        {
          credentials: 'include',
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در دریافت کاربران جدید');
      }
      setRecentUsers(data.users || []);
    } catch (error) {
      setRecentError(error?.message || 'خطا در دریافت کاربران جدید');
    } finally {
      setRecentLoading(false);
    }
  };

  const fetchTickets = async () => {
    setTicketsLoading(true);
    setTicketsError('');
    try {
      const response = await fetch('http://localhost:5000/api/admin/tickets', {
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در دریافت تیکت‌ها');
      }
      setTickets(data.tickets || []);
      if (!selectedTicketId && data.tickets?.[0]?.id) {
        setSelectedTicketId(data.tickets[0].id);
      }
    } catch (error) {
      setTicketsError(error?.message || 'خطا در دریافت تیکت‌ها');
    } finally {
      setTicketsLoading(false);
    }
  };

  const fetchTournaments = async () => {
    setTournamentsLoading(true);
    setTournamentsError('');
    try {
      const response = await fetch('http://localhost:5000/api/admin/tournaments', {
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در دریافت تورنمنت‌ها');
      }
      setTournaments(data.tournaments || []);
      if (!selectedTournamentId && data.tournaments?.[0]?.id) {
        setSelectedTournamentId(data.tournaments[0].id);
      }
    } catch (error) {
      setTournamentsError(error?.message || 'خطا در دریافت تورنمنت‌ها');
    } finally {
      setTournamentsLoading(false);
    }
  };

  const fetchNotifications = async () => {
    setNotificationsLoading(true);
    setNotificationsError('');
    try {
      const response = await fetch('http://localhost:5000/api/admin/notifications', {
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در دریافت اعلان‌ها');
      }
      setNotifications(data.notifications || []);
      setNotificationsOpenCount(data.totalOpen || 0);
    } catch (error) {
      setNotificationsError(error?.message || 'خطا در دریافت اعلان‌ها');
    } finally {
      setNotificationsLoading(false);
    }
  };

  const fetchRechargeCodes = async () => {
    setRechargeCodesLoading(true);
    setRechargeCodesError('');
    try {
      const response = await fetch(
        'http://localhost:5000/api/admin/recharge-codes',
        {
          credentials: 'include',
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در دریافت کدهای شارژ');
      }
      setRechargeCodes(data.codes || []);
    } catch (error) {
      setRechargeCodesError(error?.message || 'خطا در دریافت کدهای شارژ');
    } finally {
      setRechargeCodesLoading(false);
    }
  };

  const handleRechargeDelete = async (codeItem) => {
    if (!codeItem?.id || rechargeDeleteId === codeItem.id) return;
    setRechargeDeleteId(codeItem.id);
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/recharge-codes/${codeItem.id}`,
        {
          method: 'DELETE',
          credentials: 'include',
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در حذف کد شارژ');
      }
      setRechargeCodes((prev) => prev.filter((item) => item.id !== codeItem.id));
    } catch (error) {
      setRechargeCodesError(error?.message || 'خطا در حذف کد شارژ');
    } finally {
      setRechargeDeleteId('');
    }
  };

  const handleNotificationClick = (notification) => {
    if (notification.type === 'TICKET' && notification.ticket?.id) {
      setSelectedTicketId(notification.ticket.id);
      return;
    }
    if (notification.type === 'TOURNAMENT_REGISTRATION' && notification.tournament?.id) {
      setSelectedTournamentId(notification.tournament.id);
    }
  };

  const handleTournamentSubmit = async (event) => {
    event.preventDefault();
    if (tournamentStatus.loading) return;

    setTournamentStatus({ loading: true, error: '', success: '' });

    if (!tournamentForm.title.trim()) {
      setTournamentStatus({
        loading: false,
        error: 'عنوان تورنمنت الزامی است',
        success: '',
      });
      return;
    }

    const entryType = tournamentForm.entryType;
    const prizeType = tournamentForm.prizeType;
    const winnersCount = Number(tournamentForm.winnersCount);
    const entryFee =
      entryType === 'FREE' ? 0 : Number(tournamentForm.entryFee);
    const slots = Number(tournamentForm.slots);
    const prizes = Array.from({ length: winnersCount }, (_, index) => {
      const place = index + 1;
      return {
        place,
        amount: Number(tournamentForm.prizes[place] || 0),
      };
    });

    if (!Number.isFinite(entryFee) || entryFee < 0) {
      setTournamentStatus({
        loading: false,
        error: 'مبلغ ورودی نامعتبر است',
        success: '',
      });
      return;
    }
    if (entryType === 'FREE' && entryFee !== 0) {
      setTournamentStatus({
        loading: false,
        error: 'مبلغ ورودی برای تورنمنت رایگان باید صفر باشد',
        success: '',
      });
      return;
    }
    if (!Number.isFinite(winnersCount) || winnersCount < 1 || winnersCount > 3) {
      setTournamentStatus({
        loading: false,
        error: 'تعداد نفرات برنده نامعتبر است',
        success: '',
      });
      return;
    }
    if (prizes.some((item) => !Number.isFinite(item.amount) || item.amount <= 0)) {
      setTournamentStatus({
        loading: false,
        error: 'مقدار جایزه برای همه نفرات برنده الزامی است',
        success: '',
      });
      return;
    }

    if (!Number.isFinite(slots) || slots < 2) {
      setTournamentStatus({
        loading: false,
        error: 'ظرفیت نامعتبر است',
        success: '',
      });
      return;
    }

    if (!tournamentForm.startAt) {
      setTournamentStatus({
        loading: false,
        error: 'زمان شروع الزامی است',
        success: '',
      });
      return;
    }

    try {
      const isEditing = Boolean(editingTournamentId);
      const response = await fetch(
        isEditing
          ? `http://localhost:5000/api/admin/tournaments/${editingTournamentId}`
          : 'http://localhost:5000/api/admin/tournaments',
        {
          method: isEditing ? 'PATCH' : 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: tournamentForm.title.trim(),
            game: tournamentForm.game,
            format: tournamentForm.format.trim(),
            entryFee,
            entryType,
            prize: tournamentForm.prize.trim(),
            prizeType,
            winnersCount,
            prizes,
            startAt: tournamentForm.startAt,
            slots,
            level: tournamentForm.level,
            organizer: tournamentForm.organizer.trim(),
            description: tournamentForm.description.trim(),
            status: tournamentForm.status,
          }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data?.message || (isEditing ? 'خطا در بروزرسانی تورنمنت' : 'خطا در ایجاد تورنمنت'),
        );
      }

      setTournamentStatus({
        loading: false,
        error: '',
        success: isEditing ? 'تورنمنت بروزرسانی شد' : 'تورنمنت با موفقیت ثبت شد',
      });
      setTournamentForm({
        title: '',
        game: tournamentGames[0],
        format: '',
        entryFee: '',
        entryType: 'PAID',
        prize: '',
        prizeType: 'CASH',
        winnersCount: '1',
        prizes: {
          1: '',
          2: '',
          3: '',
        },
        startAt: '',
        slots: '',
        level: tournamentLevels[0],
        organizer: '',
        description: '',
        status: 'OPEN',
      });
      setEditingTournamentId('');
      fetchTournaments();
    } catch (error) {
      setTournamentStatus({
        loading: false,
        error: error?.message || 'خطا در ثبت تورنمنت',
        success: '',
      });
    }
  };

  const handleTournamentEditStart = (tournament) => {
    const existingPrizes = (tournament.prizes || []).reduce((acc, item) => {
      acc[item.place] = item.amount;
      return acc;
    }, {});
    setEditingTournamentId(tournament.id);
    setTournamentForm({
      title: tournament.title || '',
      game: tournament.game || tournamentGames[0],
      format: tournament.format || '',
      entryFee: tournament.entryFee ?? '',
      entryType: tournament.entryType || 'PAID',
      prize: tournament.prize || '',
      prizeType: tournament.prizeType || 'CASH',
      winnersCount: String(tournament.winnersCount || 1),
      prizes: {
        1: existingPrizes[1] ?? '',
        2: existingPrizes[2] ?? '',
        3: existingPrizes[3] ?? '',
      },
      startAt: tournament.startAt
        ? new Date(tournament.startAt).toISOString().slice(0, 16)
        : '',
      slots: tournament.slots ?? '',
      level: tournament.level || tournamentLevels[0],
      organizer: tournament.organizer || '',
      description: tournament.description || '',
      status: tournament.status || 'OPEN',
    });
    setTournamentStatus({ loading: false, error: '', success: '' });
  };

  const handleTournamentFormReset = () => {
    setEditingTournamentId('');
    setTournamentForm({
      title: '',
      game: tournamentGames[0],
      format: '',
      entryFee: '',
      entryType: 'PAID',
      prize: '',
      prizeType: 'CASH',
      winnersCount: '1',
      prizes: {
        1: '',
        2: '',
        3: '',
      },
      startAt: '',
      slots: '',
      level: tournamentLevels[0],
      organizer: '',
      description: '',
      status: 'OPEN',
    });
    setTournamentStatus({ loading: false, error: '', success: '' });
  };

  const fetchRegistrations = async (tournamentId) => {
    if (!tournamentId) return;
    setRegistrationsLoading(true);
    setRegistrationsError('');
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/tournaments/${tournamentId}/registrations`,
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
  };

  const handleRegistrationStatus = async (registrationId, status) => {
    if (!selectedTournamentId || registrationActionId) return;
    setRegistrationActionId(registrationId);
    setRegistrationsError('');
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/tournaments/${selectedTournamentId}/registrations/${registrationId}`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در بروزرسانی درخواست');
      }
      setRegistrations((prev) =>
        prev.map((item) =>
          item.id === registrationId ? { ...item, status } : item,
        ),
      );
      fetchTournaments();
      fetchNotifications();
    } catch (error) {
      setRegistrationsError(error?.message || 'خطا در بروزرسانی درخواست');
    } finally {
      setRegistrationActionId('');
    }
  };

  const handleTournamentArchive = async (tournamentId) => {
    if (!tournamentId || archiveActionId) return;
    setArchiveActionId(tournamentId);
    setTournamentsError('');
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/tournaments/${tournamentId}`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'ARCHIVED' }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در بروزرسانی تورنمنت');
      }
      setTournaments((prev) =>
        prev.map((item) =>
          item.id === tournamentId ? { ...item, status: 'ARCHIVED' } : item,
        ),
      );
    } catch (error) {
      setTournamentsError(error?.message || 'خطا در بروزرسانی تورنمنت');
    } finally {
      setArchiveActionId('');
    }
  };

  const fetchTicketDetails = async (id) => {
    if (!id) return;
    setTicketLoading(true);
    setTicketError('');
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/tickets/${id}`,
        {
          credentials: 'include',
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در دریافت جزئیات تیکت');
      }
      setSelectedTicket(data.ticket || null);
    } catch (error) {
      setTicketError(error?.message || 'خطا در دریافت جزئیات تیکت');
    } finally {
      setTicketLoading(false);
    }
  };

  useEffect(() => {
    if (isLoading) return;
    if (!isAdmin) return;
    fetchUsers();
    fetchRecentUsers();
    fetchTickets();
    fetchTournaments();
    fetchNotifications();
    fetchRechargeCodes();
  }, [isAdmin, isLoading]);

  useEffect(() => {
    if (isLoading) return;
    if (!isAdmin) {
      router.replace('/');
    }
  }, [isAdmin, isLoading, router]);

  useEffect(() => {
    if (!selectedTicketId) return;
    fetchTicketDetails(selectedTicketId);
  }, [selectedTicketId]);

  useEffect(() => {
    if (!selectedTournamentId) return;
    fetchRegistrations(selectedTournamentId);
  }, [selectedTournamentId]);

  const handleBanToggle = async (user) => {
    if (actionLoadingId) return;
    setActionLoadingId(user._id);
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/users/${user._id}/ban`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ban: !user.isBanned,
          }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در تغییر وضعیت بن');
      }
      setUsers((prev) =>
        prev.map((item) =>
          item._id === user._id
            ? { ...item, isBanned: data?.user?.isBanned }
            : item,
        ),
      );
    } catch (error) {
      setUsersError(error?.message || 'خطا در تغییر وضعیت بن');
    } finally {
      setActionLoadingId('');
    }
  };

  const handleDeleteUser = async () => {
    if (actionLoadingId || !deleteTarget) return;
    const targetUser = deleteTarget;
    setActionLoadingId(targetUser._id);
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/users/${targetUser._id}`,
        {
          method: 'DELETE',
          credentials: 'include',
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در حذف کاربر');
      }
      setUsers((prev) => prev.filter((item) => item._id !== targetUser._id));
      setTotalUsers((prev) => Math.max(prev - 1, 0));
      setDeleteTarget(null);
    } catch (error) {
      setUsersError(error?.message || 'خطا در حذف کاربر');
    } finally {
      setActionLoadingId('');
    }
  };

  const handleWalletCredit = async (user) => {
    if (!isSuperAdmin || walletActionId) return;
    const rawAmount = walletCreditAmount[user._id];
    const amount = Number(rawAmount);

    if (!Number.isFinite(amount) || amount === 0) {
      setWalletActionError('مبلغ نامعتبر است');
      setWalletActionSuccess('');
      return;
    }

    setWalletActionId(user._id);
    setWalletActionError('');
    setWalletActionSuccess('');

    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/users/${user._id}/wallet/credit`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در بروزرسانی کیف پول');
      }
      setUsers((prev) =>
        prev.map((item) =>
          item._id === user._id
            ? {
                ...item,
                wallet: data?.user?.wallet || {
                  ...(item.wallet || {}),
                  balance: data?.walletBalance ?? item.wallet?.balance,
                },
              }
            : item,
        ),
      );
      setWalletCreditAmount((prev) => ({ ...prev, [user._id]: '' }));
      setWalletActionSuccess('کیف پول با موفقیت بروزرسانی شد');
    } catch (error) {
      setWalletActionError(error?.message || 'خطا در بروزرسانی کیف پول');
    } finally {
      setWalletActionId('');
    }
  };

  const handleScoreUpdate = async (user) => {
    if (!isAdmin || scoreActionId) return;
    const rawAmount = scoreDelta[user._id];
    const amount = Number(rawAmount);
    const game = scoreGame[user._id] || scoreOptions[0].key;

    if (!Number.isFinite(amount) || amount === 0) {
      setScoreActionError('مقدار امتیاز نامعتبر است');
      setScoreActionSuccess('');
      return;
    }

    setScoreActionId(user._id);
    setScoreActionError('');
    setScoreActionSuccess('');

    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/users/${user._id}/scores`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ game, amount }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در بروزرسانی امتیاز');
      }

      setUsers((prev) =>
        prev.map((item) =>
          item._id === user._id
            ? { ...item, scores: data?.scores || item.scores }
            : item,
        ),
      );
      setScoreDelta((prev) => ({ ...prev, [user._id]: '' }));
      setScoreActionSuccess('امتیاز با موفقیت بروزرسانی شد');
    } catch (error) {
      setScoreActionError(error?.message || 'خطا در بروزرسانی امتیاز');
    } finally {
      setScoreActionId('');
    }
  };

  const handleAdminShortcut = (user) => {
    const nextCode = user?.userCode || user?._id || '';
    setUserCodeQuery(nextCode);
    fetchUsers(nextCode);
  };

  const handleRoleToggle = async (user) => {
    if (!isSuperAdmin || roleActionId) return;
    const nextRole = user.role === 'ADMIN' ? 'USER' : 'ADMIN';

    setRoleActionId(user._id);
    setUsersError('');

    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/users/${user._id}/role`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: nextRole }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در تغییر نقش کاربر');
      }
      setUsers((prev) =>
        prev.map((item) =>
          item._id === user._id
            ? { ...item, role: data?.user?.role || nextRole }
            : item,
        ),
      );
    } catch (error) {
      setUsersError(error?.message || 'خطا در تغییر نقش کاربر');
    } finally {
      setRoleActionId('');
    }
  };

  const handleRechargeCreate = async (event) => {
    event.preventDefault();
    if (rechargeStatus.loading) return;

    setRechargeStatus({ loading: true, error: '', success: '' });

    const amount = Number(rechargeForm.amount);
    const maxUses = Number(rechargeForm.maxUses);
    const expiresInDays = rechargeForm.expiresInDays
      ? Number(rechargeForm.expiresInDays)
      : null;

    if (!Number.isFinite(amount) || amount <= 0) {
      setRechargeStatus({
        loading: false,
        error: 'مبلغ کد شارژ نامعتبر است',
        success: '',
      });
      return;
    }

    if (!Number.isFinite(maxUses) || maxUses < 1) {
      setRechargeStatus({
        loading: false,
        error: 'تعداد دفعات استفاده نامعتبر است',
        success: '',
      });
      return;
    }

    if (expiresInDays !== null && (!Number.isFinite(expiresInDays) || expiresInDays < 1)) {
      setRechargeStatus({
        loading: false,
        error: 'مدت اعتبار باید حداقل ۱ روز باشد',
        success: '',
      });
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/admin/recharge-codes', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: rechargeForm.code.trim() || undefined,
          amount,
          maxUses,
          expiresInDays: expiresInDays ?? undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در ساخت کد شارژ');
      }

      setRechargeStatus({
        loading: false,
        error: '',
        success: `کد شارژ ساخته شد: ${data?.code}`,
      });
      setRechargeForm({
        code: data?.code || '',
        amount: '',
        maxUses: '1',
        expiresInDays: '',
      });
      fetchRechargeCodes();
    } catch (error) {
      setRechargeStatus({
        loading: false,
        error: error?.message || 'خطا در ساخت کد شارژ',
        success: '',
      });
    }
  };

  const handleCreateUser = async (event) => {
    event.preventDefault();
    if (createStatus.loading) return;
    setCreateStatus({ loading: true, error: '', success: '' });

    if (
      !createForm.fullName.trim() ||
      !createForm.username.trim() ||
      !createForm.email.trim() ||
      !createForm.password
    ) {
      setCreateStatus({
        loading: false,
        error: 'همه فیلدها الزامی است',
        success: '',
      });
      return;
    }
    try {
      const response = await fetch('http://localhost:5000/api/admin/users', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: createForm.username.trim(),
          displayName: createForm.fullName.trim(),
          email: createForm.email.trim(),
          password: createForm.password,
          isAdmin: createForm.isAdmin,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در ایجاد کاربر');
      }
      setCreateStatus({
        loading: false,
        error: '',
        success: 'کاربر با موفقیت ساخته شد',
      });
      setCreateForm({
        fullName: '',
        username: '',
        email: '',
        password: '',
        isAdmin: false,
      });
      fetchUsers();
    } catch (error) {
      setCreateStatus({
        loading: false,
        error: error?.message || 'خطا در ایجاد کاربر',
        success: '',
      });
    }
  };

  const handleReply = async () => {
    if (!selectedTicketId || replyStatus.loading) return;
    if (!replyMessage.trim()) {
      setReplyStatus({
        loading: false,
        error: 'متن پاسخ نمی‌تواند خالی باشد.',
        success: '',
      });
      return;
    }

    setReplyStatus({ loading: true, error: '', success: '' });
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/tickets/${selectedTicketId}/reply`,
        {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: replyMessage }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'ارسال پاسخ با خطا مواجه شد');
      }

      const nextMessage = data?.ticket?.lastMessage;
      setSelectedTicket((prev) =>
        prev
          ? {
              ...prev,
              status: data?.ticket?.status || prev.status,
              lastMessageAt: data?.ticket?.lastMessageAt || prev.lastMessageAt,
              messages: nextMessage
                ? [...(prev.messages || []), nextMessage]
                : prev.messages,
            }
          : prev,
      );
      setTickets((prev) =>
        prev.map((ticket) =>
          ticket.id === selectedTicketId
            ? {
                ...ticket,
                status: data?.ticket?.status || ticket.status,
                lastMessageAt: data?.ticket?.lastMessageAt || ticket.lastMessageAt,
                lastMessage: nextMessage || ticket.lastMessage,
              }
            : ticket,
        ),
      );
      fetchNotifications();
      setReplyMessage('');
      setReplyStatus({ loading: false, error: '', success: 'پاسخ ارسال شد.' });
    } catch (error) {
      setReplyStatus({
        loading: false,
        error: error?.message || 'ارسال پاسخ با خطا مواجه شد',
        success: '',
      });
    }
  };

  if (isLoading) {
    return (
      <main
        className={`${vazirmatn.className} min-h-screen bg-slate-950 text-slate-100 dark-autofill`}
        dir="rtl"
      >
        <section className="container mx-auto flex min-h-screen items-center justify-center px-4">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 text-center text-sm text-slate-300">
            در حال بررسی دسترسی...
          </div>
        </section>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main
        className={`${vazirmatn.className} min-h-screen bg-slate-950 text-slate-100 dark-autofill`}
        dir="rtl"
      >
        <section className="container mx-auto flex min-h-screen items-center justify-center px-4">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 text-center text-sm text-slate-300">
            دسترسی به پنل مدیریت برای شما مجاز نیست.
          </div>
        </section>
      </main>
    );
  }

  return (
    <main
      className={`${vazirmatn.className} min-h-screen bg-slate-950 text-slate-100 dark-autofill`}
      dir="rtl"
    >
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/95 p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-200">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">حذف کاربر</h3>
                <p className="text-sm text-slate-400">
                  این عملیات قابل بازگشت نیست.
                </p>
              </div>
            </div>
            <div className="mt-5 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
              آیا از حذف کاربر{' '}
              <span className="font-semibold text-slate-100">
                {deleteTarget.displayName || deleteTarget.username}
              </span>{' '}
              مطمئن هستید؟
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-2 text-sm text-slate-200 transition hover:border-slate-500"
              >
                انصراف
              </button>
              <button
                type="button"
                disabled={actionLoadingId === deleteTarget._id}
                onClick={handleDeleteUser}
                className="flex-1 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-sm font-semibold text-rose-100 transition hover:border-rose-400/70 disabled:opacity-50"
              >
                {actionLoadingId === deleteTarget._id
                  ? 'در حال حذف...'
                  : 'تایید حذف'}
              </button>
            </div>
          </div>
        </div>
      )}
      <section className="relative overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0">
          <div className="absolute -top-16 right-20 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-sky-500/15 blur-3xl" />
        </div>

        <div className="container mx-auto px-4 py-14 relative">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-4 max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-200">
                <ShieldCheck className="h-4 w-4" />
                پنل مدیریت سامانه
              </span>
              <h1 className="text-3xl md:text-4xl font-bold">
                نمای کلی عملکرد و عملیات
              </h1>
              <p className="text-slate-300 leading-relaxed">
                این داشبورد برای مانیتورینگ کاربران، سفارش‌ها و سلامت سیستم طراحی شده است. داده‌ها فعلا استاتیک هستند تا ساختار کلی دیده شود.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/panel"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-2 text-sm text-slate-200 transition hover:border-emerald-500/60"
              >
                ورود به پنل کاربر
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/20 px-4 py-2 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-500/30"
              >
                تولید گزارش روزانه
                <FileText className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-10">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {kpis.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">{item.title}</span>
                <span className={`${item.tone}`}>{item.icon}</span>
              </div>
              <p className="mt-4 text-2xl font-bold">{item.value}</p>
              <p className="mt-2 text-sm text-slate-400">
                تغییر هفتگی:
                <span className="mr-2 text-emerald-200">{item.trend}</span>
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-6">
            <div
              id="admin-notifications"
              className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">آخرین سفارش‌ها</h2>
                <Link href="/marketplace" className="text-sm text-slate-400 hover:text-emerald-200">
                  مشاهده همه
                </Link>
              </div>
              <div className="mt-6 space-y-4">
                {recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <p className="text-sm text-slate-400">{order.id}</p>
                      <h3 className="mt-1 text-sm font-semibold">{order.user}</h3>
                    </div>
                    <p className="text-sm text-slate-300">{order.amount}</p>
                    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs ${order.tone}`}>
                      {order.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">کاربران جدید</h2>
                <button
                  type="button"
                  className="text-sm text-slate-400 hover:text-emerald-200"
                >
                  فیلتر پیشرفته
                </button>
              </div>
              <div className="mt-6 space-y-4">
                {recentError && (
                  <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
                    {recentError}
                  </div>
                )}
                {recentLoading && (
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                    در حال دریافت کاربران جدید...
                  </div>
                )}
                {!recentLoading && recentUsers.length === 0 && !recentError && (
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                    کاربر جدیدی ثبت نشده است.
                  </div>
                )}
                {recentUsers.map((user) => (
                  <div
                    key={user._id}
                    className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <h3 className="text-sm font-semibold">
                        {user.displayName || user.username}
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        {formatRelativeTime(user.createdAt)}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-800/70 px-3 py-1 text-xs text-slate-200">
                      {getUserBadge(user.role)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="rounded-xl bg-amber-500/15 p-2 text-amber-200">
                    <Bell className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-xl font-bold">اعلان‌های ادمین</h2>
                    <p className="text-xs text-slate-400">
                      تیکت‌ها و ثبت‌نام‌های باز
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-slate-800 bg-slate-950/60 px-3 py-1 text-xs text-slate-200">
                  {formatNumber(notificationsOpenCount)}
                </span>
              </div>
              <div className="mt-4 space-y-3">
                {notificationsError && (
                  <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
                    {notificationsError}
                  </div>
                )}
                {notificationsLoading && (
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                    در حال دریافت اعلان‌ها...
                  </div>
                )}
                {!notificationsLoading &&
                  notifications.length === 0 &&
                  !notificationsError && (
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                      اعلان جدیدی وجود ندارد.
                    </div>
                  )}
                <div className="max-h-[340px] space-y-3 overflow-y-auto pr-2 themed-scrollbar">
                  {notifications.map((notification) => {
                    const meta = getNotificationMeta(notification);
                    const userLabel =
                      notification.user?.displayName ||
                      notification.user?.username ||
                      notification.user?.email ||
                      'کاربر ناشناس';

                    return (
                      <button
                        key={notification.id}
                        type="button"
                        onClick={() => handleNotificationClick(notification)}
                        className="w-full rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-right transition hover:border-emerald-500/40"
                      >
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span>{userLabel}</span>
                          <span className={`rounded-full border px-2 py-1 text-[11px] ${meta.tone}`}>
                            {meta.title}
                          </span>
                        </div>
                        <p className="mt-2 text-sm font-semibold text-slate-100">
                          {meta.detail}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {formatRelativeTime(notification.createdAt)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>


          </aside>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_1.4fr]">
          <div
            id="admin-role-management"
            className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">تیکت‌های پشتیبانی</h2>
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-950/60 px-3 py-1 text-xs text-slate-300">
                <MessageSquare className="h-4 w-4" />
                مدیریت مکاتبات
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {ticketsError && (
                <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
                  {ticketsError}
                </div>
              )}
              {ticketsLoading && (
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                  در حال دریافت تیکت‌ها...
                </div>
              )}
              {!ticketsLoading && tickets.length === 0 && !ticketsError && (
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                  تیکتی ثبت نشده است.
                </div>
              )}
              <div className="max-h-[420px] space-y-3 overflow-y-auto pr-2 themed-scrollbar">
                {tickets.map((ticket) => {
                  const statusMeta = getTicketStatus(ticket.status);
                  const isActive = selectedTicketId === ticket.id;
                  const userLabel =
                    ticket.user?.displayName ||
                    ticket.user?.username ||
                    ticket.name ||
                    'کاربر ناشناس';

                  return (
                    <button
                      key={ticket.id}
                      type="button"
                      onClick={() => setSelectedTicketId(ticket.id)}
                      className={`w-full rounded-2xl border p-4 text-right transition ${
                        isActive
                          ? 'border-emerald-500/50 bg-emerald-500/10'
                          : 'border-slate-800 bg-slate-950/60 hover:border-emerald-500/30'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>{userLabel}</span>
                        <span className={`rounded-full px-3 py-1 ${statusMeta.tone}`}>
                          {statusMeta.label}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-slate-100">
                        {ticket.subject}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        آخرین پیام: {formatRelativeTime(ticket.lastMessageAt)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">جزئیات تیکت</h2>
                <p className="mt-1 text-sm text-slate-400">
                  پاسخ را اینجا ارسال کنید.
                </p>
              </div>
              {selectedTicket?.status && (
                <span className={`rounded-full px-3 py-1 text-xs ${getTicketStatus(selectedTicket.status).tone}`}>
                  {getTicketStatus(selectedTicket.status).label}
                </span>
              )}
            </div>

            {ticketError && (
              <div className="mt-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
                {ticketError}
              </div>
            )}

            {ticketLoading && (
              <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                در حال دریافت جزئیات تیکت...
              </div>
            )}

            {!ticketLoading && !selectedTicket && (
              <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                یک تیکت را از لیست انتخاب کنید.
              </div>
            )}

            {!ticketLoading && selectedTicket && (
              <>
                <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                  <p className="font-semibold text-slate-100">
                    {selectedTicket.subject}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    ارسال‌کننده:{' '}
                    {selectedTicket.user?.displayName ||
                      selectedTicket.user?.username ||
                      selectedTicket.name ||
                      'کاربر ناشناس'}
                  </p>
                  {(selectedTicket.user?.email || selectedTicket.email || selectedTicket.user?.userCode) && (
                    <p className="mt-1 text-xs text-slate-400">
                      <span>{selectedTicket.user?.email || selectedTicket.email}</span>
                      {selectedTicket.user?.userCode && (
                        <span className="mr-2">| کد: {selectedTicket.user.userCode}</span>
                      )}
                    </p>
                  )}
                </div>

                <div className="mt-4 max-h-[320px] space-y-3 overflow-y-auto pr-2 themed-scrollbar">
                  {(selectedTicket.messages || []).map((message, index) => {
                    const isSupport = message.sender === 'SUPPORT';
                    return (
                      <div
                        key={`${message.createdAt || index}-${index}`}
                        className={`rounded-2xl border px-4 py-3 text-sm ${
                          isSupport
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100'
                            : 'border-slate-800 bg-slate-950/60 text-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span>{isSupport ? 'پشتیبانی' : 'کاربر'}</span>
                          <span>{formatRelativeTime(message.createdAt)}</span>
                        </div>
                        <p className="mt-2 leading-relaxed text-slate-200">
                          {message.body}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                  <label className="text-xs text-slate-400">پاسخ شما</label>
                  <textarea
                    rows={4}
                    value={replyMessage}
                    onChange={(event) => setReplyMessage(event.target.value)}
                    placeholder="پاسخ خود را بنویسید..."
                    className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
                  />
                  {(replyStatus.error || replyStatus.success) && (
                    <div
                      className={`mt-3 rounded-xl border px-4 py-3 text-xs ${
                        replyStatus.error
                          ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                          : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                      }`}
                    >
                      {replyStatus.error || replyStatus.success}
                    </div>
                  )}
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      disabled={replyStatus.loading}
                      onClick={handleReply}
                      className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-100 transition hover:border-emerald-400/70 disabled:opacity-50"
                    >
                      <Send className="h-4 w-4" />
                      {replyStatus.loading ? 'در حال ارسال...' : 'ارسال پاسخ'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">ثبت تورنمنت جدید</h2>
                <p className="mt-1 text-sm text-slate-400">
                  اطلاعات لازم برای ساخت تورنمنت را تکمیل کنید.
                </p>
              </div>
              <Trophy className="h-6 w-6 text-emerald-300" />
            </div>

            <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={handleTournamentSubmit}>
              <div className="sm:col-span-2">
                <label className="text-xs text-slate-400">عنوان تورنمنت</label>
                <input
                  type="text"
                  value={tournamentForm.title}
                  onChange={(event) =>
                    setTournamentForm((prev) => ({
                      ...prev,
                      title: event.target.value,
                    }))
                  }
                  placeholder="مثال: جام نخبگان کالاف"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400">بازی</label>
                <select
                  value={tournamentForm.game}
                  onChange={(event) =>
                    setTournamentForm((prev) => ({
                      ...prev,
                      game: event.target.value,
                    }))
                  }
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
                >
                  {tournamentGames.map((game) => (
                    <option key={game} value={game}>
                      {game}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400">فرمت</label>
                <input
                  type="text"
                  value={tournamentForm.format}
                  onChange={(event) =>
                    setTournamentForm((prev) => ({
                      ...prev,
                      format: event.target.value,
                    }))
                  }
                  placeholder="مثال: تیمی - ۵v۵"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400">نوع ورودی</label>
                <select
                  value={tournamentForm.entryType}
                  onChange={(event) =>
                    setTournamentForm((prev) => ({
                      ...prev,
                      entryType: event.target.value,
                      entryFee: event.target.value === 'FREE' ? '0' : prev.entryFee,
                    }))
                  }
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
                >
                  <option value="PAID">پولی</option>
                  <option value="FREE">رایگان</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400">مبلغ ورودی (تومان)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatNumericInput(tournamentForm.entryFee)}
                  disabled={tournamentForm.entryType === 'FREE'}
                  onChange={(event) =>
                    setTournamentForm((prev) => ({
                      ...prev,
                      entryFee: normalizeNumericInput(event.target.value),
                    }))
                  }
                  placeholder="مثال: 120000"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400">نوع جایزه</label>
                <select
                  value={tournamentForm.prizeType}
                  onChange={(event) =>
                    setTournamentForm((prev) => ({
                      ...prev,
                      prizeType: event.target.value,
                    }))
                  }
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
                >
                  <option value="CASH">پول</option>
                  <option value="SCORE">امتیاز</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400">تعداد نفرات برنده</label>
                <select
                  value={tournamentForm.winnersCount}
                  onChange={(event) =>
                    setTournamentForm((prev) => ({
                      ...prev,
                      winnersCount: event.target.value,
                    }))
                  }
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
                >
                  <option value="1">نفر اول</option>
                  <option value="2">نفر اول و دوم</option>
                  <option value="3">نفر اول تا سوم</option>
                </select>
              </div>

              <div className="sm:col-span-2 grid gap-3 sm:grid-cols-3">
                {[1, 2, 3].map((place) => (
                  <div key={place} className={place > Number(tournamentForm.winnersCount) ? 'opacity-60' : ''}>
                    <label className="text-xs text-slate-400">
                      جایزه نفر {place} ({tournamentForm.prizeType === 'SCORE' ? 'امتیاز' : 'تومان'})
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formatNumericInput(tournamentForm.prizes[place])}
                      disabled={place > Number(tournamentForm.winnersCount)}
                      onChange={(event) =>
                        setTournamentForm((prev) => ({
                          ...prev,
                          prizes: {
                            ...prev.prizes,
                            [place]: normalizeNumericInput(event.target.value),
                          },
                        }))
                      }
                      placeholder={place === 1 ? 'مثال: 100000' : 'مثال: 50000'}
                      className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                    />
                  </div>
                ))}
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs text-slate-400">توضیح جایزه (اختیاری)</label>
                <input
                  type="text"
                  value={tournamentForm.prize}
                  onChange={(event) =>
                    setTournamentForm((prev) => ({
                      ...prev,
                      prize: event.target.value,
                    }))
                  }
                  placeholder="مثال: جوایز ویژه + مدال"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400">زمان شروع</label>
                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="datetime-local"
                    value={tournamentForm.startAt}
                    onChange={(event) =>
                      setTournamentForm((prev) => ({
                        ...prev,
                        startAt: event.target.value,
                      }))
                    }
                    className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-10 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400">ظرفیت</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatNumericInput(tournamentForm.slots)}
                  onChange={(event) =>
                    setTournamentForm((prev) => ({
                      ...prev,
                      slots: normalizeNumericInput(event.target.value),
                    }))
                  }
                  placeholder="مثال: 32"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400">سطح</label>
                <select
                  value={tournamentForm.level}
                  onChange={(event) =>
                    setTournamentForm((prev) => ({
                      ...prev,
                      level: event.target.value,
                    }))
                  }
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
                >
                  {tournamentLevels.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400">برگزارکننده</label>
                <input
                  type="text"
                  value={tournamentForm.organizer}
                  onChange={(event) =>
                    setTournamentForm((prev) => ({
                      ...prev,
                      organizer: event.target.value,
                    }))
                  }
                  placeholder="مثال: GameArena"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400">وضعیت</label>
                <select
                  value={tournamentForm.status}
                  onChange={(event) =>
                    setTournamentForm((prev) => ({
                      ...prev,
                      status: event.target.value,
                    }))
                  }
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
                >
                  <option value="OPEN">ثبت‌نام باز</option>
                  <option value="CLOSED">تکمیل ظرفیت</option>
                  <option value="DRAFT">پیش‌نویس</option>
                  <option value="ARCHIVED">آرشیو شده</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs text-slate-400">توضیحات</label>
                <textarea
                  rows={3}
                  value={tournamentForm.description}
                  onChange={(event) =>
                    setTournamentForm((prev) => ({
                      ...prev,
                      description: event.target.value,
                    }))
                  }
                  placeholder="توضیحات تکمیلی برای کاربران"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
                />
              </div>

              {(tournamentStatus.error || tournamentStatus.success) && (
                <div
                  className={`sm:col-span-2 rounded-xl border px-4 py-3 text-sm ${
                    tournamentStatus.error
                      ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                      : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  }`}
                >
                  {tournamentStatus.error || tournamentStatus.success}
                </div>
              )}

              <div className="sm:col-span-2 flex flex-col gap-2 sm:flex-row">
                <button
                  type="submit"
                  disabled={tournamentStatus.loading}
                  className="flex-1 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-100 transition hover:border-emerald-400/70 disabled:opacity-50"
                >
                  {tournamentStatus.loading
                    ? 'در حال ثبت...'
                    : editingTournamentId
                      ? 'ذخیره تغییرات'
                      : 'ثبت تورنمنت'}
                </button>
                {editingTournamentId && (
                  <button
                    type="button"
                    onClick={handleTournamentFormReset}
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500"
                  >
                    انصراف از ویرایش
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">تورنمنت‌های ثبت‌شده</h2>
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-950/60 px-3 py-1 text-xs text-slate-300">
                <ClipboardList className="h-4 w-4" />
                {tournaments.length} مورد
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {tournamentsError && (
                <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
                  {tournamentsError}
                </div>
              )}
              {tournamentsLoading && (
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                  در حال دریافت تورنمنت‌ها...
                </div>
              )}
              {!tournamentsLoading && tournaments.length === 0 && !tournamentsError && (
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                  تورنمنتی ثبت نشده است.
                </div>
              )}
              <div className="max-h-[420px] space-y-3 overflow-y-auto pr-2 themed-scrollbar">
                {tournaments.map((tournament) => {
                  const statusMeta = getTournamentStatusMeta(tournament.status);
                  const isSelected = selectedTournamentId === tournament.id;
                  return (
                    <div
                      key={tournament.id}
                      className={`rounded-2xl border p-4 ${
                        isSelected
                          ? 'border-emerald-500/50 bg-emerald-500/10'
                          : 'border-slate-800 bg-slate-950/60'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>{tournament.game}</span>
                        <span className={`rounded-full px-3 py-1 ${statusMeta.tone}`}>
                          {statusMeta.label}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-slate-100">
                        {tournament.title}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                        <span>
                          ظرفیت: {tournament.filled}/{tournament.slots}
                        </span>
                        <span>
                          {new Date(tournament.startAt).toLocaleString('fa-IR')}
                        </span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setSelectedTournamentId(tournament.id)}
                          className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-emerald-100 transition hover:border-emerald-400/70"
                        >
                          مشاهده درخواست‌ها
                        </button>
                        {tournament.status !== 'ARCHIVED' && (
                          <button
                            type="button"
                            onClick={() => handleTournamentEditStart(tournament)}
                            className="rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 text-slate-200 transition hover:border-slate-500"
                          >
                            ویرایش
                          </button>
                        )}
                        {tournament.status !== 'ARCHIVED' && (
                          <button
                            type="button"
                            disabled={archiveActionId === tournament.id}
                            onClick={() => handleTournamentArchive(tournament.id)}
                            className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-rose-200 transition hover:border-rose-400/70 disabled:opacity-50"
                          >
                            حذف از لیست کاربران
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">درخواست‌های تورنمنت</h2>
                <p className="mt-1 text-sm text-slate-400">
                  درخواست‌های کاربران برای تورنمنت انتخابی را مدیریت کنید.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-950/60 px-3 py-1 text-xs text-slate-300">
                <ClipboardList className="h-4 w-4" />
                {registrations.length} درخواست
              </span>
            </div>

            {!selectedTournamentId && (
              <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                یک تورنمنت را از لیست انتخاب کنید.
              </div>
            )}

            {registrationsError && (
              <div className="mt-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
                {registrationsError}
              </div>
            )}
            {registrationsLoading && (
              <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                در حال دریافت درخواست‌ها...
              </div>
            )}
            {!registrationsLoading &&
              selectedTournamentId &&
              registrations.length === 0 &&
              !registrationsError && (
                <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                  درخواستی برای این تورنمنت ثبت نشده است.
                </div>
              )}

            <div className="mt-4 max-h-[420px] space-y-3 overflow-y-auto pr-2 themed-scrollbar">
              {registrations.map((registration) => {
                const statusMeta = getRegistrationStatusMeta(registration.status);
                const isActionLoading = registrationActionId === registration.id;
                const selectedTournament = tournaments.find(
                  (item) => item.id === selectedTournamentId,
                );
                const isArchived = selectedTournament?.status === 'ARCHIVED';
                const isApproved = registration.status === 'APPROVED';
                return (
                  <div
                    key={registration.id}
                    className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>
                        {registration.user?.displayName ||
                          registration.user?.username ||
                          'کاربر'}
                      </span>
                      <span className={`rounded-full px-3 py-1 ${statusMeta.tone}`}>
                        {statusMeta.label}
                      </span>
                    </div>
                    <div className="mt-2 text-sm text-slate-100">
                      <p className="font-semibold">{registration.teamName}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        آی‌دی بازی: {registration.gameId}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        تماس: {registration.phoneNumber}
                      </p>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span>ورودی: {formatCurrency(registration.entryFee)} تومان</span>
                      <span>
                        {formatRelativeTime(registration.createdAt)}
                      </span>
                    </div>
                    {!isArchived && !isApproved && (
                      <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        <button
                          type="button"
                          disabled={isActionLoading}
                          onClick={() =>
                            handleRegistrationStatus(registration.id, 'APPROVED')
                          }
                          className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-emerald-100 transition hover:border-emerald-400/70 disabled:opacity-50"
                        >
                          تایید
                        </button>
                        <button
                          type="button"
                          disabled={isActionLoading}
                          onClick={async () => {
                            await handleRegistrationStatus(
                              registration.id,
                              'REJECTED',
                            );
                            setRegistrations((prev) =>
                              prev.filter((item) => item.id !== registration.id),
                            );
                          }}
                          className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-rose-200 transition hover:border-rose-400/70 disabled:opacity-50"
                        >
                          حذف از تورنمنت
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-bold">همه کاربران</h2>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                مجموع کاربران:
                <span className="text-slate-200">{totalUsers}</span>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div className="flex-1">
                <label className="text-xs text-slate-400">جستجو با کد کاربر</label>
                <input
                  type="text"
                  value={userCodeQuery}
                  onChange={(event) => setUserCodeQuery(event.target.value)}
                  placeholder="مثلا: U12AB34CD"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fetchUsers()}
                  className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100 transition hover:border-emerald-400/70"
                >
                  جستجو
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserCodeQuery('');
                    fetchUsers('');
                  }}
                  className="rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-3 text-sm text-slate-200 transition hover:border-slate-500"
                >
                  پاک کردن
                </button>
              </div>
            </div>
            {usersError && (
              <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                {usersError}
              </div>
            )}
            {(walletActionError || walletActionSuccess) && (
              <div
                className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
                  walletActionError
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                    : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                }`}
              >
                {walletActionError || walletActionSuccess}
              </div>
            )}
            {(scoreActionError || scoreActionSuccess) && (
              <div
                className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
                  scoreActionError
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                    : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                }`}
              >
                {scoreActionError || scoreActionSuccess}
              </div>
            )}
            <div className="mt-6 max-h-[520px] space-y-4 overflow-y-auto pr-2 themed-scrollbar">
              {usersLoading && (
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                  در حال دریافت کاربران...
                </div>
              )}
              {!usersLoading && users.length === 0 && (
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                  کاربری یافت نشد.
                </div>
              )}
              {users.map((user) => {
                const isTargetSuperAdmin = user.role === 'SUPER_ADMIN';
                const isTargetAdmin = user.role === 'ADMIN';
                const roleLabel = isTargetSuperAdmin
                  ? 'سوپر ادمین'
                  : isTargetAdmin
                    ? 'ادمین'
                    : 'کاربر';
                const canModerate =
                  user.role === 'USER' || (isSuperAdmin && isTargetAdmin);
                const canChangeRole = isSuperAdmin && !isTargetSuperAdmin;
                const scores = user.scores || {};
                const totalScore = Number(scores.total ?? 0);

                return (
                  <div
                    key={user._id}
                    className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-slate-400">
                        کد کاربر: {user.userCode || user._id}
                      </p>
                      <h3 className="text-xs font-semibold">
                        {user.displayName || user.username}
                      </h3>
                      <p className="text-xs text-slate-400">{user.email}</p>
                      <p className="text-xs text-slate-400">
                        کیف پول: {formatCurrency(user.wallet?.balance)} تومان
                      </p>
                      <p className="text-xs text-slate-400">
                        امتیاز کل: {formatNumber(totalScore)}
                      </p>
                      <div className="flex flex-wrap gap-2 text-[11px] text-slate-400">
                        {scoreOptions.map((option) => (
                          <span
                            key={`${user._id}-${option.key}`}
                            className="rounded-full border border-slate-800 bg-slate-900/60 px-2 py-1"
                          >
                            {option.label}: {formatNumber(scores?.[option.key] ?? 0)}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full border border-slate-700 px-3 py-1 text-slate-200">
                        نقش: {roleLabel}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 ${
                          user.isBanned
                            ? 'bg-amber-500/15 text-amber-200'
                            : 'bg-emerald-500/15 text-emerald-200'
                        }`}
                      >
                        {user.isBanned ? 'بن شده' : 'فعال'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={
                          actionLoadingId === user._id || !canModerate
                        }
                        onClick={() => handleBanToggle(user)}
                        className="rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 text-xs text-slate-200 transition hover:border-amber-400/60 disabled:opacity-50"
                      >
                        {user.isBanned ? 'رفع بن' : 'بن کردن'}
                      </button>
                      <button
                        type="button"
                        disabled={
                          actionLoadingId === user._id || !canModerate
                        }
                        onClick={() => setDeleteTarget(user)}
                        className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200 transition hover:border-rose-400/70 disabled:opacity-50"
                      >
                        حذف از سایت
                      </button>
                      {canChangeRole && (
                        <button
                          type="button"
                          disabled={roleActionId === user._id}
                          onClick={() => handleRoleToggle(user)}
                          className="rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 text-xs text-slate-200 transition hover:border-emerald-400/70 disabled:opacity-50"
                        >
                          {roleActionId === user._id
                            ? 'در حال تغییر نقش...'
                            : user.role === 'ADMIN'
                              ? 'تبدیل به کاربر'
                              : 'ارتقا به ادمین'}
                        </button>
                      )}
                      {isSuperAdmin && !isTargetSuperAdmin && (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={formatNumericInput(
                              walletCreditAmount[user._id] ?? '',
                            )}
                            onChange={(event) =>
                              setWalletCreditAmount((prev) => ({
                                ...prev,
                                [user._id]: normalizeNumericInput(event.target.value, {
                                  allowNegative: true,
                                }),
                              }))
                            }
                            placeholder="مبلغ (مثبت/منفی)"
                            className="w-28 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs text-slate-100 outline-none transition focus:border-emerald-500"
                          />
                          <button
                            type="button"
                            disabled={walletActionId === user._id}
                            onClick={() => handleWalletCredit(user)}
                            className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200 transition hover:border-emerald-400/70 disabled:opacity-50"
                          >
                            {walletActionId === user._id
                              ? 'در حال بروزرسانی...'
                              : 'بروزرسانی کیف پول'}
                          </button>
                        </div>
                      )}
                      {isAdmin && (
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={scoreGame[user._id] ?? scoreOptions[0].key}
                            onChange={(event) =>
                              setScoreGame((prev) => ({
                                ...prev,
                                [user._id]: event.target.value,
                              }))
                            }
                            className="rounded-lg border border-slate-800 bg-slate-900/60 px-2 py-2 text-xs text-slate-100 outline-none transition focus:border-emerald-500"
                          >
                            {scoreOptions.map((option) => (
                              <option key={option.key} value={option.key}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={formatNumericInput(scoreDelta[user._id] ?? '')}
                            onChange={(event) =>
                              setScoreDelta((prev) => ({
                                ...prev,
                                [user._id]: normalizeNumericInput(event.target.value, {
                                  allowNegative: true,
                                }),
                              }))
                            }
                            placeholder="مثلا +۱۰ یا -۵"
                            className="w-28 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs text-slate-100 outline-none transition focus:border-emerald-500"
                          />
                          <button
                            type="button"
                            disabled={scoreActionId === user._id}
                            onClick={() => handleScoreUpdate(user)}
                            className="rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-xs text-sky-200 transition hover:border-sky-400/70 disabled:opacity-50"
                          >
                            {scoreActionId === user._id
                              ? 'در حال ثبت...'
                              : 'ثبت امتیاز'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {isSuperAdmin && (
            <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">شورتکات ادمین‌ها</h2>
                <span className="text-xs text-slate-400">
                  {adminShortcuts.length} نفر
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-400">
                دسترسی سریع برای مدیریت ادمین‌ها.
              </p>
              <div className="mt-5 space-y-3">
                {adminShortcuts.length === 0 && (
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                    ادمینی برای نمایش وجود ندارد.
                  </div>
                )}
                {adminShortcuts.map((admin) => (
                  <button
                    key={admin._id}
                    type="button"
                    onClick={() => handleAdminShortcut(admin)}
                    className="flex w-full items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 transition hover:border-emerald-400/60"
                  >
                    <div className="text-right">
                      <p className="font-semibold">
                        {admin.displayName || admin.username}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {admin.userCode || admin._id}
                      </p>
                    </div>
                    <span className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-200">
                      {admin.role === 'SUPER_ADMIN' ? 'سوپر ادمین' : 'ادمین'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">ساخت کد شارژ</h2>
              <span className="text-xs text-slate-400">برای شارژ کیف پول</span>
            </div>
            <p className="mt-2 text-sm text-slate-400">
              مبلغ، تعداد استفاده و مدت اعتبار را تعیین کنید.
            </p>
            <form className="mt-6 space-y-4" onSubmit={handleRechargeCreate}>
              <div>
                <label className="text-sm text-slate-400">کد شارژ (اختیاری)</label>
                <input
                  type="text"
                  value={rechargeForm.code}
                  onChange={(event) =>
                    setRechargeForm((prev) => ({
                      ...prev,
                      code: event.target.value.toUpperCase(),
                    }))
                  }
                  placeholder="مثلا: RC100K"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-sm text-slate-400">مبلغ (تومان)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatNumericInput(rechargeForm.amount)}
                  onChange={(event) =>
                    setRechargeForm((prev) => ({
                      ...prev,
                      amount: normalizeNumericInput(event.target.value),
                    }))
                  }
                  placeholder="مثلا: 100000"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm text-slate-400">تعداد دفعات استفاده</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={formatNumericInput(rechargeForm.maxUses)}
                    onChange={(event) =>
                      setRechargeForm((prev) => ({
                        ...prev,
                        maxUses: normalizeNumericInput(event.target.value),
                      }))
                    }
                    placeholder="مثلا: 10"
                    className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-400">
                    مدت اعتبار (روز)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={formatNumericInput(rechargeForm.expiresInDays)}
                    onChange={(event) =>
                      setRechargeForm((prev) => ({
                        ...prev,
                        expiresInDays: normalizeNumericInput(event.target.value),
                      }))
                    }
                    placeholder="مثلا: 30"
                    className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                  />
                </div>
              </div>
              {(rechargeStatus.error || rechargeStatus.success) && (
                <div
                  className={`rounded-xl border px-4 py-3 text-sm ${
                    rechargeStatus.error
                      ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                      : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  }`}
                >
                  {rechargeStatus.error || rechargeStatus.success}
                </div>
              )}
              <button
                type="submit"
                disabled={rechargeStatus.loading}
                className="w-full rounded-xl bg-emerald-500/20 px-4 py-3 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-500/30 disabled:opacity-50"
              >
                {rechargeStatus.loading ? 'در حال ساخت...' : 'ساخت کد شارژ'}
              </button>
            </form>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">لیست کدهای شارژ</h2>
              <button
                type="button"
                onClick={fetchRechargeCodes}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 text-xs text-slate-200 transition hover:border-emerald-400/70"
              >
                بروزرسانی
              </button>
            </div>
            <p className="mt-2 text-sm text-slate-400">
              وضعیت اعتبار، تعداد استفاده و مبلغ هر کد را ببینید یا حذف کنید.
            </p>
            {rechargeCodesError && (
              <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                {rechargeCodesError}
              </div>
            )}
            <div className="mt-5 space-y-3 max-h-[360px] overflow-y-auto pr-1 themed-scrollbar">
              {rechargeCodesLoading && (
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                  در حال دریافت کدها...
                </div>
              )}
              {!rechargeCodesLoading && rechargeCodes.length === 0 && (
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                  کدی برای نمایش وجود ندارد.
                </div>
              )}
              {rechargeCodes.map((item) => {
                const remainingDays = getRemainingDays(item.expiresAt);
                const isExpired =
                  typeof remainingDays === 'number' && remainingDays <= 0;
                const isMaxed =
                  Number(item.usedCount || 0) >= Number(item.maxUses || 0);
                const statusLabel = isExpired
                  ? 'منقضی شده'
                  : isMaxed
                    ? 'تکمیل ظرفیت'
                    : 'فعال';
                const statusTone = isExpired
                  ? 'bg-rose-500/15 text-rose-200'
                  : isMaxed
                    ? 'bg-amber-500/15 text-amber-200'
                    : 'bg-emerald-500/15 text-emerald-200';

                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold">{item.code}</span>
                        <span className={`rounded-full px-3 py-1 text-xs ${statusTone}`}>
                          {statusLabel}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400">
                        مبلغ: {formatCurrency(item.amount)} تومان
                      </div>
                      <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                        <span>
                          استفاده شده: {formatNumber(item.usedCount)} از {formatNumber(item.maxUses)}
                        </span>
                        <span>
                          مهلت: {remainingDays == null ? 'نامحدود' : `${formatNumber(Math.max(remainingDays, 0))} روز`}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={rechargeDeleteId === item.id}
                      onClick={() => handleRechargeDelete(item)}
                      className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200 transition hover:border-rose-400/70 disabled:opacity-50"
                    >
                      {rechargeDeleteId === item.id ? 'در حال حذف...' : 'حذف کد'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="text-xl font-bold">افزودن کاربر جدید</h2>
            <p className="mt-2 text-sm text-slate-400">
              ساخت دستی کاربر با امکان تعیین نقش ادمین.
            </p>
            <form className="mt-6 space-y-4" onSubmit={handleCreateUser}>
              <div>
                <label className="text-sm text-slate-400">نام کامل</label>
                <input
                  type="text"
                  value={createForm.fullName}
                  onChange={(event) =>
                    setCreateForm((prev) => ({
                      ...prev,
                      fullName: event.target.value,
                    }))
                  }
                  placeholder="مثلا: نیما فرهادی"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-sm text-slate-400">نام کاربری</label>
                <input
                  type="text"
                  value={createForm.username}
                  onChange={(event) =>
                    setCreateForm((prev) => ({
                      ...prev,
                      username: event.target.value,
                    }))
                  }
                  placeholder="username"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-sm text-slate-400">ایمیل</label>
                <input
                  type="email"
                  value={createForm.email}
                  onChange={(event) =>
                    setCreateForm((prev) => ({
                      ...prev,
                      email: event.target.value,
                    }))
                  }
                  placeholder="name@email.com"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-sm text-slate-400">رمز عبور</label>
                <input
                  type="password"
                  value={createForm.password}
                  onChange={(event) =>
                    setCreateForm((prev) => ({
                      ...prev,
                      password: event.target.value,
                    }))
                  }
                  placeholder="حداقل ۸ کاراکتر"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                />
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-300">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    className="h-4 w-4"
                    checked={createForm.isAdmin}
                    disabled={!isSuperAdmin}
                    onChange={(event) =>
                      setCreateForm((prev) => ({
                        ...prev,
                        isAdmin: event.target.checked,
                      }))
                    }
                  />
                  ساخت کاربر به عنوان ادمین
                </label>
              </div>
              {!isSuperAdmin && (
                <p className="text-xs text-slate-400">
                  فقط سوپر ادمین می‌تواند کاربر را ادمین کند.
                </p>
              )}
              {(createStatus.error || createStatus.success) && (
                <div
                  className={`rounded-xl border px-4 py-3 text-sm ${
                    createStatus.error
                      ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                      : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  }`}
                >
                  {createStatus.error || createStatus.success}
                </div>
              )}
              <button
                type="submit"
                disabled={createStatus.loading}
                className="w-full rounded-xl bg-emerald-500/20 px-4 py-3 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-500/30 disabled:opacity-50"
              >
                {createStatus.loading ? 'در حال ایجاد...' : 'ایجاد کاربر'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}






