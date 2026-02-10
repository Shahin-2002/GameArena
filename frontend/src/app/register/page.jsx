'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Check,
} from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import Swal from 'sweetalert2';
import BackgroundEffects from './components/BackgroundEffects';
import AuthHeader from './components/AuthHeader';
import FormDivider from './components/FormDivider';
import SocialLogin from './components/SocialLogin';
import OtpSection from './components/OtpSection';
import StatusMessage from './components/StatusMessage';
import DoneMessage from './components/DoneMessage';
import PasswordStrengthIndicator from './components/PasswordStrengthIndicator';

function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [step, setStep] = useState('form');
  const [otp, setOtp] = useState('');
  const router = useRouter();
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [googleReady, setGoogleReady] = useState(false);
  const [googleInFlight, setGoogleInFlight] = useState(false);
  const googleInitializedRef = useRef(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    terms: false,
  });
  const [passwordStrength, setPasswordStrength] = useState(0);
  const registerMutation = useMutation({
    onMutate: () => {
      Swal.fire({
        title: 'در حال ثبت نام...',
        theme: 'dark',
        allowOutsideClick: false,
        allowEscapeKey: false,
        showConfirmButton: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });
    },
    mutationFn: async (payload) => {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || 'خطای سرور. لطفاً دوباره امتحان کنید');
      }
      return data;
    },
    onSuccess: () => {
      Swal.close();
      setStatusMessage('کد تأیید به ایمیل شما ارسال شد');
      setStep('otp');
    },
  });
  const verifyOtpMutation = useMutation({
    onMutate: () => {
      Swal.fire({
        title: 'در حال بررسی کد تأیید...',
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
      const res = await fetch('http://localhost:5000/api/auth/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || 'خطای سرور. لطفاً دوباره امتحان کنید');
      }
      return data;
    },
    onSuccess: () => {
      Swal.close();
      setStatusMessage('ثبت‌نام با موفقیت تکمیل شد');
      setStep('done');
      setTimeout(() => {
        router.push('/login');
      }, 3000);
    },
    onError: (error) => {
      Swal.close();
      const message =
        error?.message || 'کد تأیید نامعتبر است. لطفاً دوباره امتحان کنید';
      setErrorMessage(message);
      Swal.fire({
        title: 'خطا در تأیید کد',
        text: message,
        icon: 'error',
        theme: 'dark',
        confirmButtonText: 'باشه',
      });
    },
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (window.google?.accounts?.id) {
      setGoogleReady(true);
      return;
    }

    const existingScript = document.querySelector(
      'script[data-google-identity]'
    );

    if (existingScript) {
      existingScript.addEventListener('load', () => {
        if (window.google?.accounts?.id) {
          setGoogleReady(true);
        }
      });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.googleIdentity = 'true';
    script.onload = () => {
      if (window.google?.accounts?.id) {
        setGoogleReady(true);
      }
    };
    script.onerror = () => {
      setErrorMessage('خطا در بارگذاری سرویس گوگل');
    };
    document.body.appendChild(script);
  }, []);

  const startGoogleAuth = async () => {
    setErrorMessage('');
    setStatusMessage('');

    if (!googleReady || !window.google?.accounts?.id) {
      setErrorMessage('سرویس گوگل آماده نیست. لطفاً دوباره تلاش کنید.');
      return;
    }

    if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
      setErrorMessage('Google Client ID تنظیم نشده است.');
      return;
    }

    setGoogleInFlight(true);

    if (!googleInitializedRef.current) {
      window.google.accounts.id.initialize({
        client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
        callback: async (response) => {
          if (!response?.credential) {
            setErrorMessage('توکن گوگل دریافت نشد.');
            setGoogleInFlight(false);
            return;
          }

          try {
            const res = await fetch('http://localhost:5000/api/auth/google', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              credentials: 'include',
              body: JSON.stringify({
                idToken: response.credential,
                rememberMe: false,
              }),
            });

            const data = await res.json();

            if (!res.ok) {
              setErrorMessage(data?.message || 'خطا در ورود با گوگل');
              setGoogleInFlight(false);
              return;
            }

            setStatusMessage('ثبت‌نام/ورود با گوگل انجام شد');
            setStep('done');
          } catch (err) {
            setErrorMessage('خطای سرور. لطفاً دوباره امتحان کنید');
          } finally {
            setGoogleInFlight(false);
          }
        },
      });
      googleInitializedRef.current = true;
    }

    window.google.accounts.id.prompt((notification) => {
      if (
        notification.isNotDisplayed() ||
        notification.isSkippedMoment() ||
        notification.isDismissedMoment()
      ) {
        setGoogleInFlight(false);
      }
    });
  };

  const handleSubmit = async () => {
    setErrorMessage('');
    setStatusMessage('');

    if (formData.password !== formData.confirmPassword) {
      alert('رمز عبور و تکرار آن مطابقت ندارند');
      return;
    }

    if (!formData.terms) {
      alert('لطفاً شرایط و قوانین را بپذیرید');
      return;
    }

    const payload = {
      username: formData.username,
      email: formData.email,
      password: formData.password,
      confirmPassword: formData.confirmPassword,
    };

    registerMutation.mutate(payload);
  };

  const handleVerifyOtp = async () => {
    setErrorMessage('');
    setStatusMessage('');

    if (!otp.trim()) {
      setErrorMessage('کد تأیید وارد شده نامعتبر است');
      return;
    }

    verifyOtpMutation.mutate({ email: formData.email, otp });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    // بررسی امنیت پسوورد 
    if (name === 'password') {
      let strength = 0;
      if (value.length >= 8) strength++;
      if (/[a-z]/.test(value) && /[A-Z]/.test(value)) strength++;
      if (/\d/.test(value)) strength++;
      if (/[^a-zA-Z\d]/.test(value)) strength++;
      setPasswordStrength(strength);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      if (step === 'form') {
        handleSubmit();
      } else if (step === 'otp') {
        handleVerifyOtp();
      }
    }
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength === 0) return 'bg-gray-700';
    if (passwordStrength === 1) return 'bg-red-500';
    if (passwordStrength === 2) return 'bg-yellow-500';
    if (passwordStrength === 3) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength === 0) return '';
    if (passwordStrength === 1) return 'ضعیف';
    if (passwordStrength === 2) return 'متوسط';
    if (passwordStrength === 3) return 'خوب';
    return 'عالی';
  };

  return (
    <div
      className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-4 dark-autofill"
      dir="rtl"
    >
      {/* Background Effects */}
      <BackgroundEffects />

      <div className="relative w-full max-w-md">
        {/* Logo & Back Button */}
        <AuthHeader />

        {/* Signup Form */}
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 shadow-2xl">
          <div className="space-y-5">
            {step === 'form' && (
              <>
                {/* Username Input */}
                <div>
                  <label
                    htmlFor="username"
                    className="block text-sm font-medium mb-2"
                  >
                    نام کاربری
                  </label>
                  <div className="relative">
                    <User className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      id="username"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      onKeyPress={handleKeyPress}
                      className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-11 py-3 focus:outline-none focus:border-purple-500 transition placeholder:text-gray-500"
                      placeholder="نام کاربری خود را انتخاب کنید"
                    />
                  </div>
                </div>

                {/* Email Input */}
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
                      className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-11 py-3 focus:outline-none focus:border-purple-500 transition placeholder:text-gray-500"
                      placeholder="example@email.com"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div>
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium mb-2"
                  >
                    رمز عبور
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
                      className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-11 py-3 focus:outline-none focus:border-purple-500 transition placeholder:text-gray-500"
                      placeholder="حداقل 8 کاراکتر"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>

                  {/* Password Strength Indicator */}
                  <PasswordStrengthIndicator
                    hasPassword={Boolean(formData.password)}
                    passwordStrength={passwordStrength}
                    getPasswordStrengthColor={getPasswordStrengthColor}
                    getPasswordStrengthText={getPasswordStrengthText}
                  />
                </div>

                {/* Confirm Password Input */}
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
                      className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-11 py-3 focus:outline-none focus:border-purple-500 transition placeholder:text-gray-500"
                      placeholder="رمز عبور را دوباره وارد کنید"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  {formData.confirmPassword &&
                    formData.password !== formData.confirmPassword && (
                      <p className="text-xs text-red-400 mt-1">
                        رمز عبور و تکرار آن یکسان نیستند
                      </p>
                    )}
                </div>

                {/* Terms Checkbox */}
                <div>
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <div className="relative flex items-center justify-center mt-0.5">
                      <input
                        type="checkbox"
                        name="terms"
                        checked={formData.terms}
                        onChange={handleChange}
                        className="w-5 h-5 rounded border-gray-700 bg-gray-900 text-purple-600 focus:ring-purple-500 focus:ring-offset-0 cursor-pointer"
                      />
                      {formData.terms && (
                        <Check className="w-3 h-3 text-white absolute pointer-events-none" />
                      )}
                    </div>
                    <span className="text-sm text-gray-400 leading-relaxed">
                      با ثبت‌نام،{' '}
                      <Link
                        href="rules"
                        className="text-purple-400 hover:text-purple-300 transition"
                      >
                        قوانین و مقررات
                      </Link>{' '}
                      و{' '}
                      <Link
                        href="/rules"
                        className="text-purple-400 hover:text-purple-300 transition"
                      >
                        حریم خصوصی
                      </Link>{' '}
                      را می‌پذیرم
                    </span>
                  </label>
                </div>

                {/* Submit Button */}
                <button
                  onClick={handleSubmit}
                  className="w-full py-3 cursor-pointer bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition shadow-lg shadow-purple-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!formData.terms || registerMutation.isPending}
                >
                  ثبت‌نام رایگان
                </button>

                {/* Divider */}

                <FormDivider />

                {/* Social Login */}
                <SocialLogin
                  onGoogleClick={startGoogleAuth}
                  googleReady={googleReady}
                  googleInFlight={googleInFlight}
                />

                {/* Login Link */}
                <div className="mt-6 text-center">
                  <p className="text-sm text-gray-400">
                    قبلاً ثبت‌نام کرده‌اید؟{' '}
                    <a
                      href="/login"
                      className="text-purple-400 hover:text-purple-300 font-semibold transition"
                    >
                      وارد شوید
                    </a>
                  </p>
                </div>
              </>
            )}

            {step === 'otp' && (
              <OtpSection
                otp={otp}
                onOtpChange={(e) => setOtp(e.target.value)}
                onKeyPress={handleKeyPress}
                onVerify={handleVerifyOtp}
                isPending={verifyOtpMutation.isPending}
              />
            )}

            {step === 'done' && <DoneMessage />}

            <StatusMessage
              errorMessage={errorMessage}
              statusMessage={statusMessage}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignupPage;

