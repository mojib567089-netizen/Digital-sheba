import React, { useState } from 'react';
import { 
  Coins, Home, Calculator, Receipt, Printer, CheckCircle2, 
  ChevronRight, ArrowRight, BarChart2, DollarSign, RefreshCw 
} from 'lucide-react';
import { ServiceChat } from './NidServices';
import { MFS_CHARGE_LIST } from '../data';

// 12. MFS HELPER & CASH-OUT COMPARE CALCULATOR
export function BkashNagadInfo() {
  const [amount, setAmount] = useState('1000');
  const [activeMfsTab, setActiveMfsTab] = useState<'calc' | 'codes'>('calc');

  const calcAmount = parseFloat(amount) || 0;

  // bKash charges details
  const bkashAppCharge = (calcAmount * (MFS_CHARGE_LIST.bkash.appRate / 1000));
  const bkashUssdCharge = (calcAmount * (MFS_CHARGE_LIST.bkash.ussdRate / 1000));
  const bkashPriCharge = (calcAmount * (MFS_CHARGE_LIST.bkash.priNoRate / 1000));

  // Nagad charges details
  const nagadAppCharge = (calcAmount * (MFS_CHARGE_LIST.nagad.appRate / 1000));
  const nagadAppChargeWithVat = (calcAmount * (MFS_CHARGE_LIST.nagad.appRateWithVat / 1000));
  const nagadUssdCharge = (calcAmount * (MFS_CHARGE_LIST.nagad.ussdRate / 1000));

  // Find cheapest app option
  const cheapestAppAmount = Math.min(bkashAppCharge, nagadAppChargeWithVat);
  const costDifference = Math.abs(bkashAppCharge - nagadAppChargeWithVat).toFixed(2);
  const cheapestApp = bkashAppCharge < nagadAppChargeWithVat ? 'বিকাশ (bKash) অ্যাপ' : 'নগদ (Nagad) অ্যাপ';

  return (
    <div className="space-y-6">
      <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-r-lg">
        <h3 className="font-bold text-emerald-950 flex items-center gap-2">
          <Coins className="w-5 h-5 text-emerald-600" />
          বিকাশ ও নগদ ক্যাশ-আউট চার্জ ক্যালকুলেটর ও কোড ডিরেক্টরি
        </h3>
        <p className="text-xs text-emerald-700 mt-1">
          টাকার অংক দিয়ে খুব সহজে বিকাশ ও নগদের অ্যাপ এবং ডায়াল কোডের (USSD) চার্জের তুলনা করুন এবং সবচেয়ে লাভজনক ক্যাশ-আউট নির্বাচন করুন।
        </p>
      </div>

      <div className="flex border-b border-slate-100">
        <button 
          onClick={() => setActiveMfsTab('calc')}
          className={`py-2 px-4 text-xs font-bold border-b-2 transition ${
            activeMfsTab === 'calc' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500'
          }`}
        >
          চার্জ তুলনা ক্যালকুলেটর
        </button>
        <button 
          onClick={() => setActiveMfsTab('codes')}
          className={`py-2 px-4 text-xs font-bold border-b-2 transition ${
            activeMfsTab === 'codes' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500'
          }`}
        >
          USSD ডায়াল কোড গাইড
        </button>
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
        {activeMfsTab === 'calc' ? (
          <div className="space-y-5">
            {/* Amount input controller */}
            <div className="max-w-md mx-auto text-left">
              <label className="block text-xs font-bold text-slate-700 mb-1">ক্যাশ-আউট এর পরিমান (টাকা) *</label>
              <div className="flex gap-2">
                <input 
                  type="text" value={amount}
                  onChange={e => setAmount(e.target.value.replace(/\D/g, ''))}
                  placeholder="টাকার পরিমাণ লিখুন" 
                  className="flex-1 border border-slate-300 rounded-lg p-2 text-sm font-bold focus:ring-1 focus:ring-emerald-500 font-mono focus:outline-none"
                />
                <div className="flex gap-1">
                  {['500', '1000', '5000', '10000', '25000'].map((val) => (
                    <button 
                      key={val} type="button" 
                      onClick={() => setAmount(val)}
                      className="border border-slate-200 text-[10px] px-2 py-1 rounded bg-slate-50 text-slate-600 font-mono hover:bg-slate-100"
                    >
                      {val}৳
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Comparison Visualizer chart Bars */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-800 text-left">ক্যাশআউট চার্জ বিশ্লেষণপত্র:</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* BKASH BLOCK CARD */}
                <div className="border border-pink-100 rounded-xl p-4 bg-pink-50/20 text-left space-y-3">
                  <span className="text-xs font-extrabold text-pink-700">বিকাশ (bKash) চার্জ শিট:</span>
                  <div className="space-y-2 text-xs text-slate-700 font-sans">
                    <div className="flex justify-between border-b pb-1">
                      <span>বিকাশ অ্যাপ ক্যাশআউট (১৭.৫০ ৳):</span>
                      <span className="font-bold text-slate-900">{bkashAppCharge.toFixed(2)} ৳</span>
                    </div>
                    <div className="flex justify-between border-b pb-1">
                      <span>বিকাশ USSD ডায়াল (*২৪৭#১৮.৫০ ৳):</span>
                      <span className="font-bold text-slate-900">{bkashUssdCharge.toFixed(2)} ৳</span>
                    </div>
                    <div className="flex justify-between text-pink-700 font-semibold">
                      <span>প্রিয় প্রিয় এজেন্ট ক্যাশআউট (১৪.৯০ ৳):</span>
                      <span className="font-bold">{bkashPriCharge.toFixed(2)} ৳</span>
                    </div>
                  </div>
                </div>

                {/* NAGAD BLOCK CARD */}
                <div className="border border-orange-100 rounded-xl p-4 bg-orange-50/20 text-left space-y-3">
                  <span className="text-xs font-extrabold text-orange-655">নগদ (Nagad) চার্জ শিট:</span>
                  <div className="space-y-2 text-xs text-slate-700 font-sans">
                    <div className="flex justify-between border-b pb-1">
                      <span>নগদ অ্যাপ (ভ্যাট ছাড়া ১২.৫০ ৳):</span>
                      <span className="font-bold text-slate-900">{nagadAppCharge.toFixed(2)} ৳</span>
                    </div>
                    <div className="flex justify-between border-b pb-1 text-orange-650 font-semibold">
                      <span>নগদ অ্যাপ (ভ্যাটসহ ১৪.৯০ ৳):</span>
                      <span className="font-bold">{nagadAppChargeWithVat.toFixed(2)} ৳</span>
                    </div>
                    <div className="flex justify-between">
                      <span>নগদ USSD ডায়াল (*১৬৭#১৫.০০ ৳):</span>
                      <span className="font-bold text-slate-900">{nagadUssdCharge.toFixed(2)} ৳</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* SAVINGS HIGHLIGHT ALERT */}
              {calcAmount > 0 && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-3.5 rounded-lg text-xs md:text-sm font-sans font-medium flex items-center justify-between">
                  <span>
                    💡 আপনার জন্য শ্রেষ্ঠ সাশ্রয়ী অপশন হলো <span className="font-bold text-emerald-800">{cheapestApp}</span>। 
                    এতে আপনার বাচবে প্রায় <span className="font-extrabold font-mono">{costDifference} ৳</span> টাকা!
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            {/* bKash list */}
            <div className="border rounded-xl p-4 space-y-2">
              <span className="text-xs font-bold text-pink-700">বিকাশ (bKash) ডায়াল কোড: *247#</span>
              <ul className="text-xs space-y-1.5 text-slate-600 font-mono">
                <li>• ব্যালেন্স চেক: *247# ➡️ 9 (My bKash) ➡️ 1</li>
                <li>• ক্যাশআউট করতে: *247# ➡️ 5</li>
                <li>• সেন্ড মানি: *247# ➡️ 1</li>
                <li>• মোবাইল রিচার্জ: *247# ➡️ 2</li>
                <li>• পেমেন্ট করতে: *247# ➡️ 3</li>
              </ul>
            </div>
            {/* Nagad list */}
            <div className="border rounded-xl p-4 space-y-2">
              <span className="text-xs font-bold text-orange-500">নগদ (Nagad) ডায়াল কোড: *167#</span>
              <ul className="text-xs space-y-1.5 text-slate-600 font-mono">
                <li>• ব্যালেন্স চেক: *167# ➡️ PIN বা ৪ সংখ্যার পপআপ স্ক্রিন</li>
                <li>• ক্যাশআউট করতে: *167# ➡️ 1 (Cash Out)</li>
                <li>• সেন্ড মানি: *167# ➡️ 2 (Send Money)</li>
                <li>• মোবাইল রিচার্জ: *167# ➡️ 3 (Mobile Recharge)</li>
                <li>• বিল পেমেন্ট: *167# ➡️ 5 (Bill Pay)</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      <ServiceChat serviceId="bkash-nagad" serviceTitle="নগদ/বিকাশ ইনফো" />
    </div>
  );
}

// 13. LAND DEVELOPMENT TAX DUE CALCULATOR
export function LandDevelopment() {
  const [form, setForm] = useState({
    district: '', sector: 'residential', size: '10', unpaidYears: '1', holdingNo: ''
  });
  const [calculatedTax, setCalculatedTax] = useState<any>(null);

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const size = parseFloat(form.size) || 0;
    const unpaidYears = parseInt(form.unpaidYears) || 1;

    // Bangladeshi official land-rent structures (simulation guidelines)
    // Agricultural: 1 Tk per decimal, Residential: 15 Tk per decimal, Commercial: 50 Tk per decimal
    const ratePerDecimal = form.sector === 'agricultural' ? 2 : form.sector === 'residential' ? 15 : 60;
    const basicTaxPerYear = size * ratePerDecimal;
    const coreDemandTax = basicTaxPerYear * unpaidYears;
    
    // delaying penalty calculated at 6.2% simple interest per year
    const penaltyFee = unpaidYears > 1 ? (coreDemandTax * 0.062) : 0;
    const totalDuesAmount = coreDemandTax + penaltyFee;

    setCalculatedTax({
      holdingNo: form.holdingNo || 'HLD-' + Math.floor(1000 + Math.random() * 9000),
      landSize: size,
      unpaidYears: unpaidYears,
      sectorName: form.sector === 'agricultural' ? 'কৃষি জমি (Agricultural)' : form.sector === 'residential' ? 'বসতবাড়ি/আবাসিক (Residential)' : 'বাণিজ্যিক এলাকা (Commercial)',
      rate: ratePerDecimal,
      baseTax: coreDemandTax.toFixed(2),
      penalty: penaltyFee.toFixed(2),
      total: totalDuesAmount.toFixed(2),
      invoiceNo: 'LD-TX-' + Math.floor(100000 + Math.random() * 900000)
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg">
        <h3 className="font-bold text-amber-950 flex items-center gap-2">
          <Home className="w-5 h-5 text-amber-600" />
          ভূমি উন্নয়ন বার্ষিক কর (খাজনা) ক্যালকুলেটর ও দাখিলা
        </h3>
        <p className="text-xs text-amber-800 mt-1">
          জমির শ্রেণীবিভাগ (কৃষি/আবাসিক/বাণিজ্যিক) এবং ক্ষেত্রফল শতাংশ অনুযায়ী বকেয়া খাজনা হিসাব করুন এবং পেমেন্ট চালানের দাখিলা রশিদ জেনারেট করুন।
        </p>
      </div>

      <div className="bg-white p-5 border border-slate-100 rounded-xl">
        {!calculatedTax ? (
          <form onSubmit={handleCalculate} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">জমির ধরণ / বর্গের শ্রেণীভাগ *</label>
              <select 
                value={form.sector}
                onChange={e => setForm({...form, sector: e.target.value})}
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
              >
                <option value="agricultural">কৃষি জমি (বার্ষিক সর্বনিম্ন ২ টাকা শতাংশ)</option>
                <option value="residential">আবাসিক/বসতবাড়ি (বার্ষিক ১৫ টাকা শতাংশ)</option>
                <option value="commercial">বাণিজ্যিক/মিল কারখানা (বার্ষিক ৬০ টাকা শতাংশ)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">জমির পরিমাণ (শতক/শতাংশ এ) *</label>
              <input 
                type="number" required value={form.size} step="any"
                onChange={e => setForm({...form, size: e.target.value})}
                placeholder="যেমন: ১০ শতক" 
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">হোল্ডিং নম্বর (যদি থাকে)</label>
              <input 
                type="text" value={form.holdingNo}
                onChange={e => setForm({...form, holdingNo: e.target.value})}
                placeholder="যেমন: হোল্ডিং-২২/১২" 
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">বকেয়া কিস্তির সংখ্যা (বছর) *</label>
              <select 
                value={form.unpaidYears}
                onChange={e => setForm({...form, unpaidYears: e.target.value})}
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
              >
                <option value="1">বকেয়া নেই (শুধু ১ বছরের জন্য)</option>
                <option value="2">বকেয়া ২ বছরের জন্য</option>
                <option value="3">বকেয়া ৩ বছরের জন্য (সুদসহ)</option>
                <option value="5">বকেয়া ৫ বছরের দীর্ঘ বকেয়া (সুদ ও জরিমানা চালানি)</option>
              </select>
            </div>
            <div className="md:col-span-2 flex justify-end pt-2">
              <button 
                type="submit"
                className="bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2 px-6 rounded-lg text-xs shadow transition-colors"
              >
                খাজনা হিসাব করুন ও রশিদ দেখুন
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            {/* Government Land Rent Ledger Slip representation */}
            <div className="border-[6px] border-double border-green-800 p-5 rounded-2xl max-w-lg mx-auto bg-slate-50 font-sans text-left leading-relaxed text-slate-800 shadow relative select-none print-section bg-white">
              <div className="text-center space-y-1 mb-4 pb-2 border-b border-green-850/20">
                <span className="text-[10px] text-green-800 block font-bold">গণপ্রজাতন্ত্রী বাংলাদেশ সরকার - ভূমি মন্ত্রণালয়</span>
                <h4 className="text-xs md:text-sm font-extrabold text-green-900 border border-green-800 px-3 py-0.5 rounded inline-block uppercase">দাখিলা (Land Development Tax Receipt)</h4>
              </div>

              <div className="space-y-1.5 text-xs font-mono">
                <p>দাখিলা চালান নম্বর: <span className="font-bold text-green-800">{calculatedTax.invoiceNo}</span></p>
                <p>হোল্ডিং নম্বর: <span className="font-bold text-slate-800">{calculatedTax.holdingNo}</span></p>
                <p>জমির ধরণ: <span>{calculatedTax.sectorName}</span></p>
                <p>জমির পরিমাণ: <span className="font-bold">{calculatedTax.landSize} শতক (Decimal)</span></p>
                <p>বকেয়া কিস্তি বছর: <span>{calculatedTax.unpaidYears} বছর বকেয়া</span></p>
                
                <div className="border-t border-dashed pt-2 space-y-1 mt-3">
                  <p className="flex justify-between"><span>মূল কর (Base Tax):</span> <span>{calculatedTax.baseTax} ৳</span></p>
                  <p className="flex justify-between"><span>বিলম্ব জরিমানা ফি (Penalty 6.2%):</span> <span>{calculatedTax.penalty} ৳</span></p>
                  <p className="flex justify-between font-extrabold border-t pt-1.5 text-green-800 text-sm"><span>মোট আদায়কৃত খাজনা:</span> <span>{calculatedTax.total} ৳</span></p>
                </div>
              </div>

              <div className="flex justify-between items-center text-[9px] text-slate-400 border-t border-dashed pt-4 mt-4">
                <span>ভূমি উপ-কমিশনার কার্যালয়</span>
                <span className="text-emerald-600 font-bold">পরিসোধিত (PAID - Online Clear)</span>
              </div>
            </div>

            <div className="flex justify-center gap-3">
              <button onClick={() => window.print()} className="bg-amber-600 hover:bg-amber-700 text-white text-xs px-4 py-2 rounded-lg font-bold shadow flex items-center gap-1.5">
                <Printer className="w-4 h-4" /> খাজনা রশিদ প্রিন্ট করুন
              </button>
              <button onClick={() => setCalculatedTax(null)} className="bg-slate-200 text-slate-800 text-xs px-4 py-1.5 rounded-lg">নতুন হিসাব করুন</button>
            </div>
          </div>
        )}
      </div>

      <ServiceChat serviceId="land-tax" serviceTitle="ভূমি উন্নয়ন সার্ভিস" />
    </div>
  );
}
