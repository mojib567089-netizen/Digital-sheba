import React, { useState } from 'react';
import { ShieldCheck, User, Lock, Mail } from 'lucide-react';

export function AuthGate({ onAuthenticated }: { onAuthenticated: () => void }) {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-8 max-w-sm w-full shadow-2xl border border-slate-200">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-slate-800">
            {isLogin ? 'আপনার অ্যাকাউন্টে লগইন করুন' : 'নতুন অ্যাকাউন্ট তৈরি করুন'}
          </h2>
          <p className="text-xs text-slate-500 mt-2">এনআইডি সেবাসমূহের জন্য রেজিস্ট্রেশন আবশ্যক।</p>
        </div>

        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onAuthenticated(); }}>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase">ইমেইল বা ফোন</label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-9 text-xs" required />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase">পাসওয়ার্ড</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input type="password" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-9 text-xs" required />
            </div>
          </div>
          <button type="submit" className="w-full bg-emerald-600 text-white font-bold py-2 rounded-lg text-xs hover:bg-emerald-700 transition">
            {isLogin ? 'লগইন' : 'রেজিস্ট্রেশন'}
          </button>
        </form>

        <p className="text-[10px] text-center mt-4 text-slate-500">
          {isLogin ? 'অ্যাকাউন্ট নেই?' : 'ইতিমধ্যে অ্যাকাউন্ট আছে?'}
          <button onClick={() => setIsLogin(!isLogin)} className="text-emerald-600 font-bold ml-1 hover:underline">
            {isLogin ? 'রেজিস্ট্রেশন করুন' : 'লগইন করুন'}
          </button>
        </p>
      </div>
    </div>
  );
}
