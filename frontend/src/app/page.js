"use client";

import React, { useState, useEffect, use } from "react";
import {
  Search,
  Trophy,
  ShoppingCart,
  Star,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "../context/AuthContext";

export default function GameArenaLanding() {
  const [hoveredGame, setHoveredGame] = useState(null);
  const [activeUsers, setActiveUsers] = useState(null);
  const [displayActiveUsers, setDisplayActiveUsers] = useState(0);
  const [totalTournaments, setTotalTournaments] = useState(null);
  const { user } = useAuth();

  const games = [
    {
      id: 1,
      name: "Call of Duty",
      nameEn: "Call of Duty",
      image:
        "https://tse2.mm.bing.net/th/id/OIP.ssTGbTz7-CV-_0xAwNPJQAHaEK?rs=1&pid=ImgDetMain&o=7&rm=3",
      color: "from-green-600 to-gray-800",
      players: "15K+",
      tournaments: 12,
    },
    {
      id: 2,
      name: "PUBG Mobile",
      nameEn: "PUBG",
      image: "https://images.hdqwalls.com/wallpapers/pubg-mobile-z1.jpg",
      color: "from-orange-600 to-yellow-700",
      players: "20K+",
      tournaments: 8,
    },
    {
      id: 3,
      name: "Plato",
      nameEn: "Plato",
      image:
        "https://tse3.mm.bing.net/th/id/OIP.p8d6rQqkL0Y_zecOoC-9TwHaEK?rs=1&pid=ImgDetMain&o=7&rm=3",
      color: "from-blue-600 to-purple-700",
      players: "8K+",
      tournaments: 15,
    },
    {
      id: 4,
      name: "Clash of Clans",
      nameEn: "Clash of Clans",
      image: "https://images2.alphacoders.com/782/thumb-1920-782652.jpg",
      color: "from-yellow-600 to-orange-700",
      players: "12K+",
      tournaments: 5,
    },
    {
      id: 5,
      name: "Clash Royale",
      nameEn: "Clash Royale",
      image:
        "https://th.bing.com/th/id/R.aa69b74b6405136133f6a5991f58807d?rik=OpfKjZ9COzVKhQ&riu=http%3a%2f%2fhintergrundbild.org%2fwallpaper%2ffull%2fa%2fc%2f0%2f47244-amazing-clash-royale-hintergrundbilder-2560x1440.jpg&ehk=ir9avPgR5yovMVrz2370mC4hQDFrf1V6Chme2sl3ysM%3d&risl=&pid=ImgRaw&r=0",
      color: "from-blue-700 to-indigo-800",
      players: "10K+",
      tournaments: 7,
    },
  ];

  const features = [
    {
      icon: <ShoppingCart className="w-6 h-6" />,
      title: "خرید و فروش اکانت",
      desc: "بازار امن برای معامله اکانت‌های بازی",
    },
    {
      icon: <Trophy className="w-6 h-6" />,
      title: "تورنومنت‌های آنلاین",
      desc: "رقابت کن و جایزه ببر",
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "پرداخت سریع و امن",
      desc: "تراکنش‌های مطمئن با ضمانت",
    },
  ];

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/auth/profile", {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" }, // ارسال کوکی‌ها
        });

        const data = await response.json();
        console.log("User Profile:", data);
      } catch (error) {
        console.error("Error fetching profile:", error);
      }
    };

    fetchUserProfile();
  }, []);

  useEffect(() => {
    const fetchActiveUsers = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/auth/count", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();
        if (typeof data?.totalUsers === "number") {
          setActiveUsers(data.totalUsers);
        }
      } catch (error) {
        console.error("Error fetching active users:", error);
      }
    };

    fetchActiveUsers();
  }, []);

  useEffect(() => {
    const fetchTournamentsCount = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/tournaments", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();
        if (Array.isArray(data?.tournaments)) {
          setTotalTournaments(data.tournaments.length);
        }
      } catch (error) {
        console.error("Error fetching tournaments:", error);
      }
    };

    fetchTournamentsCount();
  }, []);

  useEffect(() => {
    if (typeof activeUsers !== "number") {
      return;
    }

    const durationMs = 1200;
    const start = performance.now();
    let frameId;

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(eased * activeUsers);

      setDisplayActiveUsers(value);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      if (frameId) {
        cancelAnimationFrame(frameId);
      }
    };
  }, [activeUsers]);

  return (
    <div className="min-h-screen bg-gray-900 text-white" dir="rtl">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-center bg-cover opacity-20"
          style={{ backgroundImage: "url('/background.jpg')" }}
          aria-hidden="true"
        ></div>
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 to-transparent"></div>
        <div className="container mx-auto px-4 py-20 relative">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/20 rounded-full mb-6">
              <TrendingUp className="w-4 h-4 text-purple-400" />
              <span className="text-sm text-purple-300">
                پلتفرم نامبر وان گیمینگ ایران
              </span>
            </div>

            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              <span className="hero-slogan-line">بازی کن، رقابت کن،</span>
              <span className="hero-slogan-accent inline-block leading-[1.2] pb-1 bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">
                برنده شو
              </span>
            </h1>

            <p className="text-xl text-gray-400 mb-8 leading-relaxed">
              پلتفرم جامع خرید و فروش اکانت و برگزاری تورنومنت‌های حرفه‌ای
              <br />
              برای محبوب‌ترین بازی‌های آنلاین
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                href="/tournaments"
                className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-semibold text-lg hover:from-purple-700 hover:to-pink-700 transition flex items-center gap-2 shadow-lg shadow-purple-500/30"
              >
                <Trophy className="w-5 h-5" />
                مشاهده همه تورنمنت‌ها
              </Link>
              <Link
                href="/marketplace"
                className="px-8 py-4 bg-gray-800 border border-gray-700 rounded-lg font-semibold text-lg hover:bg-gray-700 transition flex items-center gap-2"
              >
                <ShoppingCart className="w-5 h-5" />
                ورود به مارکت‌پلیس
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 mt-16 max-w-2xl mx-auto">
              <div>
                <div className="text-3xl font-bold text-purple-400">
                  {displayActiveUsers.toLocaleString()}
                </div>
                <div className="text-sm text-gray-500">کاربر فعال</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-pink-400">
                  {typeof totalTournaments === "number"
                    ? totalTournaments.toLocaleString()
                    : "—"}
                </div>
                <div className="text-sm text-gray-500">تورنومنت برگزار شده</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-blue-400">بزودی</div>
                <div className="text-sm text-gray-500">معامله موفق</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-gray-800/30">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="p-6 bg-gray-800/50 border border-gray-700 rounded-xl hover:border-purple-500/50 transition group"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-gray-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Games Grid */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">بازی‌های محبوب</h2>
            <p className="text-gray-400">انتخاب کن و شروع کن</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {games.map((game) => (
              <div
                key={game.id}
                className="group relative overflow-hidden rounded-xl cursor-pointer"
                onMouseEnter={() => setHoveredGame(game.id)}
                onMouseLeave={() => setHoveredGame(null)}
              >
                <div className="aspect-[4/3] relative">
                  <img
                    src={game.image}
                    alt={game.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div
                    className={`absolute inset-0 bg-gradient-to-t ${game.color} opacity-60 group-hover:opacity-80 transition`}
                  ></div>
                </div>

                <div className="absolute inset-0 p-6 flex flex-col justify-end">
                  <h3 className="text-2xl font-bold mb-2">{game.name}</h3>

                  <div className="flex gap-4 text-sm mb-4">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span>{game.players}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Trophy className="w-4 h-4" />
                      <span>{game.tournaments} تورنومنت</span>
                    </div>
                  </div>

                  <div
                    className={`flex gap-2 transition-all duration-300 ${
                      hoveredGame === game.id
                        ? "opacity-100 translate-y-0"
                        : "opacity-0 translate-y-4"
                    }`}
                  >
                    <Link
                      href="/marketplace"
                      className="flex-1 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition text-sm font-semibold text-center"
                    >
                      مشاهده بازار
                    </Link>
                    <Link
                      href={`/tournaments?game=${encodeURIComponent(game.name)}`}
                      className="flex-1 px-4 py-2 bg-white text-gray-900 rounded-lg hover:bg-gray-100 transition text-sm font-semibold text-center"
                    >
                      مشاهده تورنمنت‌ها
                    </Link>
                  </div>
                </div>

                <div className="absolute top-4 left-4">
                  <div className="px-3 py-1 bg-black/50 backdrop-blur-sm rounded-full text-xs font-semibold flex items-center gap-1">
                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                    <span>محبوب</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!user && (
        <section className="py-20 bg-gradient-to-r from-purple-900/30 to-pink-900/30">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-4xl font-bold mb-4">آماده‌ای شروع کنی؟</h2>
            <p className="text-xl text-gray-400 mb-8">
              همین الان ثبت‌نام کن و به جمع گیمرها بپیوند
            </p>
            <Link href="/register">
              <button className="cursor-pointer px-10 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-bold text-lg hover:from-purple-700 hover:to-pink-700 transition shadow-xl shadow-purple-500/30">
                ثبت‌نام رایگان
              </button>
            </Link>
          </div>
        </section>
      )}
      <style jsx>{`
        .hero-slogan-line {
          display: block;
          animation: heroRise 0.9s ease-out both;
        }
        .hero-slogan-accent {
          animation: heroRise 0.9s ease-out 0.08s both, heroGlow 2.6s ease-in-out 0.2s infinite;
          background-size: 200% 200%;
        }
        @keyframes heroRise {
          from {
            opacity: 0;
            transform: translateY(12px);
            filter: blur(2px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
            filter: blur(0);
          }
        }
        @keyframes heroGlow {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
      `}</style>
    </div>
  );
}
