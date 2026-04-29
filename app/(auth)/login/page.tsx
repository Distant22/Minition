'use client'
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // 模擬登入：把登入狀態存進 LocalStorage
    localStorage.setItem("minition_user", JSON.stringify({ email, isLoggedIn: true }));
    // 跳轉到主程式
    router.push("/");
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white px-6">
        <div className="w-full max-w-[400px] space-y-8 px-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <div className="text-center space-y-2">
                {/* 幫 Logo 加個小旋轉動畫 */}
                <div className="text-5xl mb-4 inline-block hover:rotate-12 transition-transform cursor-default">🚀</div>
                <h1 className="text-3xl font-bold text-[#37352f] tracking-tight">登入 Minition</h1>
                <p className="text-gray-500 text-sm">您的個人專屬靈感空間</p>
            </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">
              電子郵件
            </label>
            <input
              type="email"
              required
              placeholder="輸入您的 Email..."
              className="w-full px-4 py-2 bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all shadow-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 bg-[#37352f] text-white rounded-md hover:bg-black transition-all font-medium shadow-md active:scale-[0.98]"
          >
            登入並開始使用
          </button>
        </form>

        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-gray-200"></span></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-gray-400 font-medium">或是</span></div>
        </div>

        <button className="w-full py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition flex items-center justify-center gap-2 text-sm font-medium">
          使用 Google 帳號登入
        </button>
      </div>
    </div>
  );
}