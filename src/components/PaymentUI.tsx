import React, { useState } from 'react';

export function PaymentGateway({ amount, onSuccess }: { amount: number, onSuccess: () => void }) {
  const [method, setMethod] = useState<'bKash' | 'Nagad' | null>(null);
  const [txnId, setTxnId] = useState('');
  const [senderNum, setSenderNum] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [captchaVal] = useState(Math.floor(1000 + Math.random() * 9000).toString());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (captcha !== captchaVal) {
      alert('ভুল ক্যাপচা! দয়া করে আবার চেষ্টা করুন।');
      return;
    }
    
    // Submit to server
    const response = await fetch('/api/submit-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, paymentMethod: method, senderNum, txnId })
    });
    
    const data = await response.json();
    if (data.success) {
      alert('পেমেন্ট রিকোয়েস্ট জমা হয়েছে। ম্যানুয়ালি ভেরিফিকেশনের পর আপনার সার্ভিস চালু হবে। আইডি: ' + data.paymentId);
      onSuccess();
    } else {
      alert('পেমেন্ট জমা দিতে সমস্যা হয়েছে, অনুগ্রহ করে আবার চেষ্টা করুন।');
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200">
      <h3 className="font-bold text-lg mb-4 text-slate-800">পেমেন্ট মেথড নির্বাচন করুন ({amount} BDT)</h3>
      
      {!method ? (
        <div className="grid grid-cols-2 gap-4">
          <button onClick={() => setMethod('bKash')} className="bg-pink-600 text-white p-3 rounded-lg font-bold">bKash</button>
          <button onClick={() => setMethod('Nagad')} className="bg-orange-600 text-white p-3 rounded-lg font-bold">Nagad</button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-slate-600">
            দয়া করে {method === 'bKash' ? 'বিকাশ (01xxxxxxxxx)' : 'নগদ (01xxxxxxxxx)'} নাম্বারে {amount} টাকা সেন্ড মানি বা ক্যাশ আউট করুন।
          </p>
          <input type="text" placeholder="ট্রানজেকশন আইডি (TxnID)" className="w-full border p-2 rounded" value={txnId} onChange={e => setTxnId(e.target.value)} required />
          <input type="text" placeholder="যে নাম্বার থেকে পাঠিয়েছেন" className="w-full border p-2 rounded" value={senderNum} onChange={e => setSenderNum(e.target.value)} required />
          
          <div className="flex gap-2 items-center">
            <span className="bg-slate-200 p-2 font-mono font-bold tracking-widest">{captchaVal}</span>
            <input type="text" placeholder="ক্যাপচা লিখুন" className="w-full border p-2 rounded" value={captcha} onChange={e => setCaptcha(e.target.value)} required />
          </div>
          
          <button type="submit" className="w-full bg-emerald-600 text-white p-3 rounded-lg font-bold">পেমেন্ট কনফার্ম করুন</button>
        </form>
      )}
    </div>
  );
}
