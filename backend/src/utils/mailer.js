import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const EMAIL_FONT_STACK = "'Vazirmatn', Tahoma, Arial, sans-serif";
const ICONS = {
  zap: `
    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
    </svg>
  `,
  lock: `
    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
    </svg>
  `,
  checkCircle: `
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block">
      <circle cx="12" cy="12" r="10"></circle>
      <path d="m9 12 2 2 4-4"></path>
    </svg>
  `,
  alertTriangle: `
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:middle;margin-left:6px">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path>
      <path d="M12 9v4"></path>
      <path d="M12 17h.01"></path>
    </svg>
  `,
  shieldCheck: `
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:middle;margin-left:6px">
      <path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V5l8-3 8 3v8z"></path>
      <path d="m9 12 2 2 4-4"></path>
    </svg>
  `,
};

export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export async function sendOtpEmail({ to, otp }) {
  await transporter.sendMail({
    from: process.env.GMAIL_USER,
    to,
    subject: "کد تایید ثبت‌نام - گیم آرنا",
    html: `
      <!DOCTYPE html>
      <html dir="rtl" lang="fa">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;600;700&display=swap');
          body, table, td, p, h1, h2, h3, a, li { font-family: ${EMAIL_FONT_STACK}; }
          body { direction: rtl; text-align: center; }
          a { text-decoration: none; }
        </style>
      </head>
      <body style="margin:0;padding:0;background-color:#111827;font-family:${EMAIL_FONT_STACK};direction:rtl;text-align:center">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#111827;padding:32px 12px">
          <tr>
            <td align="center">
              <!-- Main Container -->
              <center style="width:100%">
                <table width="100%" cellpadding="0" cellspacing="0" align="center" style="max-width:600px;width:100%;margin:0 auto;background:linear-gradient(135deg,#1f2937 0%,#111827 100%);border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(139,92,246,0.3);border:1px solid #374151">
                
                <!-- Header with Logo -->
                <tr>
                    <td style="padding:32px 24px 24px;text-align:center;background:linear-gradient(135deg,#7c3aed 0%,#ec4899 100%)">
                    <div style="display:inline-flex;align-items:center;justify-content:center;width:64px;height:64px;background:rgba(255,255,255,0.2);border-radius:16px;margin-bottom:16px">
                      ${ICONS.zap}
                    </div>
                    <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:bold">گیم آرنا</h1>
                    <p style="margin:8px 0 0;color:rgba(255,255,255,0.9);font-size:14px">Game Arena</p>
                  </td>
                </tr>

                <!-- Content -->
                <tr>
                  <td style="padding:28px 24px;text-align:right;direction:rtl">
                    <h2 style="margin:0 0 16px;color:#ffffff;font-size:24px;font-weight:bold">کد تایید شما</h2>
                    <p style="margin:0 0 32px;color:#9ca3af;font-size:15px;line-height:1.6">
                      از اینکه گیم آرنا را انتخاب کردید متشکریم! برای تکمیل ثبت‌نام، لطفاً از کد زیر استفاده کنید:
                    </p>

                    <!-- OTP Box -->
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td align="center">
                          <div style="background:linear-gradient(135deg,#7c3aed 0%,#ec4899 100%);border-radius:12px;padding:24px;display:inline-block;margin-bottom:24px">
                            <div style="font-size:42px;font-weight:bold;letter-spacing:12px;color:#ffffff;font-family:monospace">
                              ${otp}
                            </div>
                          </div>
                        </td>
                      </tr>
                    </table>

                    <!-- Warning Box -->
                    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#fef3c7;background:linear-gradient(135deg,rgba(251,191,36,0.1) 0%,rgba(245,158,11,0.1) 100%);border-radius:8px;border:1px solid rgba(245,158,11,0.3);margin-bottom:24px">
                      <tr>
                        <td style="padding:16px">
                          <p style="margin:0;color:#d97706;font-size:13px;line-height:1.6;text-align:right">
                            ${ICONS.alertTriangle} این کد تا <strong>5 دقیقه</strong> معتبر است و تنها یک‌بار قابل استفاده می‌باشد.
                          </p>
                        </td>
                      </tr>
                    </table>

                    <!-- Security Notice -->
                    <table width="100%" cellpadding="0" cellspacing="0" style="background:rgba(139,92,246,0.1);border-radius:8px;border:1px solid rgba(139,92,246,0.3)">
                      <tr>
                        <td style="padding:16px">
                          <p style="margin:0 0 8px;color:#a78bfa;font-size:13px;font-weight:bold;text-align:right">
                            ${ICONS.shieldCheck} نکات امنیتی:
                          </p>
                          <ul style="margin:0;padding:0 20px 0 0;color:#9ca3af;font-size:13px;line-height:1.8;direction:rtl;text-align:right">
                            <li>هرگز این کد را با دیگران به اشتراک نگذارید</li>
                            <li>تیم گیم آرنا هرگز از شما کد تایید نمی‌خواهد</li>
                            <li>در صورت دریافت ایمیل مشکوک، آن را نادیده بگیرید</li>
                          </ul>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="padding:24px;border-top:1px solid #374151;text-align:right;direction:rtl">
                    <p style="margin:0 0 16px;color:#6b7280;font-size:13px">
                      اگر شما درخواست این کد را نداده‌اید، لطفاً این ایمیل را نادیده بگیرید.
                    </p>
                    <div style="margin-bottom:16px">
                      <a href="#" style="color:#a78bfa;text-decoration:none;font-size:13px;margin:0 8px">تماس با پشتیبانی</a>
                      <span style="color:#374151">|</span>
                      <a href="#" style="color:#a78bfa;text-decoration:none;font-size:13px;margin:0 8px">قوانین و مقررات</a>
                      <span style="color:#374151">|</span>
                      <a href="#" style="color:#a78bfa;text-decoration:none;font-size:13px;margin:0 8px">حریم خصوصی</a>
                    </div>
                    <p style="margin:0;color:#6b7280;font-size:12px">
                      © 2026 گیم آرنا. تمامی حقوق محفوظ است.
                    </p>
                  </td>
                </tr>

              </table>
              </center>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  });
}

export async function sendPasswordResetOtpEmail({ to, otp }) {
  await transporter.sendMail({
    from: process.env.GMAIL_USER,
    to,
    subject: "کد تایید فراموشی رمز عبور - گیم آرنا",
    html: `
      <!DOCTYPE html>
      <html dir="rtl" lang="fa">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;600;700&display=swap');
          body, table, td, p, h1, h2, h3, a, li { font-family: ${EMAIL_FONT_STACK}; }
          body { direction: rtl; text-align: center; }
          a { text-decoration: none; }
        </style>
      </head>
      <body style="margin:0;padding:0;background-color:#111827;font-family:${EMAIL_FONT_STACK};direction:rtl;text-align:center">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#111827;padding:32px 12px">
          <tr>
            <td align="center">
              <center style="width:100%">
                <table width="100%" cellpadding="0" cellspacing="0" align="center" style="max-width:600px;width:100%;margin:0 auto;background:linear-gradient(135deg,#1f2937 0%,#111827 100%);border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(59,130,246,0.25);border:1px solid #374151">
                <tr>
                  <td style="padding:32px 24px 24px;text-align:center;background:linear-gradient(135deg,#3b82f6 0%,#06b6d4 100%)">
                    <div style="display:inline-flex;align-items:center;justify-content:center;width:64px;height:64px;background:rgba(255,255,255,0.2);border-radius:16px;margin-bottom:16px">
                      ${ICONS.lock}
                    </div>
                    <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:bold">بازیابی رمز عبور</h1>
                    <p style="margin:8px 0 0;color:rgba(255,255,255,0.9);font-size:14px">Game Arena</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:28px 24px;text-align:right;direction:rtl">
                    <h2 style="margin:0 0 16px;color:#ffffff;font-size:22px;font-weight:bold">کد تایید شما</h2>
                    <p style="margin:0 0 32px;color:#9ca3af;font-size:15px;line-height:1.6">
                      برای ادامه فرایند بازیابی رمز عبور، لطفاً کد زیر را وارد کنید:
                    </p>
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td align="center">
                          <div style="background:linear-gradient(135deg,#3b82f6 0%,#06b6d4 100%);border-radius:12px;padding:24px;display:inline-block;margin-bottom:24px">
                            <div style="font-size:40px;font-weight:bold;letter-spacing:12px;color:#ffffff;font-family:monospace">
                              ${otp}
                            </div>
                          </div>
                        </td>
                      </tr>
                    </table>
                    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#fef3c7;background:linear-gradient(135deg,rgba(251,191,36,0.1) 0%,rgba(245,158,11,0.1) 100%);border-radius:8px;border:1px solid rgba(245,158,11,0.3);margin-bottom:24px">
                      <tr>
                        <td style="padding:16px">
                          <p style="margin:0;color:#d97706;font-size:13px;line-height:1.6;text-align:right">
                            ${ICONS.alertTriangle} این کد تا <strong>۵ دقیقه</strong> معتبر است و فقط یک‌بار قابل استفاده می‌باشد.
                          </p>
                        </td>
                      </tr>
                    </table>
                    <p style="margin:0;color:#9ca3af;font-size:13px;line-height:1.8;text-align:right">
                      اگر این درخواست از طرف شما نبوده است، لطفاً این ایمیل را نادیده بگیرید.
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:24px;border-top:1px solid #374151;text-align:right;direction:rtl">
                    <p style="margin:0;color:#6b7280;font-size:12px">
                      © 2026 گیم آرنا. تمامی حقوق محفوظ است.
                    </p>
                  </td>
                </tr>
                </table>
              </center>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  });
}

