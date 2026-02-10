import { Zap } from 'lucide-react';

const AuthHeader = () => (
  <div className="text-center mb-8">
    <div className="flex justify-center mb-4">
      <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/50">
        <Zap className="w-8 h-8" />
      </div>
    </div>

    <h1 className="text-3xl font-bold mb-2">به جمع ما بپیوند!</h1>
    <p className="text-gray-400">ثبت‌نام رایگان و شروع ماجراجویی</p>
  </div>
);

export default AuthHeader;
