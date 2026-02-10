import { Mail } from 'lucide-react';

const OtpSection = ({
  otp,
  onOtpChange,
  onKeyPress,
  onVerify,
  isPending,
}) => (
  <>
    <div className="rounded-lg border border-purple-500/30 bg-purple-500/10 px-4 py-3 text-sm text-purple-200">
      کد تأیید به ایمیل شما ارسال شد. لطفاً کد را وارد کنید.
    </div>

    <div>
      <label htmlFor="otp" className="block text-sm font-medium mb-2">
        کد تأیید
      </label>
      <div className="relative">
        <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          id="otp"
          name="otp"
          value={otp}
          onChange={onOtpChange}
          onKeyPress={onKeyPress}
          className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-11 py-3 focus:outline-none focus:border-purple-500 transition placeholder:text-gray-500"
          placeholder="------"
        />
      </div>
    </div>

    <button
      onClick={onVerify}
      className="w-full py-3 cursor-pointer bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition shadow-lg shadow-purple-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
      disabled={isPending}
    >
      تأیید و تکمیل ثبت‌نام
    </button>
  </>
);

export default OtpSection;
