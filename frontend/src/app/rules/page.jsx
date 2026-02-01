'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Zap, ArrowRight, ShieldCheck, FileText, AlertTriangle, Users, Trophy, ShoppingCart, Scale, Lock } from 'lucide-react';

function TermsPage() {
  const [activeSection, setActiveSection] = useState('general');

  const sections = [
    { id: 'general', title: 'قوانین کلی', icon: <FileText className="w-5 h-5" /> },
    { id: 'marketplace', title: 'مارکت‌پلیس', icon: <ShoppingCart className="w-5 h-5" /> },
    { id: 'tournament', title: 'تورنومنت‌ها', icon: <Trophy className="w-5 h-5" /> },
    { id: 'account', title: 'حساب کاربری', icon: <Users className="w-5 h-5" /> },
    { id: 'privacy', title: 'حریم خصوصی', icon: <Lock className="w-5 h-5" /> },
    { id: 'violations', title: 'تخلفات', icon: <AlertTriangle className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-white" dir="rtl">
      {/* Hero Section */}
      <section className="py-12 bg-gradient-to-b from-purple-900/20 to-transparent">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl mb-6 shadow-lg shadow-purple-500/50">
              <Scale className="w-8 h-8" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">قوانین و مقررات</h1>
            <p className="text-gray-400 text-lg">
              لطفاً قبل از استفاده از خدمات گیم آرنا، قوانین و مقررات را به دقت مطالعه کنید
            </p>
            <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/20 rounded-full text-sm">
              <ShieldCheck className="w-4 h-4 text-purple-400" />
              <span className="text-purple-300">آخرین بروزرسانی: دی ماه 1403</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Sidebar Navigation */}
            <aside className="lg:col-span-1">
              <div className="bg-gray-800/30 border border-gray-700 rounded-xl p-4 sticky top-24">
                <h3 className="text-sm font-semibold text-gray-400 mb-3">فهرست مطالب</h3>
                <nav className="space-y-1">
                  {sections.map((section) => (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition text-right ${
                        activeSection === section.id
                          ? 'bg-purple-600 text-white'
                          : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                      }`}
                    >
                      {section.icon}
                      <span className="text-sm font-medium">{section.title}</span>
                    </button>
                  ))}
                </nav>
              </div>
            </aside>

            {/* Content Area */}
            <div className="lg:col-span-3">
              <div className="bg-gray-800/30 border border-gray-700 rounded-xl p-8">
                
                {/* قوانین کلی */}
                {activeSection === 'general' && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
                        <FileText className="w-7 h-7 text-purple-400" />
                        قوانین کلی
                      </h2>
                      <p className="text-gray-300 leading-relaxed mb-4">
                        با استفاده از خدمات گیم آرنا، شما موافقت می‌کنید که به تمامی قوانین و مقررات ذکر شده در این صفحه پایبند باشید.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="border-r-4 border-purple-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۱. پذیرش قوانین</h3>
                        <p className="text-gray-400 leading-relaxed">
                          با ثبت‌نام در گیم آرنا، شما تأیید می‌کنید که این قوانین را خوانده و با تمام شرایط آن موافقت دارید. در صورت عدم موافقت، از ادامه استفاده از خدمات خودداری کنید.
                        </p>
                      </div>

                      <div className="border-r-4 border-purple-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۲. تغییرات در قوانین</h3>
                        <p className="text-gray-400 leading-relaxed">
                          گیم آرنا حق تغییر و بروزرسانی این قوانین را در هر زمان محفوظ می‌دارد. ادامه استفاده از سرویس پس از تغییرات، به منزله پذیرش قوانین جدید است.
                        </p>
                      </div>

                      <div className="border-r-4 border-purple-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۳. محدودیت سنی</h3>
                        <p className="text-gray-400 leading-relaxed">
                          استفاده از خدمات گیم آرنا برای افراد زیر ۱۳ سال ممنوع است. افراد بین ۱۳ تا ۱۸ سال نیاز به رضایت والدین یا سرپرست قانونی دارند.
                        </p>
                      </div>

                      <div className="border-r-4 border-purple-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۴. استفاده منصفانه</h3>
                        <p className="text-gray-400 leading-relaxed">
                          کاربران موظف هستند از پلتفرم به صورت منصفانه و قانونی استفاده کنند. هرگونه سوءاستفاده، تقلب یا فعالیت غیرقانونی منجر به مسدود شدن حساب خواهد شد.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* مارکت‌پلیس */}
                {activeSection === 'marketplace' && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
                        <ShoppingCart className="w-7 h-7 text-purple-400" />
                        قوانین مارکت‌پلیس
                      </h2>
                      <p className="text-gray-300 leading-relaxed mb-4">
                        قوانین و مقررات مربوط به خرید و فروش اکانت‌های بازی در گیم آرنا.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="border-r-4 border-pink-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۱. مالکیت اکانت</h3>
                        <p className="text-gray-400 leading-relaxed">
                          فروشنده باید مالک قانونی اکانت باشد. فروش اکانت‌های سرقتی یا هک شده به شدت ممنوع است و منجر به مسدودسازی دائمی و پیگرد قانونی خواهد شد.
                        </p>
                      </div>

                      <div className="border-r-4 border-pink-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۲. توضیحات دقیق</h3>
                        <p className="text-gray-400 leading-relaxed">
                          فروشندگان موظف به ارائه اطلاعات کامل و صادقانه درباره اکانت خود هستند. اطلاعات نادرست یا گمراه‌کننده مجاز نیست.
                        </p>
                      </div>

                      <div className="border-r-4 border-pink-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۳. تحویل اکانت</h3>
                        <p className="text-gray-400 leading-relaxed">
                          پس از انجام معامله، فروشنده باید حداکثر ظرف ۲۴ ساعت اطلاعات کامل اکانت را تحویل دهد. تأخیر بیش از این مدت، حق درخواست استرداد به خریدار می‌دهد.
                        </p>
                      </div>

                      <div className="border-r-4 border-pink-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۴. ضمانت اکانت</h3>
                        <p className="text-gray-400 leading-relaxed">
                          فروشنده نباید پس از فروش، اکانت را بازیابی کند. در صورت بازیابی، مبلغ به خریدار بازگردانده و حساب فروشنده مسدود می‌شود.
                        </p>
                      </div>

                      <div className="border-r-4 border-pink-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۵. کمیسیون پلتفرم</h3>
                        <p className="text-gray-400 leading-relaxed">
                          گیم آرنا از هر معامله موفق، ۱۰٪ کمیسیون دریافت می‌کند. این هزینه از مبلغ دریافتی فروشنده کسر خواهد شد.
                        </p>
                      </div>
                    </div>

                    <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mt-6">
                      <div className="flex gap-3">
                        <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-yellow-300 mb-1">هشدار مهم</h4>
                          <p className="text-sm text-yellow-200/80">
                            خرید و فروش اکانت در برخی بازی‌ها ممکن است خلاف قوانین سازنده بازی باشد و منجر به مسدود شدن اکانت شود. این مسئولیت بر عهده خریدار و فروشنده است.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* تورنومنت‌ها */}
                {activeSection === 'tournament' && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
                        <Trophy className="w-7 h-7 text-purple-400" />
                        قوانین تورنومنت‌ها
                      </h2>
                      <p className="text-gray-300 leading-relaxed mb-4">
                        قوانین و مقررات شرکت در تورنومنت‌های گیم آرنا.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="border-r-4 border-blue-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۱. ثبت‌نام در تورنومنت</h3>
                        <p className="text-gray-400 leading-relaxed">
                          ثبت‌نام در تورنومنت‌ها با پرداخت ورودی انجام می‌شود. پس از پرداخت، امکان لغو ثبت‌نام و بازگشت وجه وجود ندارد مگر در صورت لغو تورنومنت توسط گیم آرنا.
                        </p>
                      </div>

                      <div className="border-r-4 border-blue-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۲. بازی‌های مهارت‌محور</h3>
                        <p className="text-gray-400 leading-relaxed">
                          تمامی تورنومنت‌ها بر اساس مهارت و تجربه بازیکنان برگزار می‌شود و هیچ عنصر شانسی در نتیجه‌گیری دخیل نیست. این موضوع مطابق با قوانین جمهوری اسلامی ایران است.
                        </p>
                      </div>

                      <div className="border-r-4 border-blue-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۳. تقلب و چیت</h3>
                        <p className="text-gray-400 leading-relaxed">
                          استفاده از هرگونه چیت، هک، یا نرم‌افزار کمکی در تورنومنت‌ها به شدت ممنوع است. متخلفان از تورنومنت حذف و حساب آن‌ها مسدود می‌شود.
                        </p>
                      </div>

                      <div className="border-r-4 border-blue-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۴. احراز هویت</h3>
                        <p className="text-gray-400 leading-relaxed">
                          برای دریافت جایزه، برندگان باید احراز هویت انجام دهند. عدم احراز هویت منجر به لغو جایزه خواهد شد.
                        </p>
                      </div>

                      <div className="border-r-4 border-blue-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۵. توزیع جوایز</h3>
                        <p className="text-gray-400 leading-relaxed">
                          جوایز حداکثر ظرف ۷۲ ساعت پس از پایان تورنومنت و احراز هویت برنده، واریز می‌شود. گیم آرنا حق تغییر زمان پرداخت را در شرایط خاص دارد.
                        </p>
                      </div>

                      <div className="border-r-4 border-blue-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۶. لغو تورنومنت</h3>
                        <p className="text-gray-400 leading-relaxed">
                          در صورت عدم تکمیل ظرفیت یا بروز مشکلات فنی، گیم آرنا حق لغو تورنومنت را دارد. در این صورت، کل مبلغ ورودی به شرکت‌کنندگان بازگردانده می‌شود.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* حساب کاربری */}
                {activeSection === 'account' && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
                        <Users className="w-7 h-7 text-purple-400" />
                        قوانین حساب کاربری
                      </h2>
                      <p className="text-gray-300 leading-relaxed mb-4">
                        قوانین مربوط به مدیریت و استفاده از حساب کاربری.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="border-r-4 border-green-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۱. ثبت‌نام</h3>
                        <p className="text-gray-400 leading-relaxed">
                          هر فرد تنها مجاز به ایجاد یک حساب کاربری است. ایجاد چند حساب برای یک فرد ممنوع است و منجر به مسدودی تمام حساب‌ها می‌شود.
                        </p>
                      </div>

                      <div className="border-r-4 border-green-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۲. امنیت حساب</h3>
                        <p className="text-gray-400 leading-relaxed">
                          کاربران مسئول حفظ امنیت رمز عبور و اطلاعات حساب خود هستند. گیم آرنا مسئولیتی در قبال دسترسی غیرمجاز ناشی از سهل‌انگاری کاربر ندارد.
                        </p>
                      </div>

                      <div className="border-r-4 border-green-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۳. احراز هویت</h3>
                        <p className="text-gray-400 leading-relaxed">
                          برای برداشت وجه یا دریافت جوایز، احراز هویت الزامی است. اطلاعات ارائه شده باید کاملاً صحیح و معتبر باشد.
                        </p>
                      </div>

                      <div className="border-r-4 border-green-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۴. مسدودسازی حساب</h3>
                        <p className="text-gray-400 leading-relaxed">
                          گیم آرنا حق مسدود کردن یا حذف هر حساب کاربری که قوانین را نقض کند، بدون اطلاع قبلی دارد.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* حریم خصوصی */}
                {activeSection === 'privacy' && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
                        <Lock className="w-7 h-7 text-purple-400" />
                        حریم خصوصی
                      </h2>
                      <p className="text-gray-300 leading-relaxed mb-4">
                        نحوه جمع‌آوری، استفاده و حفاظت از اطلاعات شخصی کاربران.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="border-r-4 border-indigo-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۱. جمع‌آوری اطلاعات</h3>
                        <p className="text-gray-400 leading-relaxed">
                          گیم آرنا اطلاعاتی مانند نام، ایمیل، شماره تماس و اطلاعات پرداخت را برای ارائه خدمات جمع‌آوری می‌کند.
                        </p>
                      </div>

                      <div className="border-r-4 border-indigo-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۲. استفاده از اطلاعات</h3>
                        <p className="text-gray-400 leading-relaxed">
                          اطلاعات شما تنها برای ارائه خدمات، پشتیبانی، و بهبود تجربه کاربری استفاده می‌شود. ما اطلاعات شخصی را به اشخاص ثالث نمی‌فروشیم.
                        </p>
                      </div>

                      <div className="border-r-4 border-indigo-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۳. امنیت اطلاعات</h3>
                        <p className="text-gray-400 leading-relaxed">
                          ما از بهترین روش‌های امنیتی برای محافظت از اطلاعات شما استفاده می‌کنیم. تمام تراکنش‌های مالی از طریق درگاه‌های معتبر و رمزنگاری شده انجام می‌شود.
                        </p>
                      </div>

                      <div className="border-r-4 border-indigo-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2">۴. کوکی‌ها</h3>
                        <p className="text-gray-400 leading-relaxed">
                          ما از کوکی‌ها برای بهبود عملکرد سایت و تجربه کاربری استفاده می‌کنیم. شما می‌توانید کوکی‌ها را در مرورگر خود غیرفعال کنید.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* تخلفات */}
                {activeSection === 'violations' && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
                        <AlertTriangle className="w-7 h-7 text-red-400" />
                        تخلفات و مجازات‌ها
                      </h2>
                      <p className="text-gray-300 leading-relaxed mb-4">
                        موارد تخلف و مجازات‌های مرتبط با آن‌ها.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="border-r-4 border-red-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2 text-red-400">۱. تقلب و کلاهبرداری</h3>
                        <p className="text-gray-400 leading-relaxed mb-2">
                          هرگونه تقلب، کلاهبرداری، یا سوءاستفاده از سیستم منجر به مسدودسازی دائمی حساب و پیگرد قانونی می‌شود.
                        </p>
                        <div className="bg-red-500/10 rounded p-2 text-sm text-red-300">
                          <strong>مجازات:</strong> مسدودسازی دائمی + پیگرد قانونی
                        </div>
                      </div>

                      <div className="border-r-4 border-red-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2 text-red-400">۲. فروش اکانت‌های سرقتی</h3>
                        <p className="text-gray-400 leading-relaxed mb-2">
                          فروش اکانت‌های هک شده یا سرقتی به شدت ممنوع است و با قاطعیت برخورد می‌شود.
                        </p>
                        <div className="bg-red-500/10 rounded p-2 text-sm text-red-300">
                          <strong>مجازات:</strong> مسدودسازی دائمی + گزارش به مراجع قانونی
                        </div>
                      </div>

                      <div className="border-r-4 border-orange-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2 text-orange-400">۳. اسپم و تبلیغات</h3>
                        <p className="text-gray-400 leading-relaxed mb-2">
                          ارسال پیام‌های اسپم، تبلیغات غیرمجاز یا محتوای نامربوط در پلتفرم ممنوع است.
                        </p>
                        <div className="bg-orange-500/10 rounded p-2 text-sm text-orange-300">
                          <strong>مجازات:</strong> هشدار (بار اول) → مسدودسازی موقت → مسدودسازی دائمی
                        </div>
                      </div>

                      <div className="border-r-4 border-orange-500 pr-4">
                        <h3 className="text-lg font-semibold mb-2 text-orange-400">۴. رفتار نامناسب</h3>
                        <p className="text-gray-400 leading-relaxed mb-2">
                          توهین، تهدید، یا هرگونه رفتار غیراخلاقی نسبت به سایر کاربران یا کارکنان گیم آرنا ممنوع است.
                        </p>
                        <div className="bg-orange-500/10 rounded p-2 text-sm text-orange-300">
                          <strong>مجازات:</strong> هشدار → مسدودسازی موقت (۷-۳۰ روز)
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

export default TermsPage;