'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import Swal from 'sweetalert2';
import { Mail, Lock, Eye, EyeOff, KeyRound, ArrowRight } from 'lucide-react';

function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState('email');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    otp: '',
    password: '',
    confirmPassword: '',
  });

  const requestOtpMutation = useMutation({
    onMutate: () => {
      Swal.fire({
        title: 'در حال ارسال کد...',
        theme: 'dark',
        allowOutsideClick: false,
        allowEscapeKey: false,
        showConfirmButton: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });
    },
    mutationFn: async ({ email }) => {
      const res = await fetch('http://localhost:5000/api/auth/password/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || 'ارسال کد با خطا مواجه شد');
      }
      return data;
    },
    onSuccess: () => {
      Swal.close();
      setStatusMessage('کد تأیید به ایمیل شما ارسال شد');
      setStep('otp');
    },
    onError: (error) => {
      Swal.close();
      setErrorMessage(
        error?.message || 'خطای سرور. لطفاً دوباره امتحان کنید',
      );
    },
  });

  const verifyOtpMutation = useMutation({
    onMutate: () => {
      Swal.fire({
        title: 'در حال بررسی کد...',
        theme: 'dark',
        allowOutsideClick: false,
        allowEscapeKey: false,
        showConfirmButton: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });
    },
    mutationFn: async ({ email, otp }) => {
      const res = await fetch(
        'http://localhost:5000/api/auth/password/verify-otp',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, otp }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || 'کد وارد شده نامعتبر است');
      }
      return data;
    },
    onSuccess: () => {
      Swal.close();
      setStatusMessage('کد تأیید شد. رمز جدید را وارد کنید');
      setStep('reset');
    },
    onError: (error) => {
      Swal.close();
      setErrorMessage(
        error?.message || 'خطای سرور. لطفاً دوباره امتحان کنید',
      );
    },
  });

  const resetPasswordMutation = useMutation({
    onMutate: () => {
      Swal.fire({
        title: 'در حال بازنشانی رمز...',
        theme: 'dark',
        allowOutsideClick: false,
        allowEscapeKey: false,
        showConfirmButton: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });
    },
    mutationFn: async ({ email, password, confirmPassword }) => {
      const res = await fetch(
        'http://localhost:5000/api/auth/password/reset',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, confirmPassword }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || 'بازنشانی رمز ناموفق بود');
      }
      return data;
    },
    onSuccess: () => {
      Swal.close();
      setStatusMessage('رمز عبور با موفقیت تغییر کرد');
      setStep('done');
      setTimeout(() => {
        router.push('/login');
      }, 2500);
    },
    onError: (error) => {
      Swal.close();
      setErrorMessage(
        error?.message || 'خطای سرور. لطفاً دوباره امتحان کنید',
      );
    },
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRequestOtp = () => {
    setErrorMessage('');
    setStatusMessage('');
    if (!formData.email.trim()) {
      setErrorMessage('ایمیل را وارد کنید');
      return;
    }
    requestOtpMutation.mutate({ email: formData.email.trim() });
  };

  const handleVerifyOtp = () => {
    setErrorMessage('');
    setStatusMessage('');
    if (!formData.otp.trim()) {
      setErrorMessage('کد تأیید را وارد کنید');
      return;
    }
    verifyOtpMutation.mutate({
      email: formData.email.trim(),
      otp: formData.otp.trim(),
    });
  };

  const handleResetPassword = () => {
    setErrorMessage('');
    setStatusMessage('');
    if (!formData.password || !formData.confirmPassword) {
      setErrorMessage('رمز جدید و تکرار آن را وارد کنید');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('رمز عبور و تکرار آن یکسان نیستند');
      return;
    }
    resetPasswordMutation.mutate({
      email: formData.email.trim(),
      password: formData.password,
      confirmPassword: formData.confirmPassword,
    });
  };

  const handleKeyPress = (e) => {
    if (e.key !== 'Enter') return;
    if (step === 'email') handleRequestOtp();
    if (step === 'otp') handleVerifyOtp();
    if (step === 'reset') handleResetPassword();
  };

  return (
    <div
      className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-4 dark-autofill"
      dir="rtl"
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-16 right-16 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-16 left-10 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl"></div>
      </div>

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/40">
              <KeyRound className="w-8 h-8" />
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-2">فراموشی رمز عبور</h1>
          <p className="text-gray-400">
            {step === 'email' && 'ایمیل خود را وارد کنید تا کد دریافت کنید'}
            {step === 'otp' && 'کد ارسال شده به ایمیل را وارد کنید'}
            {step === 'reset' && 'رمز جدید را تنظیم کنید'}
            {step === 'done' && 'اکنون می‌توانید وارد شوید'}
          </p>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 shadow-2xl">
          <div className="space-y-5">
            {step === 'email' && (
              <>
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium mb-2"
                  >
                    ایمیل
                  </label>
                  <div className="relative">
                    <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      onKeyPress={handleKeyPress}
                      className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-11 py-3 focus:outline-none focus:border-blue-500 transition placeholder:text-gray-500"
                      placeholder="example@email.com"
                      required
                    />
                  </div>
                </div>

                <button
                  onClick={handleRequestOtp}
                  disabled={requestOtpMutation.isPending}
                  className="w-full cursor-pointer py-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg font-semibold hover:from-blue-700 hover:to-cyan-700 transition shadow-lg shadow-blue-500/30 disabled:opacity-60"
                >
                  دریافت کد تأیید
                </button>
              </>
            )}

            {step === 'otp' && (
              <>
                <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm text-blue-200">
                  کد تأیید ارسال شد. آن را وارد کنید.
                </div>

                <div>
                  <label
                    htmlFor="otp"
                    className="block text-sm font-medium mb-2"
                  >
                    کد تأیید
                  </label>
                  <div className="relative">
                    <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      id="otp"
                      name="otp"
                      value={formData.otp}
                      onChange={handleChange}
                      onKeyPress={handleKeyPress}
                      className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-11 py-3 focus:outline-none focus:border-blue-500 transition placeholder:text-gray-500"
                      placeholder="------"
                      required
                    />
                  </div>
                </div>

                <button
                  onClick={handleVerifyOtp}
                  disabled={verifyOtpMutation.isPending}
                  className="w-full cursor-pointer py-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg font-semibold hover:from-blue-700 hover:to-cyan-700 transition shadow-lg shadow-blue-500/30 disabled:opacity-60"
                >
                  تأیید کد
                </button>
              </>
            )}

            {step === 'reset' && (
              <>
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
                  کد تأیید شد. رمز عبور جدید را وارد کنید.
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium mb-2"
                  >
                    رمز عبور جدید
                  </label>
                  <div className="relative">
                    <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      onKeyPress={handleKeyPress}
                      className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-11 py-3 focus:outline-none focus:border-emerald-500 transition placeholder:text-gray-500"
                      placeholder="حداقل 8 کاراکتر"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="block text-sm font-medium mb-2"
                  >
                    تکرار رمز عبور
                  </label>
                  <div className="relative">
                    <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      onKeyPress={handleKeyPress}
                      className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-11 py-3 focus:outline-none focus:border-emerald-500 transition placeholder:text-gray-500"
                      placeholder="رمز عبور را دوباره وارد کنید"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleResetPassword}
                  disabled={resetPasswordMutation.isPending}
                  className="w-full cursor-pointer py-3 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-lg font-semibold hover:from-emerald-700 hover:to-teal-700 transition shadow-lg shadow-emerald-500/30 disabled:opacity-60"
                >
                  تغییر رمز عبور
                </button>
              </>
            )}

            {step === 'done' && (
              <div className="rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-200 text-center">
                رمز عبور با موفقیت تغییر کرد. در حال انتقال به صفحه ورود...
              </div>
            )}

            {(errorMessage || statusMessage) && step !== 'done' && (
              <div
                className={`rounded-lg border px-4 py-3 text-sm ${
                  errorMessage
                    ? 'border-red-500/30 bg-red-500/10 text-red-200'
                    : 'border-blue-500/30 bg-blue-500/10 text-blue-200'
                }`}
              >
                {errorMessage || statusMessage}
              </div>
            )}

            <div className="flex items-center justify-between text-sm text-gray-400 pt-2">
              <Link
                href="/login"
                className="flex items-center gap-2 hover:text-white transition"
              >
                <ArrowRight className="w-4 h-4" />
                بازگشت به ورود
              </Link>
              <Link
                href="/register"
                className="text-blue-400 hover:text-blue-300 transition"
              >
                ساخت حساب جدید
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