export async function sendWelcomeEmail({ to, registeredAt }) {
  const dateText = new Date(registeredAt).toLocaleString("fa-IR", {
    dateStyle: "full",
    timeStyle: "short",
  });

  await transporter.sendMail({
    from: process.env.GMAIL_USER,
    to,
    subject: "ثبت‌نام موفق - گیم آرنا",
    html: `
      <!DOCTYPE html>
      <html dir="rtl" lang="fa">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;600;700&display=swap');
          body, table, td, p, h1, h2, h3, a, li { font-family: ${EMAIL_FONT_STACK}; }
          body { direction: rtl; text-align: center; }
          a { text-decoration: none; }
        </style>
      </head>
      <body style="margin:0;padding:0;background-color:#111827;font-family:${EMAIL_FONT_STACK};direction:rtl;text-align:center">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#111827;padding:32px 12px">
          <tr>
            <td align="center">
              <center style="width:100%">
                <table width="100%" cellpadding="0" cellspacing="0" align="center" style="max-width:600px;width:100%;margin:0 auto;background:linear-gradient(135deg,#1f2937 0%,#111827 100%);border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(16,185,129,0.25);border:1px solid #374151">
                <tr>
                  <td style="padding:32px 24px 24px;text-align:center;background:linear-gradient(135deg,#10b981 0%,#3b82f6 100%)">
                    <div style="display:inline-flex;align-items:center;justify-content:center;width:56px;height:56px;background:rgba(255,255,255,0.2);border-radius:14px;margin-bottom:12px">
                      ${ICONS.checkCircle}
                    </div>
                    <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:bold">ثبت‌نام شما تکمیل شد</h1>
                    <p style="margin:8px 0 0;color:rgba(255,255,255,0.9);font-size:13px">Game Arena</p>
                  </td>
                </tr>

                <tr>
                  <td style="padding:28px 24px;text-align:right;direction:rtl">
                    <p style="margin:0 0 16px;color:#e5e7eb;font-size:15px;line-height:1.8;text-align:right">
                      خوش اومدی! حساب شما با موفقیت ساخته شد.
                    </p>
                    <div style="background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.3);border-radius:10px;padding:16px;text-align:right;color:#a7f3d0;font-size:14px">
                      تاریخ ثبت‌نام: <strong style="color:#ffffff">${dateText}</strong>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td style="padding:24px;border-top:1px solid #374151;text-align:right;direction:rtl">
                    <p style="margin:0;color:#9ca3af;font-size:12px">
                      اگر این ثبت‌نام توسط شما انجام نشده، این ایمیل را نادیده بگیرید.
                    </p>
                  </td>
                </tr>
                </table>
              </center>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  });
}
