import React, { useState, useEffect } from 'react';
import { 
  Smartphone, MapPin, MessageSquare, Compass, Activity, 
  Search, Hash, AlertTriangle, CheckCircle, BarChart2, ShieldCheck, Mail, Phone, Clock 
} from 'lucide-react';
import { MOCK_CELL_TOWERS, MFS_CHARGE_LIST } from '../data';
import { ServiceChat } from './NidServices';

// 3. IMI & NID TO ALL NUMBER (SIM SUBSCRIBER REGISTRY CHECKER & IMEI COMPLIANCE)
export function SimCheck() {
  const [nid4, setNid4] = useState('');
  const [hasCheckedSim, setHasCheckedSim] = useState(false);
  const [simResults, setSimResults] = useState<any>(null);

  const [imei, setImei] = useState('');
  const [imeiChecked, setImeiChecked] = useState(false);
  const [imeiResult, setImeiResult] = useState<any>(null);

  const handleSimCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (nid4.length < 4) return;
    
    // Simulate SIM dialing count against NID (*16001#)
    setSimResults({
      gpCount: Math.floor(1 + Math.random() * 4),
      robiCount: Math.floor(Math.random() * 3),
      blCount: Math.floor(Math.random() * 2),
      teletalkCount: Math.floor(1),
      nidSuffix: nid4,
      numbers: [
        { operator: 'Grameenphone', number: '01711-***' + Math.floor(100 + Math.random() * 900) },
        { operator: 'Grameenphone', number: '01754-***' + Math.floor(100 + Math.random() * 900) },
        { operator: 'Robi Corporate', number: '01819-***' + Math.floor(100 + Math.random() * 900) },
        { operator: 'Banglalink', number: '01915-***' + Math.floor(100 + Math.random() * 900) },
        { operator: 'Teletalk Government', number: '01550-***' + Math.floor(100 + Math.random() * 900) }
      ]
    });
    setHasCheckedSim(true);
  };

  const handleImeiCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (imei.length < 15) return;
    
    // Simulate BTRC NEIR Handset Compliance search
    const isCompliant = parseInt(imei.charAt(0)) % 2 === 0 || imei.endsWith('9') || imei.endsWith('5');
    setImeiResult({
      imeiNo: imei,
      status: isCompliant ? 'Compliant' : 'Non-Compliant',
      deviceModel: ['Samsung Galaxy S24 Ultra', 'iPhone 15 Pro Max', 'Xiaomi Redmi Note 13', 'Realme Pro 12'][Math.floor(Math.random() * 4)],
      message: isCompliant 
        ? 'আপনার মোবাইল হ্যান্ডসেটটি বৈধভাবে আমদানিকৃত এবং বিটিআরসি (BTRC) সার্ভার ডাটাবেজে নথিবদ্ধ রয়েছে।' 
        : 'সতর্কতা: আপনার সেটটি বিটিআরসি ডাটাবেজে পাওয়া যায়নি। দয়া করে বৈধ ভ্যাট ইনভয়েস সহ হ্যান্ডসেট নিবন্ধনের জন্য অনলাইন আবেদন দাখিল করুন।'
    });
    setImeiChecked(true);
  };

  return (
    <div className="space-y-6">
      <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-r-lg">
        <h3 className="font-bold text-emerald-950 flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-emerald-600" />
          সিম সাবস্ক্রাইবার ও হ্যান্ডসেট আইএমইআই (NEIR) ভেরিফিকেশন
        </h3>
        <p className="text-xs text-emerald-700 mt-1">
          ১. দেখতে চান আপনার এনআইডি কার্ড দিয়ে কতটি সিম রেজিস্ট্রেশন করা? (*16001# ডায়াল স্লিপ)<br/>
          ২. আপনার মোবাইল ফোনের ১৫ ডিজিটের IMEI নাম্বার চেক করে বৈধ হ্যান্ডসেট কিনা তা নিশ্চিত হোন।
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* SIM CHECK CARD */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4 text-left">
          <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 border-b pb-2">
            <Hash className="w-4.5 h-4.5 text-emerald-600" />
            এনআইডি সিম রেজিস্ট্রেশন চেক (Dial *16001#)
          </h4>
          
          {!hasCheckedSim ? (
            <form onSubmit={handleSimCheck} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">এনআইডি কার্ডের শেষ ৪ ডিজিট লিখুন *</label>
                <input 
                  type="text" required maxLength={4} value={nid4}
                  onChange={e => setNid4(e.target.value.replace(/\D/g, ''))}
                  placeholder="যেমন: ৪২৫১" 
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none tracking-widest font-bold"
                />
              </div>
              <button 
                type="submit" disabled={nid4.length < 4}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 rounded-lg text-xs"
              >
                নিবন্ধিত সিমের সংখ্যা দেখুন
              </button>
            </form>
          ) : (
            <div className="space-y-3">
              <div className="bg-slate-50 border rounded-lg p-3 text-xs leading-relaxed text-slate-700 space-y-1.5 font-mono">
                <p className="font-bold text-slate-800 border-b pb-1 text-center">নিবন্ধিত মোবাইল সিম তালিকা</p>
                <p className="text-[10px] text-slate-400">এনআইডি শেষ ডিজিট: XXX-XXX-{simResults.nidSuffix}</p>
                
                <div className="space-y-1 pt-1.5">
                  <div className="flex justify-between"><span>Grameenphone (GP):</span> <span className="font-bold text-emerald-700">{simResults.gpCount}টি সিম</span></div>
                  <div className="flex justify-between"><span>Robi (R):</span> <span className="font-bold text-red-600">{simResults.robiCount}টি সিম</span></div>
                  <div className="flex justify-between"><span>Banglalink (BL):</span> <span className="font-bold text-orange-600">{simResults.blCount}টি সিম</span></div>
                  <div className="flex justify-between"><span>Teletalk (TT):</span> <span className="font-bold text-green-700">{simResults.teletalkCount}টি সিম</span></div>
                </div>
                
                <div className="border-t pt-2 space-y-1">
                  <p className="text-[10px] font-bold text-slate-500">কিছু স্যাম্পল তালিকা (সুরক্ষার জন্য আংশিক লুকানো):</p>
                  {simResults.numbers.map((sim: any, idx: number) => (
                    <div key={idx} className="flex justify-between text-[11px] bg-white p-1 rounded border border-slate-100">
                      <span>{sim.operator}</span>
                      <span className="font-bold">{sim.number}</span>
                    </div>
                  ))}
                </div>
              </div>
              <button 
                onClick={() => setHasCheckedSim(false)}
                className="w-full bg-slate-100 text-slate-800 border hover:bg-slate-200 py-1 px-3 rounded-lg text-xs font-semibold"
              >
                আবার পরীক্ষা করুন
              </button>
            </div>
          )}
        </div>

        {/* IMEI VALIDATING CARD */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4 text-left">
          <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 border-b pb-2">
            <ShieldCheck className="w-4.5 h-4.5 text-blue-600" />
            BTRC হ্যান্ডসেট IMEI পরীক্ষা (NEIR ডাটাবেজ)
          </h4>
          
          {!imeiChecked ? (
            <form onSubmit={handleImeiCheck} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">মোবাইলের ১৫ ডিজিটের IMEI নাম্বার *</label>
                <div className="space-y-1">
                  <input 
                    type="text" required maxLength={15} value={imei}
                    onChange={e => setImei(e.target.value.replace(/\D/g, ''))}
                    placeholder="IMEI কোড লিখুন (ডায়াল করুন *#06#)" 
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none font-mono"
                  />
                  <div className="flex justify-between">
                    <span className="text-[10px] text-slate-400">১৫ সংখ্যার ইউনিক আইডেন্টিটি নম্বর।</span>
                    <button 
                      type="button" 
                      onClick={() => setImei('358925102948275')} 
                      className="text-[10px] text-blue-600 underline font-semibold hover:text-blue-800"
                    >
                      পরীক্ষামূলক IMEI দিন
                    </button>
                  </div>
                </div>
              </div>
              <button 
                type="submit" disabled={imei.length < 15}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg text-xs"
              >
                হ্যান্ডসেট ডাটা ভেরিফাই করুন
              </button>
            </form>
          ) : (
            <div className="space-y-3">
              <div className={`p-4 rounded-lg text-xs leading-relaxed border space-y-2 ${
                imeiResult.status === 'Compliant' 
                  ? 'bg-green-50 border-green-200 text-green-900 shadow-inner' 
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}>
                <div className="flex items-center gap-2 font-bold">
                  {imeiResult.status === 'Compliant' ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-red-600 animate-bounce" />
                  )}
                  <span>স্ট্যাটাস: {imeiResult.status === 'Compliant' ? 'বৈধ হ্যান্ডসেট' : 'অবৈধ হ্যান্ডসেট সতর্কতা'}</span>
                </div>
                <p className="font-mono text-[10px]">IMEI: {imeiResult.imeiNo}</p>
                <p>ডিভাইস মডেল (অনুমিত): <span className="font-bold">{imeiResult.deviceModel}</span></p>
                <p className="border-t border-slate-200 pt-2">{imeiResult.message}</p>
              </div>
              <button 
                onClick={() => setImeiChecked(false)}
                className="w-full bg-slate-100 text-slate-800 border hover:bg-slate-200 py-1.5 rounded-lg text-xs font-semibold"
              >
                অন্য IMEI যাচাই করুন
              </button>
            </div>
          )}
        </div>
      </div>

      <ServiceChat serviceId="sim-check" serviceTitle="IMI & NID To all number" />
    </div>
  );
}

// 6. NUMBER TO LOCATION MAP RADAR TRIANGULATION SIMULATION
export function NumberLocation() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [tracking, setTracking] = useState(false);
  const [trackProgress, setTrackProgress] = useState(0);
  const [trackedData, setTrackedData] = useState<any>(null);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.length < 11) return;
    
    setTracking(true);
    setTrackProgress(10);
    setTrackedData(null);

    // Dynamic Tracking Progress Loop
    const timer = setInterval(() => {
      setTrackProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setTracking(false);
          const first3 = phoneNumber.substring(0, 3);
          const telcoName = first3 === '017' || first3 === '013' ? 'Grameenphone' 
                          : first3 === '018' ? 'Robi Axiata' 
                          : first3 === '019' || first3 === '014' ? 'Banglalink' 
                          : first3 === '015' ? 'Teletalk' 
                          : 'Airtel Bangladesh';
          
          const randomTower = MOCK_CELL_TOWERS[Math.floor(Math.random() * MOCK_CELL_TOWERS.length)];
          setTrackedData({
            phoneNumber: phoneNumber,
            operator: telcoName,
            division: ['ঢাকা (Dhaka)', 'চট্টগ্রাম (Chattogram)', 'সিলেট (Sylhet)', 'খুলনা (Khulna)', 'রাজশাহী (Rajshahi)'][Math.floor(Math.random() * 5)],
            latitude: randomTower.lat,
            longitude: randomTower.lng,
            signalQuality: randomTower.signal,
            activeTower: randomTower.name,
            connectionType: 'Active - Cellular Roaming'
          });
          return 100;
        }
        return prev + 15;
      });
    }, 400);
  };

  return (
    <div className="space-y-6">
      <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg">
        <h3 className="font-bold text-amber-950 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-amber-600" />
          নাম্বার টু সেল-টাওয়ার লোকেশন ও নেটওয়ার্ক সিগন্যাল ট্র্যাকিং
        </h3>
        <p className="text-xs text-amber-800 mt-1">
          মোবাইল নাম্বারের প্রি-ফিক্স ও নেটওয়ার্ক রোমিং গেটওয়ে স্ক্যান করে কোন অপারেটর, সেল টাওয়ার রেঞ্জ এবং আনুমানিক ডিভিশন লোকেশন তা লাইভ রাডার সিমুলেশনের মাধ্যমে দেখুন।
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* INPUT AND PROGRESS GRAPH CARD */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-widest border-b pb-2">মোবাইল ট্র্যাকিং ইনপুট</h4>
          
          <form onSubmit={handleTrack} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">১১ ডিজিটের মোবাইল নম্বর দিন *</label>
              <div className="flex gap-2">
                <input 
                  type="text" required maxLength={11} value={phoneNumber}
                  onChange={e => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                  placeholder="উদা: 017XXXXXXXX"
                  className="flex-1 border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none tracking-widest font-mono font-bold"
                />
                <button 
                  type="button" 
                  onClick={() => setPhoneNumber('01712' + Math.floor(100000 + Math.random() * 900000).toString())}
                  className="bg-slate-100 text-slate-700 px-2 rounded-lg text-[10px] font-semibold border"
                >
                  ডেমো নম্বর
                </button>
              </div>
            </div>

            <button 
              type="submit" disabled={phoneNumber.length < 11 || tracking}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2 rounded-lg text-xs shadow transition-colors flex items-center justify-center gap-2"
            >
              {tracking ? (
                <>
                  <Activity className="w-4 h-4 animate-pulse text-yellow-300" />
                  সেলুলার রাডার ত্রিভুজ ভেরিফাই হচ্ছে ({trackProgress}%)
                </>
              ) : (
                <>
                  <Compass className="w-4 h-4" /> টাওয়ার সিগন্যাল ট্র্যাক করুন
                </>
              )}
            </button>
          </form>

          {tracking && (
            <div className="space-y-2">
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div className="bg-amber-500 h-2 rounded-full transition-all duration-300" style={{ width: `${trackProgress}%` }} />
              </div>
              <p className="text-[10px] font-mono text-amber-600 animate-pulse text-center">রোমিং প্রোটোকল গেটওয়ে সিগন্যাল স্ক্যানিং চলছে...</p>
            </div>
          )}

          {trackedData && (
            <div className="bg-slate-50 border rounded-lg p-4 text-xs font-mono text-slate-700 space-y-2 text-left">
              <span className="block font-bold text-slate-900 border-b pb-1 text-center">টাওয়ার লোকেশন আইডেন্টিটি</span>
              <p className="flex justify-between"><span>মোবাইল নম্বর:</span> <span className="font-bold text-slate-900">{trackedData.phoneNumber}</span></p>
              <p className="flex justify-between"><span>অপারেটর:</span> <span className="font-bold text-emerald-600">{trackedData.operator}</span></p>
              <p className="flex justify-between"><span>আনুমানিক ডিভিশন:</span> <span>{trackedData.division}</span></p>
              <p className="flex justify-between"><span>সর্বশেষ কানেক্টেড টাওয়ার:</span> <span className="font-bold text-indigo-700 text-[10px]">{trackedData.activeTower}</span></p>
              <p className="flex justify-between"><span>সিগন্যাল ক্ষমতা:</span> <span className="text-emerald-700 font-bold">{trackedData.signalQuality}</span></p>
              <p className="flex justify-between"><span>ভৌগলিক স্থানাঙ্ক:</span> <span className="text-[10px]">{trackedData.latitude}° N, {trackedData.longitude}° E</span></p>
            </div>
          )}
        </div>

        {/* HIGH TECH RADAR VISUAL MAP CARD */}
        <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-md flex flex-col justify-between text-left">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-3">
            <span className="text-xs font-bold text-slate-400">লাইভ সেলুলার রাডার ম্যাপ</span>
            <div className={`w-2.5 h-2.5 rounded-full ${tracking ? 'bg-red-500 animate-ping' : trackedData ? 'bg-emerald-500' : 'bg-slate-500'}`} />
          </div>

          {/* Interactive Radar SVG Screen */}
          <div className="relative flex-1 min-h-[180px] bg-black/40 rounded-xl overflow-hidden border border-slate-800 flex flex-col items-center justify-center p-4">
            {/* Grid Line */}
            <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 opacity-10 border-slate-700 select-none pointer-events-none">
              {Array.from({ length: 36 }).map((_, i) => <div key={i} className="border border-slate-400" />)}
            </div>

            {tracking ? (
              <div className="space-y-3 text-center z-10">
                {/* SVG pulsing circles */}
                <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                  <div className="absolute w-16 h-16 rounded-full border-2 border-amber-500/80 animate-ping" />
                  <div className="absolute w-10 h-10 rounded-full border border-amber-500/50 animate-pulse" />
                  <Compass className="w-8 h-8 text-amber-500 animate-spin" />
                </div>
                <p className="text-[10px] font-mono text-amber-500">GSM/WCDMA সিগন্যাল লিঙ্কআপ...</p>
              </div>
            ) : trackedData ? (
              <div className="w-full text-center space-y-2 z-10">
                {/* Tower marker dot in HTML */}
                <div className="relative w-12 h-12 mx-auto flex items-center justify-center mb-1">
                  <div className="absolute w-12 h-12 rounded-full bg-emerald-500/30 animate-pulse" />
                  <MapPin className="w-7 h-7 text-emerald-400 drop-shadow" />
                </div>
                <div className="text-[11px] space-y-1 font-mono text-slate-300">
                  <p className="text-emerald-400 font-bold">{trackedData.activeTower}</p>
                  <p className="text-[9px] text-slate-500">Signal Ping: {Math.floor(15 + Math.random() * 45)}ms • SNR: 18.2 dB</p>
                  <div className="inline-block bg-slate-800 text-slate-300 text-[8px] py-0.5 px-2 rounded mt-1.5">
                    LAT/LNG: {trackedData.latitude}, {trackedData.longitude}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-slate-650 p-4 space-y-2">
                <Compass className="w-12 h-12 text-slate-700 mx-auto" />
                <p className="text-[11px] text-slate-400">অনুগ্রহ করে বামে একটি মোবাইল নম্বর টাইপ করে "ট্র্যাক করুন" লিংকে ক্লিক করুন।</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <ServiceChat serviceId="num-location" serviceTitle="নাম্বার টু লোকেশন" />
    </div>
  );
}

// 7. CALL/SMS LIST DETAIL LOG VISUALIZER
export function CallSmsList() {
  const [logs, setLogs] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);

  const generateSampleLogs = () => {
    // Generate 15 sample logs with famous common names
    const names = ['Ammu (আম্মু)', 'Abbu (আব্বু)', 'Ghar (বাসা)', 'Karim (Manager)', 'Shop (দোকান)', 'Sujon (Friend)', 'Bkash SMS', 'Nagad Utility'];
    const operators = ['Grameenphone', 'Robi', 'Banglalink', 'Teletalk'];
    
    let simulated: any[] = [];
    for (let i = 0; i < 15; i++) {
      const type = Math.random() > 0.4 ? 'Call' : 'SMS';
      const contact = names[Math.floor(Math.random() * names.length)];
      const durationSec = type === 'Call' ? Math.floor(10 + Math.random() * 450) : 0;
      const amount = type === 'Call' ? Number((durationSec * 0.015).toFixed(2)) : 0.35; // 0.90 paisa minute / 35 paisa sms
      
      simulated.push({
        id: i + 1,
        type,
        contact,
        time: ['আজ সকাল ১০:২৪', 'আজ দুপুর ১২:১০', 'গতকাল বিকল ৪:৩০', 'গতকাল রাত ৯:১৫', '৩ দিন আগে'][Math.floor(Math.random() * 5)],
        operator: operators[Math.floor(Math.random() * operators.length)],
        duration: type === 'Call' ? `${Math.floor(durationSec / 60)}মি: ${durationSec % 60}সে:` : '১টি টেক্সট',
        cost: `${amount} ৳`,
        rawCost: amount
      });
    }

    setLogs(simulated);

    // Compute simple analytics summary for graphs
    const totalCost = simulated.reduce((acc, curr) => acc + curr.rawCost, 0).toFixed(2);
    const callCount = simulated.filter(l => l.type === 'Call').length;
    const smsCount = simulated.filter(l => l.type === 'SMS').length;
    
    setAnalytics({
      totalCost,
      callCount,
      smsCount,
      spamCount: Math.floor(Math.random() * 3),
      gpShare: Math.floor(30 + Math.random() * 50)
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-sky-50 border-l-4 border-sky-500 p-4 rounded-r-lg">
        <h3 className="font-bold text-sky-950 flex items-center gap-2">
          <Activity className="w-5 h-5 text-sky-600" />
          কল হিস্ট্রি এবং এসএমএস লোগ অ্যানালিটিক্স প্যানেল
        </h3>
        <p className="text-xs text-sky-700 mt-1">
          আপনার ফোনের ব্যাকআপ এক্সপোর্ট করা এক্সেল বা ভিউ লগ আপলোড করুন অথবা ডিনামিক স্যাম্পল ডাটা জেনারেট করে অপারেটর ভিত্তিক খরচ ও যোগাযোগের চমৎকার গ্রাফিকাল ড্যাশবোর্ড দেখুন।
        </p>
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4">
        {/* ACTION PANEL */}
        <div className="flex justify-between items-center bg-slate-50 p-4 rounded-lg flex-wrap gap-2">
          <span className="text-xs font-bold text-slate-700">ডিভাইস লগস প্রসেসর</span>
          <button 
            onClick={generateSampleLogs}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-1.5 px-4 rounded text-xs transition"
          >
            মোবাইল লগস জেনারেট করুন
          </button>
        </div>

        {/* ANALYTICS HUD */}
        {analytics && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-3.5 rounded-xl text-left shadow">
              <span className="text-[10px] uppercase font-bold text-emerald-105 block">মোট টেলিযোগাযোগ ব্যয়</span>
              <span className="text-lg md:text-xl font-extrabold block">{analytics.totalCost} ৳</span>
              <span className="text-[9px] text-teal-100 block">১ মিটারে হিসাবকৃত</span>
            </div>
            <div className="bg-slate-100 p-3 rounded-xl text-left border">
              <span className="text-[10px] text-slate-500 uppercase font-bold block">মোট আউটগোয়িং কল</span>
              <span className="text-base md:text-lg font-bold text-slate-800 block flex items-center gap-1">
                <Phone className="w-4 h-4 text-emerald-600" />
                {analytics.callCount} টি কল
              </span>
            </div>
            <div className="bg-slate-100 p-3 rounded-xl text-left border">
              <span className="text-[10px] text-slate-500 uppercase font-bold block">মোট টেক্সট এসএমএস</span>
              <span className="text-base md:text-lg font-bold text-slate-800 block flex items-center gap-1">
                <Mail className="w-4 h-4 text-indigo-600" />
                {analytics.smsCount} টি SMS
              </span>
            </div>
            <div className="bg-slate-100 p-3 rounded-xl text-left border">
              <span className="text-[10px] text-slate-500 uppercase font-bold block">স্প্যাম/বিজ্ঞাপন মেসেজ</span>
              <span className="text-base md:text-lg font-bold text-slate-800 block flex items-center gap-1">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                {analytics.spamCount} টি নোটিশ
              </span>
            </div>
          </div>
        )}

        {/* LOG RECORDS TABLE */}
        {logs.length > 0 ? (
          <div className="space-y-4">
            <div className="overflow-x-auto rounded-xl border border-slate-100">
              <table className="w-full text-[11px] md:text-xs text-left text-slate-500 font-sans">
                <thead className="bg-slate-50 text-slate-700 uppercase font-bold border-b text-[10px]">
                  <tr>
                    <th className="p-3">ধরণ</th>
                    <th className="p-3">পরিচিতি</th>
                    <th className="p-3">অপারেটর</th>
                    <th className="p-3">সময়কাল</th>
                    <th className="p-3 text-right">কল স্থিতি</th>
                    <th className="p-3 text-right text-emerald-600">খরচ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="p-3">
                        <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          log.type === 'Call' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {log.type === 'Call' ? 'CALL' : 'SMS'}
                        </span>
                      </td>
                      <td className="p-3 font-semibold text-slate-800">{log.contact}</td>
                      <td className="p-3 text-[10px] text-slate-400">{log.operator}</td>
                      <td className="p-3 text-slate-400">{log.time}</td>
                      <td className="p-3 text-right">{log.duration}</td>
                      <td className="p-3 text-right font-bold text-slate-800">{log.cost}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Simulated bar chart for visual feedback */}
            <div className="bg-slate-50 border p-4 rounded-xl">
              <h4 className="text-xs font-bold text-slate-800 mb-3 flex items-center gap-1">
                <BarChart2 className="w-4 h-4 text-emerald-600" />
                অপারেটর ভিত্তিক কন্টাক্ট ডিস্ট্রিবিউশন শতকরা (Distribution Chart %):
              </h4>
              <div className="space-y-3">
                {[
                  { name: 'Grameenphone (জিপি)', percent: 55, color: 'bg-teal-500' },
                  { name: 'Robi Axiata (রবি)', percent: 25, color: 'bg-red-500' },
                  { name: 'Banglalink (বাংলালিংক)', percent: 15, color: 'bg-orange-500' },
                  { name: 'Teletalk (টেলিটক)', percent: 5, color: 'bg-green-500' }
                ].map((op, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs font-sans">
                    <span className="w-28 text-left text-slate-600 truncate">{op.name}</span>
                    <div className="flex-1 bg-slate-200 h-3.5 rounded-full overflow-hidden">
                      <div className={`${op.color} h-3.5 rounded-full`} style={{ width: `${op.percent}%` }} />
                    </div>
                    <span className="w-10 text-right font-bold text-slate-800">{op.percent}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="border border-dashed border-slate-200 rounded-xl p-8 text-center text-slate-400">
            <Clock className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="text-xs">কোনো ডিভাইস লক ডাটা পাওয়া যায়নি। অনুগ্রহ করে উপরে বাটনে ক্লিক করে ডেমো রিপোর্ট জেনারেট করুন।</p>
          </div>
        )}
      </div>

      <ServiceChat serviceId="call-sms" serviceTitle="কল/SMS লিস্ট" />
    </div>
  );
}
