"use client";

import React from "react";
import { ShoppingCart, Sparkles } from "lucide-react";

export default function MarketplacePage() {
  return (
    <main className="min-h-screen bg-gray-900 text-white" dir="rtl">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/30 to-transparent" />
        <div className="absolute -top-10 -left-10 h-40 w-40 rounded-full bg-purple-500/25 blur-3xl" />
        <div className="absolute -bottom-16 -right-10 h-52 w-52 rounded-full bg-pink-500/25 blur-3xl" />

        <div className="relative container mx-auto px-4 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/20 bg-purple-500/10 px-4 py-2 text-sm text-purple-200">
              <Sparkles className="h-4 w-4" />
              به‌زودی
            </div>
            <h1 className="mt-6 text-4xl font-bold md:text-5xl">
              مارکت‌پلیس در راه است
            </h1>
            <p className="mt-4 text-lg text-gray-300">
              این بخش به‌زودی فعال می‌شود. در حال آماده‌سازی تجربه‌ای امن و سریع
              برای خرید و فروش اکانت هستیم.
            </p>
            <div className="mt-10 flex items-center justify-center gap-3 rounded-2xl border border-gray-700 bg-gray-800/50 px-6 py-4 text-sm text-gray-200">
              <ShoppingCart className="h-5 w-5 text-purple-300" />
              بزودی می‌تونی اینجا معامله کنی
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
