import React, { useState } from 'react';
import { Star, ShoppingBag, ShieldCheck, Mail, ArrowRight } from 'lucide-react';

// PREMIUM AGENT PANEL
export function PremiumAgentSection() {
  return (
    <div className="space-y-6">
      <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg">
        <h3 className="font-bold text-amber-950 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-amber-600" />
          প্রিমিয়াম এজেন্ট প্যানেল
        </h3>
        <p className="text-xs text-amber-800 mt-1">
          আমাদের এজেন্টের সদস্য হয়ে বিশেষ বিশেষ টুলস এবং দ্রুত সার্ভিস সুবিধার মাধ্যমে আপনার গ্রাহকদের আরও উন্নত সেবা প্রদান করুন।
        </p>
      </div>

      <div className="bg-white p-6 border border-slate-100 rounded-xl max-w-lg mx-auto text-center space-y-4">
        <Star className="w-12 h-12 text-amber-500 mx-auto" />
        <h4 className="font-bold text-slate-800">আপনার এজেন্ট অ্যাকাউন্ট স্থিতি:</h4>
        <p className="text-xs text-slate-500">আপগ্রেড করুন এবং প্রিমিয়াম সুযোগগুলো উপভোগ করুন।</p>
        <button className="bg-amber-600 text-white font-bold py-2 px-6 rounded-lg text-xs w-full">
          এজেন্টশিপের জন্য আবেদন
        </button>
      </div>
    </div>
  );
}

// AFFILIATE SHOP SECTION
export function AffiliateShopSection() {
  return (
    <div className="space-y-4">
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg">
        <h3 className="font-bold text-blue-950 flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-blue-600" />
          ডিজিটাল এসেনশিয়াল শপ
        </h3>
        <p className="text-xs text-blue-800 mt-1">
          আপনার কাজের জন্য প্রয়োজনীয় গ্যাজেট এবং ডিভাইসসমূহ সরাসরি পার্টনার ওয়েবসাইট থেকে কিনুন।
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          { name: "বায়োমেট্রিক স্ক্যানার", price: "৩,৫০০৳", link: "#" },
          { name: "ভালো মানের ওয়েবক্যাম", price: "২,২০০৳", link: "#" },
          { name: "পেনড্রাইভ (৬৪ জিবি)", price: "৮০০৳", link: "#" },
        ].map((item, i) => (
          <div key={i} className="bg-white p-4 border border-slate-100 rounded-xl flex justify-between items-center">
            <div>
              <p className="font-bold text-xs text-slate-800">{item.name}</p>
              <p className="text-xs text-slate-500">{item.price}</p>
            </div>
            <a href={item.link} className="text-blue-600 hover:text-blue-800">
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
