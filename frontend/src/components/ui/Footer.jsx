import React from 'react';
import { Instagram, MessageCircle, Twitter, Zap } from 'lucide-react';
function Footer() {
  return (
    <>
      {/* Footer */}
      <footer className="py-12 border-t border-gray-800">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5" />
                </div>
                <span className="text-xl font-bold">گیم آرنا</span>
              </div>
              <p className="text-sm text-gray-400">
                پلتفرم جامع گیمینگ برای گیمرهای ایرانی
              </p>
            </div>

            <div>
              <h4 className="font-bold mb-4">دسترسی سریع</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>
                  <a href="#" className="hover:text-purple-400 transition">
                    مارکت‌پلیس
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition">
                    تورنومنت‌ها
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition">
                    قوانین
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">پشتیبانی</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>
                  <a href="#" className="hover:text-purple-400 transition">
                    راهنما
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition">
                    تماس با ما
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition">
                    سوالات متداول
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">شبکه‌های اجتماعی</h4>
              <div className="flex gap-3">
                <a
                  href="#"
                  className="w-10 h-10 rounded-lg flex items-center justify-center bg-gray-800 text-gray-200 transition-colors hover:bg-[#E4405F] hover:text-white"
                  aria-label="Instagram"
                >
                  <Instagram className="h-5 w-5" />
                </a>
                <a
                  href="#"
                  className="w-10 h-10 rounded-lg flex items-center justify-center bg-gray-800 text-gray-200 transition-colors hover:bg-[#1DA1F2] hover:text-white"
                  aria-label="Twitter"
                >
                  <Twitter className="h-5 w-5" />
                </a>
                <a
                  href="#"
                  className="w-10 h-10 rounded-lg flex items-center justify-center bg-gray-800 text-gray-200 transition-colors hover:bg-[#5865F2] hover:text-white"
                  aria-label="Discord"
                >
                  <MessageCircle className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-gray-800 text-center text-sm text-gray-500">
            <p>© 2026 گیم آرنا. تمامی حقوق محفوظ است.</p>
          </div>
        </div>
      </footer>
    </>
  );
}

export default Footer;
