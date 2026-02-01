"use client";

import React from "react";
import {
  ShieldCheck,
  Users,
  Sparkles,
  Trophy,
  HeartHandshake,
  Rocket,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "../../context/AuthContext";

const highlights = [
  {
    title: "ماموریت ما",
    desc:
      "ساختن امن‌ترین و هیجان‌انگیزترین فضای معامله و رقابت برای گیمرها؛ جایی که مهارت و اعتماد، حرف اول را می‌زند.",
    icon: <Rocket className="h-6 w-6" />,
  },
  {
    title: "چشم‌انداز",
    desc:
      "تبدیل شدن به مرجع اول بازار و تورنمنت‌های آنلاین در ایران با تجربه‌ای روان، شفاف و عادلانه برای همه کاربران.",
    icon: <Sparkles className="h-6 w-6" />,
  },
  {
    title: "ارزش‌ها",
    desc:
      "شفافیت، امنیت مالی، احترام به جامعه گیمرها و توسعه پایدار در کنار نوآوری مداوم.",
    icon: <HeartHandshake className="h-6 w-6" />,
  },
];

const values = [
  {
    title: "امنیت و اعتماد",
    desc:
      "پرداخت‌های امن و فرآیندهای تایید چندمرحله‌ای برای حفاظت از خریدار و فروشنده.",
    icon: <ShieldCheck className="h-5 w-5" />,
  },
  {
    title: "جامعه‌محور",
    desc:
      "تصمیم‌ها و قابلیت‌های جدید بر اساس بازخورد کاربران فعال و انجمن گیمرها طراحی می‌شود.",
    icon: <Users className="h-5 w-5" />,
  },
  {
    title: "رقابت سالم",
    desc:
      "تورنمنت‌های شفاف با قوانین مشخص و داوری دقیق برای تجربه‌ای منصفانه.",
    icon: <Trophy className="h-5 w-5" />,
  },
];

const timeline = [
  {
    year: "۱۳۹۹",
    title: "ایده‌پردازی و تحقیق",
    desc:
      "بررسی نیازهای گیمرها و بازار خرید و فروش اکانت در ایران، با تمرکز بر امنیت.",
  },
  {
    year: "۱۴۰۰",
    title: "راه‌اندازی نسخه اولیه",
    desc:
      "عرضه اولین نسخه گیم‌آرنا و جذب جامعه اولیه کاربران از میان تیم‌ها و کلن‌ها.",
  },
  {
    year: "۱۴۰۲",
    title: "گسترش تورنمنت‌ها",
    desc:
      "اضافه شدن ابزارهای داوری، ثبت‌نام تیمی و تقویم مسابقات.",
  },
  {
    year: "۱۴۰۴",
    title: "بازارچه حرفه‌ای",
    desc:
      "بهبود تجربه خرید و فروش با سیستم امتیازدهی و خدمات پشتیبانی سریع.",
  },
];

const stats = [
  { label: "کاربر فعال ماهانه", value: "۸۵٬۰۰۰+" },
  { label: "معامله موفق", value: "۱۲٬۰۰۰+" },
  { label: "تورنمنت برگزار شده", value: "۵۴۰+" },
  { label: "ساعات پشتیبانی", value: "۲۴/۷" },
];

const team = [
  {
    name: "مریم شایان",
    role: "مدیر محصول",
    city: "تهران",
  },
  {
    name: "امیرحسین پارسا",
    role: "رهبر فنی",
    city: "اصفهان",
  },
  {
    name: "آوا راد",
    role: "سرپرست جامعه کاربران",
    city: "شیراز",
  },
  {
    name: "نیما فدوی",
    role: "مسئول تورنمنت‌ها",
    city: "مشهد",
  },
];

const principles = [
  "احترام به حقوق بازیکنان و تیم‌ها",
  "شفافیت کامل در قوانین و تسویه‌ها",
  "پشتیبانی سریع و مسئولانه",
  "نوآوری مستمر در تجربه کاربری",
];

export default function AboutPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <section className="relative overflow-hidden border-b border-gray-800">
        <div className="absolute inset-0">
          <div className="absolute -top-24 left-10 h-72 w-72 rounded-full bg-purple-600/20 blur-3xl" />
          <div className="absolute top-40 right-0 h-80 w-80 rounded-full bg-pink-500/20 blur-3xl" />
          <div className="absolute bottom-0 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl" />
        </div>

        <div className="container mx-auto px-4 py-20 relative">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-2 text-sm text-purple-200">
              <CheckCircle2 className="h-4 w-4" />
              داستان گیم‌آرنا
            </span>
            <h1 className="mt-6 text-4xl md:text-5xl font-bold leading-tight">
              درباره ما
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
                تجربه‌ای امن برای گیمرهای حرفه‌ای
              </span>
            </h1>
            <p className="mt-6 text-lg text-gray-300 leading-relaxed">
              گیم‌آرنا یک پلتفرم جامع برای خرید و فروش اکانت، برگزاری تورنمنت‌های
              رقابتی و ایجاد ارتباط پایدار میان گیمرهاست. ما اینجا هستیم تا
              معامله‌ها را مطمئن‌تر و رقابت‌ها را هیجان‌انگیزتر کنیم.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Link
                href="/marketplace"
                className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 font-semibold transition hover:from-purple-500 hover:to-pink-500"
              >
                ورود به مارکت‌پلیس
              </Link>
              <Link
                href="/support"
                className="inline-flex items-center justify-center rounded-lg border border-gray-700 px-6 py-3 font-semibold text-gray-200 transition hover:border-purple-500 hover:text-white"
              >
                ارتباط با پشتیبانی
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-b from-gray-950 to-gray-900">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-6">
            {highlights.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-gray-800 bg-gray-900/60 p-6 shadow-lg"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-pink-500">
                  {item.icon}
                </div>
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <p className="mt-3 text-gray-300 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4 grid lg:grid-cols-[1.2fr_1fr] gap-10 items-center">
          <div>
            <h2 className="text-3xl font-bold">چرا گیم‌آرنا؟</h2>
            <p className="mt-4 text-gray-300 leading-relaxed">
              ما با ترکیب تکنولوژی، تجربه تیمی و شناخت عمیق از جامعه بازی،
              فرآیندهای خرید و فروش را ساده و قابل اعتماد کرده‌ایم. هدف ما ایجاد
              فضایی است که کاربران احساس امنیت کنند و با خیال راحت به رقابت
              بپردازند.
            </p>
            <div className="mt-8 grid sm:grid-cols-2 gap-4">
              {values.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-gray-800 bg-gray-900/50 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-300">
                      {item.icon}
                    </div>
                    <h3 className="font-semibold">{item.title}</h3>
                  </div>
                  <p className="mt-3 text-sm text-gray-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 p-8 shadow-2xl">
            <h3 className="text-2xl font-semibold">آمار کلیدی</h3>
            <p className="mt-3 text-gray-400">
              رشد ما نتیجه اعتماد کاربران و تمرکز بر کیفیت خدمات است.
            </p>
            <div className="mt-6 grid gap-4">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-center justify-between rounded-xl border border-gray-800 bg-gray-900/60 px-4 py-3"
                >
                  <span className="text-gray-400 text-sm">{stat.label}</span>
                  <span className="text-lg font-semibold text-purple-300">
                    {stat.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-900/60">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <h2 className="text-3xl font-bold">مسیر رشد ما</h2>
              <p className="mt-4 text-gray-300 max-w-2xl">
                مسیر گیم‌آرنا با تمرکز بر نیازهای واقعی جامعه بازی شکل گرفته و
                هر سال با قابلیت‌های جدید توسعه یافته است.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 text-sm text-purple-300">
              <MapPin className="h-4 w-4" />
              جامعه گیمرهای ایران
            </span>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-4">
            {timeline.map((item) => (
              <div
                key={item.year}
                className="rounded-2xl border border-gray-800 bg-gray-950/70 p-6"
              >
                <span className="text-sm text-purple-300">{item.year}</span>
                <h3 className="mt-3 text-lg font-semibold">{item.title}</h3>
                <p className="mt-3 text-sm text-gray-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-[1fr_1.2fr] gap-10 items-start">
            <div className="rounded-3xl border border-gray-800 bg-gradient-to-br from-gray-900 to-gray-950 p-8">
              <h2 className="text-2xl font-bold">اصول کاری ما</h2>
              <p className="mt-4 text-gray-300 leading-relaxed">
                استانداردهای ما تنها روی کاغذ نیستند؛ هر تصمیم، هر محصول و هر
                تجربه جدید با این اصول سنجیده می‌شود.
              </p>
              <ul className="mt-6 space-y-3 text-gray-200">
                {principles.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-1 h-2 w-2 rounded-full bg-purple-400" />
                    <span className="text-sm leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-3xl font-bold">تیم ما</h2>
              <p className="mt-4 text-gray-300">
                تیم گیم‌آرنا ترکیبی از گیمرهای حرفه‌ای، متخصصان فنی و مدیران
                محصول است که با یک هدف مشترک حرکت می‌کنند.
              </p>
              <div className="mt-6 grid sm:grid-cols-2 gap-4">
                {team.map((member) => (
                  <div
                    key={member.name}
                    className="rounded-2xl border border-gray-800 bg-gray-900/60 p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold">{member.name}</h3>
                        <p className="text-sm text-purple-300">{member.role}</p>
                      </div>
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-sm font-bold">
                        {member.name.slice(0, 1)}
                      </div>
                    </div>
                    <p className="mt-4 text-xs text-gray-400 flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      {member.city}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {!user && (
        <section className="py-16 bg-gradient-to-r from-purple-900/30 to-pink-900/30">
        <div className="container mx-auto px-4">
          <div className="rounded-3xl border border-purple-500/30 bg-gray-950/60 p-10 text-center">
            <h2 className="text-3xl font-bold">
              آماده‌ای به جمع گیم‌آرنا بپیوندی؟
            </h2>
            <p className="mt-4 text-gray-300">
              همین حالا ثبت‌نام کن و اولین تجربه امن و حرفه‌ای خرید، فروش و
              رقابت را شروع کن.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 font-semibold transition hover:from-purple-500 hover:to-pink-500"
              >
                شروع کنید
              </Link>
              <Link
                href="/rules"
                className="inline-flex items-center justify-center rounded-lg border border-gray-700 px-6 py-3 font-semibold text-gray-200 transition hover:border-purple-500 hover:text-white"
              >
                قوانین پلتفرم
              </Link>
            </div>
          </div>
        </div>
        </section>
      )}
    </div>
  );
}
