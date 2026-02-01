"use client";

import React, { useState } from "react";
import {
  Headset,
  MessageCircle,
  Mail,
  Phone,
  Clock,
  FileText,
  Sparkles,
  HelpCircle,
  ShieldCheck,
} from "lucide-react";
import { Vazirmatn } from "next/font/google";
import { useAuth } from "../../context/AuthContext";

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
});

export default function SupportPage() {
  const { isLoggedIn } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: "", message: "" });

    if (!formData.subject.trim() || !formData.message.trim()) {
      setStatus({
        type: "error",
        message: "لطفاً موضوع و توضیحات را تکمیل کنید.",
      });
      return;
    }

    if (!isLoggedIn) {
      setStatus({
        type: "error",
        message: "برای ثبت تیکت لطفاً وارد حساب کاربری شوید.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("http://localhost:5000/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMessage =
          data?.message || "خطای سرور. لطفاً دوباره تلاش کنید.";
        setStatus({ type: "error", message: errorMessage });
        return;
      }

      setStatus({
        type: "success",
        message: "تیکت شما با موفقیت ثبت شد.",
      });
      setFormData((prev) => ({
        ...prev,
        subject: "",
        message: "",
      }));
    } catch (error) {
      setStatus({
        type: "error",
        message: "خطای ارتباط با سرور. لطفاً دوباره تلاش کنید.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main
      className={`${vazirmatn.className} min-h-screen bg-gray-900 text-white dark-autofill`}
      dir="rtl"
    >
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/30 to-transparent" />
        <div className="absolute -top-12 -left-10 h-40 w-40 rounded-full bg-purple-500/30 blur-3xl" />
        <div className="absolute -bottom-16 -right-10 h-48 w-48 rounded-full bg-pink-500/30 blur-3xl" />

        <div className="relative container mx-auto px-4 pt-16 pb-12">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/20 bg-purple-500/10 px-4 py-2 text-sm text-purple-200">
              <Sparkles className="h-4 w-4" />
              همراه شما در تمام مراحل
            </div>
            <h1 className="mt-6 text-4xl font-bold leading-tight md:text-5xl">
              پشتیبانی سریع، انسانی و دقیق
            </h1>
            <p className="mt-4 text-lg text-gray-300">
              هر سوال یا مشکلی دارید، همینجا مطرح کنید. تیم ما به صورت مرحله به
              مرحله پیگیری می‌کند تا سریع به نتیجه برسید.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-500/30 transition hover:from-purple-700 hover:to-pink-700 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isSubmitting}
                >
                شروع چت آنلاین
              </button>
              <button className="rounded-xl border border-gray-700 bg-gray-900/50 px-6 py-3 text-sm font-semibold text-gray-200 transition hover:border-gray-600 hover:bg-gray-900">
                ثبت تیکت جدید
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-12">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: <MessageCircle className="h-6 w-6" />,
              title: "چت آنلاین",
              desc: "پاسخ فوری برای سوال‌های فوری",
              badge: "آنلاین",
            },
            {
              icon: <FileText className="h-6 w-6" />,
              title: "تیکت پشتیبانی",
              desc: "پیگیری مرحله‌ای تا حل کامل",
              badge: "پیگیری",
            },
            {
              icon: <Mail className="h-6 w-6" />,
              title: "ایمیل",
              desc: "برای موارد رسمی و اسناد",
              badge: "24 ساعته",
            },
            {
              icon: <Phone className="h-6 w-6" />,
              title: "تماس تلفنی",
              desc: "پاسخ مستقیم برای امور ضروری",
              badge: "9 تا 21",
            },
          ].map((item, index) => (
            <div
              key={index}
              className="rounded-2xl border border-gray-700 bg-gray-800/50 p-5 transition hover:-translate-y-1 hover:border-purple-500/40 hover:shadow-lg hover:shadow-purple-500/10"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-purple-500/15 p-3 text-purple-300">
                  {item.icon}
                </div>
                <span className="rounded-full bg-gray-900/60 px-3 py-1 text-xs text-gray-300">
                  {item.badge}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm text-gray-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4 pb-12">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="rounded-2xl border border-gray-700 bg-gray-800/50 p-6 shadow-lg shadow-black/20 lg:col-span-2">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-purple-500/15 p-3 text-purple-300">
                <Headset className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold">ثبت تیکت پشتیبانی</h2>
            </div>

            <form className="mt-6 grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
              <div className="flex flex-col gap-2">
                <label className="text-sm text-gray-400">نام و نام خانوادگی</label>
                <input
                  name="name"
                  className="rounded-lg border border-gray-700 bg-gray-900/50 px-4 py-3 text-sm text-gray-100 placeholder:text-gray-500 focus:border-purple-500 focus:outline-none"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="مثال: مهسا احمدی"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm text-gray-400">ایمیل</label>
                <input
                  name="email"
                  type="email"
                  className="rounded-lg border border-gray-700 bg-gray-900/50 px-4 py-3 text-sm text-gray-100 placeholder:text-gray-500 focus:border-purple-500 focus:outline-none"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="مثال: support@example.com"
                />
              </div>
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-sm text-gray-400">موضوع</label>
                <input
                  name="subject"
                  className="rounded-lg border border-gray-700 bg-gray-900/50 px-4 py-3 text-sm text-gray-100 placeholder:text-gray-500 focus:border-purple-500 focus:outline-none"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="مثال: مشکل در پرداخت یا ورود"
                />
              </div>
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-sm text-gray-400">توضیحات مشکل</label>
                <textarea
                  name="message"
                  rows={5}
                  className="rounded-lg border border-gray-700 bg-gray-900/50 px-4 py-3 text-sm text-gray-100 placeholder:text-gray-500 focus:border-purple-500 focus:outline-none"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="جزئیات را کامل توضیح دهید تا سریع‌تر پیگیری شود."
                />
              </div>
              <div className="flex items-center gap-3 md:col-span-2">
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-500/30 transition hover:from-purple-700 hover:to-pink-700 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isSubmitting}
                >
                  ارسال تیکت
                </button>
                <span className="text-xs text-gray-400">
                  حداکثر زمان پاسخ‌گویی: ۲ ساعت کاری
                </span>
              </div>
              {status.message && (
                <div
                  className={`rounded-lg border px-4 py-3 text-sm md:col-span-2 ${
                    status.type === "success"
                      ? "border-green-500/30 bg-green-500/10 text-green-200"
                      : "border-red-500/30 bg-red-500/10 text-red-200"
                  }`}
                >
                  {status.message}
                </div>
              )}
            </form>
          </div>

          <div className="rounded-2xl border border-gray-700 bg-gray-800/50 p-6 shadow-lg shadow-black/20">
            <h3 className="text-xl font-bold">وضعیت سامانه</h3>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-gray-900/50 p-4">
              <div className="flex items-center gap-2 text-sm text-gray-200">
                <ShieldCheck className="h-5 w-5 text-purple-300" />
                همه سرویس‌ها فعال هستند
              </div>
              <span className="rounded-full bg-purple-500/20 px-3 py-1 text-xs text-purple-200">
                پایدار
              </span>
            </div>

            <div className="mt-6">
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Clock className="h-4 w-4" />
                ساعات پاسخ‌گویی
              </div>
              <ul className="mt-3 space-y-2 text-sm text-gray-300">
                <li>شنبه تا چهارشنبه: ۹ تا ۲۱</li>
                <li>پنج‌شنبه: ۹ تا ۱۷</li>
                <li>جمعه و تعطیلات: فقط ایمیل</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 pb-16">
        <div className="rounded-3xl border border-gray-700 bg-gray-800/50 p-8 shadow-lg shadow-black/20">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-500/15 p-3 text-purple-300">
              <HelpCircle className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold">سوال‌های پرتکرار</h2>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {[
              {
                q: "چطور وضعیت تیکتم را پیگیری کنم؟",
                a: "از بخش حساب کاربری وارد «تیکت‌های من» شوید و آخرین پاسخ را ببینید.",
              },
              {
                q: "اگر پرداخت ناموفق شد چه کنم؟",
                a: "رسید پرداخت را ارسال کنید تا بررسی کنیم و نتیجه را اعلام کنیم.",
              },
              {
                q: "چقدر زمان می‌برد پاسخ بگیرم؟",
                a: "در ساعات کاری معمولاً کمتر از ۲ ساعت پاسخ می‌دهیم.",
              },
              {
                q: "امکان تماس تلفنی فوری هست؟",
                a: "برای موارد فوری از گزینه تماس تلفنی استفاده کنید.",
              },
            ].map((item, index) => (
              <details
                key={index}
                className="group rounded-2xl border border-gray-700 bg-gray-900/40 p-4"
              >
                <summary className="cursor-pointer text-sm font-semibold text-gray-200">
                  {item.q}
                </summary>
                <p className="mt-2 text-sm text-gray-400">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
