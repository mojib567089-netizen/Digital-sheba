import React, { useState } from 'react';
import { 
  FileText, Calendar, Download, Printer, CheckCircle2, Search,
  Plane, Sliders, Shield, Award, User, RefreshCw, Fingerprint, LucideIcon 
} from 'lucide-react';
import { ServiceChat } from './NidServices';

// 8. BIRTH REGISTRATION (নতুন জন্ম নিবন্ধন ও অনলাইন সার্টিফিকেট ডাউনলোড)
export function BirthReg() {
  const [subTab, setSubTab] = useState<'apply' | 'track'>('track');
  const [trackBrn, setTrackBrn] = useState('');
  const [trackDob, setTrackDob] = useState('');
  const [brCertificate, setBrCertificate] = useState<any>(null);
  const [tracking, setTracking] = useState(false);

  const [applyForm, setApplyForm] = useState({ nameBn: '', nameEn: '', dob: '', fatherBn: '', motherBn: '', place: 'Dhaka' });
  const [appliedSlip, setAppliedSlip] = useState<any>(null);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackBrn.length < 10) return;
    setTracking(true);

    setTimeout(() => {
      setBrCertificate({
        brn: trackBrn,
        dob: trackDob || '2002-10-15',
        nameBn: 'মোঃ তাওহিদুল ইসলাম',
        nameEn: 'MD. TAWHIDUL ISLAM',
        fatherBn: 'আবু সাইদ',
        motherBn: 'তাহমিনা বেগম',
        birthPlace: 'ঢাকা, বাংলাদেশ',
        regDate: '2010-04-12',
        issueDate: '2026-05-25'
      });
      setTracking(false);
    }, 1500);
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyForm.nameEn || !applyForm.dob) return;
    setAppliedSlip({
      appId: 'BRN-APP-' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleDateString('bn-BD'),
      ...applyForm
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-pink-50 border-l-4 border-pink-550 p-4 rounded-r-lg">
        <h3 className="font-bold text-pink-900 flex items-center gap-2">
          <FileText className="w-5 h-5 text-pink-600" />
          জন্ম নিবন্ধন ডিজিটাল স্ট্যাটাস ও আবেদন স্লিপ
        </h3>
        <p className="text-xs text-pink-700 mt-1">
          সহজেই নতুন জন্ম নিবন্ধনের আবেদন ফরম পূরণ করুন অথবা ১৭ সংখ্যার অনলাইন জন্ম নিবন্ধন নম্বর (BRN) ও জন্মতারিখ প্রদান করে আপনার ভেরিফাইড ডুয়াল ল্যাঙ্গুয়েজ সার্টিফিকেট বের করুন।
        </p>
      </div>

      {/* Sub Tabs */}
      <div className="flex border-b border-slate-100">
        <button 
          onClick={() => setSubTab('track')}
          className={`py-2 px-4 text-xs font-bold transition-all border-b-2 ${
            subTab === 'track' ? 'border-pink-500 text-pink-700' : 'border-transparent text-slate-500'
          }`}
        >
          অনলাইন ফাইল স্ট্যাটাস চেক
        </button>
        <button 
          onClick={() => setSubTab('apply')}
          className={`py-2 px-4 text-xs font-bold transition-all border-b-2 ${
            subTab === 'apply' ? 'border-pink-500 text-pink-700' : 'border-transparent text-slate-500'
          }`}
        >
          নতুন জন্ম নিবন্ধন সেশনের আবেদন
        </button>
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
        {subTab === 'track' ? (
          <div className="space-y-4">
            {!brCertificate ? (
              <form onSubmit={handleTrack} className="space-y-4 max-w-md mx-auto text-left">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">১৭ সংখ্যার অনলাইন জন্ম নিবন্ধন নাম্বার (BRN) *</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" required maxLength={17} value={trackBrn}
                      onChange={e => setTrackBrn(e.target.value.replace(/\D/g, ''))}
                      placeholder="উদা: ২০০২৫১২৪০৩২৬৭১৪২৫"
                      className="flex-1 border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-pink-500 focus:outline-none font-mono"
                    />
                    <button 
                      type="button" 
                      onClick={() => setTrackBrn('20025612102049281')}
                      className="bg-slate-100 text-slate-700 text-[10px] p-2 rounded-lg border hover:bg-slate-205"
                    >
                      পরীক্ষামূলক BRN
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">জন্ম তারিখ *</label>
                  <input 
                    type="date" required value={trackDob}
                    onChange={e => setTrackDob(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-pink-500 focus:outline-none"
                  />
                </div>
                <button 
                  type="submit" disabled={tracking}
                  className="w-full bg-pink-600 hover:bg-pink-700 text-white font-semibold py-2 rounded-lg text-xs md:text-sm shadow transition"
                >
                  {tracking ? 'সার্ভার ডাটা যাচাই হচ্ছে...' : 'সার্টিফিকেট ভেরিফাই করুন'}
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                {/* Print layout of Certificate */}
                <div className="border-4 border-green-700 p-5 rounded-2xl max-w-2xl mx-auto bg-slate-50 font-sans relative select-none print-section bg-white">
                  {/* Bangladesh Seal Background */}
                  <div className="text-center space-y-1 mb-4 pb-2 border-b border-green-700/30">
                    <span className="text-[10px] text-green-700 block font-bold">গণপ্রজাতন্ত্রী বাংলাদেশ সরকার</span>
                    <span className="text-[9px] text-slate-500 block uppercase font-mono">Government of the People's Republic of Bangladesh</span>
                    <h3 className="text-xs md:text-sm font-extrabold text-green-800">জন্ম নিবন্ধন সনদ (Birth Registration Certificate)</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-left text-[11px] leading-relaxed text-slate-800">
                    <p>নিবন্ধন বই নং: <span className="font-bold">২২</span></p>
                    <p className="text-right">নিবন্ধন তারিখ: <span className="font-mono">{brCertificate.regDate}</span></p>
                    <p className="md:col-span-2">নিবন্ধন নাম্বার (BRN): <span className="font-mono font-extrabold text-xs text-red-700 tracking-wider p-0.5 bg-yellow-101 border border-yellow-250 rounded">{brCertificate.brn}</span></p>
                    
                    <div className="border bg-white/50 p-2.5 rounded-lg space-y-1 md:col-span-2">
                      <p>নাম (বাংলা): <span className="font-bold">{brCertificate.nameBn}</span></p>
                      <p>Name (English): <span className="font-bold uppercase font-mono">{brCertificate.nameEn}</span></p>
                      <p>জন্ম তারিখ: <span className="font-bold font-mono text-green-800">{brCertificate.dob}</span></p>
                      <p>পিতার নাম: <span className="font-semibold">{brCertificate.fatherBn}</span></p>
                      <p>মাতার নাম: <span className="font-semibold">{brCertificate.motherBn}</span></p>
                      <p>জন্মস্থান: <span>{brCertificate.birthPlace}</span></p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-[9px] text-slate-500 border-t border-green-750/20 pt-4 mt-4">
                    <span>প্রস্তুতকারী কার্যালয়: ঢাকা উত্তর সিটি কর্পোরেশন</span>
                    <span className="text-right">ইস্যুর তারিখ: {brCertificate.issueDate}</span>
                  </div>
                </div>

                <div className="flex justify-center gap-3">
                  <button 
                    onClick={() => window.print()}
                    className="bg-pink-600 hover:bg-pink-700 text-white text-xs px-4 py-2 rounded-lg font-bold shadow flex items-center gap-1.5"
                  >
                    <Printer className="w-4 h-4" /> ডাউনলোড ও প্রিন্ট করুন
                  </button>
                  <button 
                    onClick={() => setBrCertificate(null)}
                    className="bg-slate-200 text-slate-800 text-xs px-4 py-2 rounded-lg"
                  >
                    নতুন চেক
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {!appliedSlip ? (
              <form onSubmit={handleApply} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">আবেদনকারীর নাম (বাংলায়) *</label>
                  <input 
                    type="text" required value={applyForm.nameBn}
                    onChange={e => setApplyForm({...applyForm, nameBn: e.target.value})}
                    placeholder="বাংলা নাম" 
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-pink-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Name of Applicant (English block letters) *</label>
                  <input 
                    type="text" required value={applyForm.nameEn}
                    onChange={e => setApplyForm({...applyForm, nameEn: e.target.value.toUpperCase()})}
                    placeholder="ENGLISH FULL NAME" 
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-pink-500 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">জন্ম তারিখ *</label>
                  <input 
                    type="date" required value={applyForm.dob}
                    onChange={e => setApplyForm({...applyForm, dob: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-pink-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">পিতার নাম (বাংলায়) *</label>
                  <input 
                    type="text" required value={applyForm.fatherBn}
                    onChange={e => setApplyForm({...applyForm, fatherBn: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-pink-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">মাতার নাম (বাংলায়) *</label>
                  <input 
                    type="text" required value={applyForm.motherBn}
                    onChange={e => setApplyForm({...applyForm, motherBn: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-pink-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">জন্মস্থান / জেলা নির্বাচন করুন *</label>
                  <select 
                    value={applyForm.place}
                    onChange={e => setApplyForm({...applyForm, place: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-pink-500"
                  >
                    <option value="Dhaka">ঢাকা (Dhaka)</option>
                    <option value="Chittagong">চট্টগ্রাম (Chittagong)</option>
                    <option value="Sylhet">সিলেট (Sylhet)</option>
                    <option value="Khulna">খুলনা (Khulna)</option>
                  </select>
                </div>
                <div className="md:col-span-2 flex justify-end">
                  <button 
                    type="submit"
                    className="bg-pink-600 hover:bg-pink-700 text-white font-semibold py-2 px-6 rounded-lg text-xs"
                  >
                    আবেদন ডেমো স্লিপ জেনারেট করুন
                  </button>
                </div>
              </form>
            ) : (
              <div className="max-w-md mx-auto text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                <h4 className="text-sm font-bold text-slate-800">জন্ম নিবন্ধন আবেদন অনলাইন দাখিল রশিদ</h4>
                <div className="bg-slate-50 border p-4 rounded-xl text-left font-mono text-[11px] leading-relaxed text-slate-700 space-y-1.5 print-section bg-white">
                  <p>আবেদন আইডি: <span className="font-bold text-pink-600">{appliedSlip.appId}</span></p>
                  <p>আবেদনকারীর নাম (En): <span className="font-bold">{appliedSlip.nameEn}</span></p>
                  <p>পিতার নাম: <span>{appliedSlip.fatherBn}</span></p>
                  <p>ডেলিভারি অফিস: <span>{appliedSlip.place} সিটি কর্পোরেশন ও ওয়ার্ড কমিশনার কার্যালয়</span></p>
                  <p>তারিখ: <span>{appliedSlip.date}</span></p>
                  <p className="border-t pt-2 text-[10px] text-red-600">নির্দেশনা: এই রশিদটি প্রিন্ট করে আপনার স্থানীয় কাউন্সিলর অফিসে প্রয়োজনীয় দলিলপত্রাদিসহ ১৫দিনের মধ্যে জমা দিন।</p>
                </div>
                <div className="flex gap-2 justify-center">
                  <button onClick={() => window.print()} className="bg-pink-600 text-white text-xs px-3 py-1.5 rounded-lg font-bold hover:bg-pink-700">প্রিন্ট রশিদ</button>
                  <button onClick={() => setAppliedSlip(null)} className="bg-slate-200 text-slate-800 text-xs px-3 py-1.5 rounded-lg">নতুন আবেদন</button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <ServiceChat serviceId="birth-reg" serviceTitle="নতুন জন্ম নিবন্ধন" />
    </div>
  );
}

// 9. BMET CANDIDATE CARD & SMART EXPAT PILGRIM FLIGHT CLEARANCE
export function BMETServices() {
  const [passport, setPassport] = useState('');
  const [checking, setChecking] = useState(false);
  const [bmetResult, setBmetResult] = useState<any>(null);

  const handleBmetCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (passport.length < 5) return;
    setChecking(true);

    setTimeout(() => {
      setBmetResult({
        passportNo: passport.toUpperCase(),
        candidateId: 'BMET-ST-' + Math.floor(100000 + Math.random() * 900000),
        name: 'MD. AL-AMIN SARKER',
        country: 'সৌদি আরব (Saudi Arabia)',
        jobPost: 'ইলেকট্রিশিয়ান (Construction Electrician)',
        fingerStatus: 'Verified (বায়োমেট্রিক সফল)',
        pdtTraining: 'PASSED (৩ দিন ব্রিফিং সম্পন্ন)',
        visaStatus: 'Approved & Stamped (ভিসা ক্লিয়ারেন্স সম্পন্ন)',
        clearenceCardNo: 'SMART-' + Math.floor(20000 + Math.random() * 80000)
      });
      setChecking(false);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-teal-50 border-l-4 border-teal-500 p-4 rounded-r-lg">
        <h3 className="font-bold text-teal-950 flex items-center gap-2">
          <Plane className="w-5 h-5 text-teal-600" />
          BMET এক্সপ্যাট্রিয়েট ক্লিয়ারেন্স কার্ড ও পিডিটি স্ট্যাটাস
        </h3>
        <p className="text-xs text-teal-850 mt-1">
          বিদেশে গমনেচ্ছু প্রবাসী কর্মীদের জনশক্তি কর্মসংস্থান ও প্রশিক্ষণ ব্যুরো (BMET) ডাটাবেজে আপনার পাসপোর্ট নাম্বার দিয়ে পিডিটি ট্রেনিং ভেরিফিকেশন এবং স্মার্ট ইমিগ্রেশন ক্লিয়ারেন্স কার্ড জেনারেট করুন।
        </p>
      </div>

      <div className="bg-white p-5 border border-slate-100 rounded-xl">
        {!bmetResult ? (
          <form onSubmit={handleBmetCheck} className="max-w-md mx-auto text-left space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">পাসপোর্ট নম্বর (Passport Number) *</label>
              <div className="flex gap-2">
                <input 
                  type="text" required value={passport}
                  onChange={e => setPassport(e.target.value)}
                  placeholder="উদা: EE0182942"
                  className="flex-1 border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none font-mono"
                />
                <button 
                  type="button" 
                  onClick={() => setPassport('EK0928375')}
                  className="bg-slate-100 border text-[10px] p-2 rounded-lg font-bold"
                >
                  ডেমো পাসপোর্ট
                </button>
              </div>
            </div>
            <button 
              type="submit" disabled={checking}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2 rounded-lg text-xs"
            >
              {checking ? 'সার্ভার ডাটা খোঁজা হচ্ছে...' : 'BMET ক্লিয়ারেন্স কার্ড চেক করুন'}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            {/* BMET Smart card mockup representation */}
            <div className="border-2 border-dashed border-teal-600 rounded-2xl max-w-lg mx-auto bg-slate-50 overflow-hidden font-sans shadow shadow-teal-500/20 text-left print-section bg-white">
              <div className="bg-teal-700 text-white p-2.5 flex justify-between items-center px-4">
                <span className="text-[9px] font-bold">জনশক্তি কর্মসংস্থান ও প্রশিক্ষণ ব্যুরো - BMET</span>
                <span className="text-[9px] font-bold bg-white text-teal-800 px-1.5 rounded">SMART EXPAT CARD</span>
              </div>
              <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-1 flex flex-col items-center justify-center border p-2 bg-white rounded">
                  <User className="w-16 h-16 text-slate-400" />
                  <span className="text-[8px] text-slate-400 mt-1">Candidate Photo</span>
                  <div className="bg-emerald-600 text-white text-[7px] px-1 rounded font-bold mt-1.5">Approved</div>
                </div>
                <div className="md:col-span-2 text-xs text-slate-700 space-y-1">
                  <p>নাম (Name): <span className="font-bold text-slate-900">{bmetResult.name}</span></p>
                  <p>পাসপোর্ট (Passport): <span className="font-mono font-semibold">{bmetResult.passportNo}</span></p>
                  <p>কর্মী আইডি: <span className="font-mono font-bold text-teal-700">{bmetResult.candidateId}</span></p>
                  <p>গন্তব্য দেশ: <span className="font-bold">{bmetResult.country}</span></p>
                  <p>পেশার ধরণ: <span>{bmetResult.jobPost}</span></p>
                  <div className="pt-2 border-t grid grid-cols-2 gap-1 text-[10px]">
                    <p>পিডিটি ট্রেইনিং: <span className="text-emerald-700 font-bold">{bmetResult.pdtTraining}</span></p>
                    <p>ফিঙ্গারপ্রিন্ট: <span className="text-emerald-700 font-bold">{bmetResult.fingerStatus}</span></p>
                  </div>
                </div>
              </div>
              <div className="bg-teal-50 border-t py-1.5 px-4 text-[9px] font-mono text-teal-800 flex justify-between">
                <span>Visa Stamp Clear: {bmetResult.visaStatus}</span>
                <span className="font-bold">Card ID: {bmetResult.clearenceCardNo}</span>
              </div>
            </div>

            <div className="flex justify-center gap-3">
              <button onClick={() => window.print()} className="bg-teal-600 text-white font-bold text-xs py-1.5 px-4 rounded-lg hover:bg-teal-700 flex items-center gap-1">
                <Printer className="w-3.5 h-3.5" /> কার্ড প্রিন্ট করুন
              </button>
              <button onClick={() => setBmetResult(null)} className="bg-slate-200 text-slate-800 text-xs py-1.5 px-4 rounded-lg">নতুন পাসপোর্ট চেক</button>
            </div>
          </div>
        )}
      </div>

      <ServiceChat serviceId="bmet-service" serviceTitle="BMET এর সেবা" />
    </div>
  );
}

// 10. e-TIN TAX IDENTIFICATION CERTIFICATE MAKER
export function TinService() {
  const [tinInput, setTinInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [tinCert, setTinCert] = useState<any>(null);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (tinInput.length < 5) return;
    setVerifying(true);

    setTimeout(() => {
      setTinCert({
        tinNo: tinInput.length === 12 ? tinInput : '392819038291',
        name: 'সাকিব আল হাসান (SAKIB AL HASAN)',
        father: 'মোঃ রেজাউল করিম',
        mother: 'শিরিন আক্তার',
        address: 'ঢাকা উত্তর, গুলশান-২, রোড-৪, ঢাকা',
        taxZone: 'কর অঞ্চল ১২, ঢাকা (Circle 220)',
        issueDate: '2019-11-05',
        status: 'সক্রিয় (Active-Taxpayer)'
      });
      setVerifying(false);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-pink-50 border-l-4 border-pink-500 p-4 rounded-r-lg">
        <h3 className="font-bold text-pink-905 flex items-center gap-2">
          <Award className="w-5 h-5 text-pink-600" />
          জাতীয় রাজস্ব বোর্ড (NBR) e-TIN সার্টিফিকেট ভেরিফায়ার
        </h3>
        <p className="text-xs text-pink-700 mt-1">
          জাতীয় রাজস্ব বোর্ড (National Board of Revenue) কর্তৃক করদাতাদের প্রদানকৃত ১২ ডিজিটের ই-টিআইএন সার্টিফিকেট যাচাই করুন এবং ট্যাক্স সার্কেল ডিক্লেয়ারেশন বা খসড়া প্রিন্ট নিন।
        </p>
      </div>

      <div className="bg-white p-5 border border-slate-100 rounded-xl">
        {!tinCert ? (
          <form onSubmit={handleVerify} className="max-w-md mx-auto text-left space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">১২ ডিজিটের টিআইএন (TIN Number) *</label>
              <div className="flex gap-2">
                <input 
                  type="text" required maxLength={12} value={tinInput}
                  onChange={e => setTinInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="যেমন: ৪২৯১৮০৩৮২৯১০"
                  className="flex-1 border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-pink-500 focus:outline-none font-mono"
                />
                <button 
                  type="button" 
                  onClick={() => setTinInput('392810382910')}
                  className="bg-slate-100 text-[10px] p-2 border rounded-lg font-bold"
                >
                  ডেমো TIN দিন
                </button>
              </div>
            </div>
            <button 
              type="submit" disabled={verifying}
              className="w-full bg-pink-600 hover:bg-pink-700 text-white font-semibold py-2 rounded-lg text-xs"
            >
              TIN ডাটাবেজ ক্লিয়ারেন্স করুন
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            {/* Ministry of Finance income tax certificate print frame */}
            <div className="border-[6px] border-double border-pink-700 p-6 rounded-2xl max-w-2xl mx-auto bg-slate-50 font-sans text-left leading-relaxed text-slate-800 shadow relative select-none print-section bg-white">
              <div className="text-center space-y-1 mb-4 border-b pb-3 border-pink-700/30">
                <span className="text-[10px] font-bold text-pink-800">জাতীয় রাজস্ব বোর্ড (National Board of Revenue)</span>
                <span className="text-[9px] text-slate-500 block">গণপ্রজাতন্ত্রী বাংলাদেশ সরকার (Government of Bangladesh)</span>
                <h4 className="text-xs md:text-sm font-extrabold text-pink-900 uppercase tracking-wide">TIN Certificate</h4>
              </div>

              <div className="space-y-2.5 text-xs">
                <p className="p-1 bg-red-100/50 border border-red-200 rounded inline-block font-mono font-bold text-red-700">TIN Number: {tinCert.tinNo}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  <p><span className="text-slate-400 font-semibold block text-[10px]">করদাতার নাম (Taxpayer's Name):</span> <span className="font-extrabold">{tinCert.name}</span></p>
                  <p><span className="text-slate-400 font-semibold block text-[10px]">পিতার নাম (Father's Name):</span> {tinCert.father}</p>
                  <p><span className="text-slate-400 font-semibold block text-[10px]">মাতার নাম (Mother's Name):</span> {tinCert.mother}</p>
                  <p><span className="text-slate-400 font-semibold block text-[10px]">কর অঞ্চল (Taxes Circle / Zone):</span> <span className="font-bold text-pink-800">{tinCert.taxZone}</span></p>
                  <p className="md:col-span-2"><span className="text-slate-400 font-semibold block text-[10px]">স্থায়ী ঠিকানা (Address):</span> {tinCert.address}</p>
                </div>

                <div className="border-t pt-3 mt-4 text-[9px] text-slate-500 flex justify-between">
                  <span>সার্টিফিকেট ইস্যু তারিখ: {tinCert.issueDate}</span>
                  <span className="font-bold text-emerald-600">রেজিস্ট্রেশন স্ট্যাটাস: {tinCert.status}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-center gap-3">
              <button onClick={() => window.print()} className="bg-pink-600 text-white text-xs px-4 py-2 rounded-lg font-bold hover:bg-pink-700 flex items-center gap-1">
                <Printer className="w-3.5 h-3.5" /> সার্টিফিকেট ডাউনলোড
              </button>
              <button onClick={() => setTinCert(null)} className="bg-slate-200 text-slate-800 text-xs px-4 py-1.5 rounded-lg">অন্যান্য TIN চেক</button>
            </div>
          </div>
        )}
      </div>

      <ServiceChat serviceId="tin-service" serviceTitle="টিন সেবা" />
    </div>
  );
}

// 14. BIOMETRIC FINGERPRINT SCANNER SIMULATOR
export function Biometrics() {
  const [scanning, setScanning] = useState(false);
  const [scanScore, setScanScore] = useState<number | null>(null);

  const startScan = () => {
    setScanning(true);
    setScanScore(null);

    setTimeout(() => {
      setScanScore(Math.floor(92 + Math.random() * 8));
      setScanning(false);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-purple-50 border-l-4 border-purple-500 p-4 rounded-r-lg text-left">
        <h3 className="font-bold text-purple-950 flex items-center gap-2">
          <Fingerprint className="w-5 h-5 text-purple-600" />
          ভোটার ফিঙ্গারপ্রিন্ট ও বায়োমেট্রিক ক্লাউড ম্যাচিং
        </h3>
        <p className="text-xs text-purple-800 mt-1">
          ভোটার ডেটাবেজ বা নতুন সিম কার্ড বায়োমেট্রিক ম্যাচিং ভেরিফায়ার। নিখুঁতভাবে আপনার আঙুল স্ক্যান করে ডাটাবেজের সাথে ম্যাচিং শতকরা স্কোর সিমুলেশন দেখুন।
        </p>
      </div>

      <div className="bg-white p-6 border rounded-xl shadow-sm space-y-6 text-center">
        {/* Dynamic laser scan sensor visual */}
        <div className="relative w-44 h-44 mx-auto bg-slate-950 rounded-2xl border-4 border-slate-800 flex items-center justify-center overflow-hidden">
          {/* Laser scanning vertical beam overlay inside the container */}
          {scanning && (
            <div className="absolute top-0 left-0 right-0 h-1 bg-purple-500 shadow shadow-purple-500 animate-bounce transition-all duration-1000 z-10" />
          )}

          {scanning ? (
            <Fingerprint className="w-24 h-24 text-purple-500/30 animate-pulse" />
          ) : scanScore ? (
            <Fingerprint className="w-24 h-24 text-emerald-500 animate-pulse" />
          ) : (
            <Fingerprint className="w-24 h-24 text-slate-700 hover:text-purple-600 transition duration-300 cursor-pointer" onClick={startScan} />
          )}
        </div>

        <div>
          <button 
            onClick={startScan} disabled={scanning}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs py-2 px-6 rounded-lg shadow-md transition"
          >
            {scanning ? 'ডিজিটাল বায়োমেট্রিক স্ক্যান হচ্ছে...' : 'স্ক্যানার স্পর্শ করুন (ক্লিক)'}
          </button>
        </div>

        {scanScore && (
          <div className="bg-slate-50 border max-w-sm mx-auto p-4 rounded-xl text-left font-mono text-xs text-slate-700 space-y-2">
            <span className="block font-bold text-slate-900 border-b pb-1 text-center">বায়োমেট্রিক ভ্যালিডেশন রিপোর্ট</span>
            <p className="flex justify-between"><span>আঙুলের ছাপ ক্যাটাগরি:</span> <span className="font-bold">সাজেশন থাম্ব প্রিন্ট (Thumb)</span></p>
            <p className="flex justify-between"><span>ম্যাচিং শতকরা হার:</span> <span className="text-emerald-600 font-extrabold">{scanScore}% Match</span></p>
            <p className="flex justify-between"><span>মিলানোর ফলাফল:</span> <span className="font-bold text-emerald-700">SUCCESS (রেজিস্টার্ড ভোটার ম্যাচ)</span></p>
            <p className="text-[10px] text-slate-400 border-t pt-1.5 leading-normal">নির্বাচন কমিশন ভোটার ডাটা ব্যাংকে আপনার বৃদ্ধাঙ্গুলির বায়োমেট্রিক স্ক্যান সফলভাবে চিহ্নিত এবং সঠিক পাওয়া গিয়েছে।</p>
          </div>
        )}
      </div>

      <ServiceChat serviceId="biometrics" serviceTitle="বায়োমেট্রিক অর্ডার" />
    </div>
  );
}

// 15. E-PASSPORT STATUS CHECK
export function EPassportStatus() {
  const [oid, setOid] = useState('');
  const [checking, setChecking] = useState(false);
  const [statusResult, setStatusResult] = useState<any>(null);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (oid.length < 5) return;
    setChecking(true);

    setTimeout(() => {
      setStatusResult({
        name: 'MD. TAWHIDUL ISLAM',
        appId: oid.toUpperCase(),
        dob: '15 Oct 2002',
        statusLevel: 'Pending for Passport Personalization',
        details: 'Dear Applicant, your passport biometric data is successfully verified by SB (Special Branch) police clearance. Your passport is currently queued for personalization/printing.',
        issueOffice: 'Regional Passport Office (RPO), Dhaka'
      });
      setChecking(false);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-r-lg">
        <h3 className="font-bold text-emerald-950 flex items-center gap-2">
          <Plane className="w-5 h-5 text-emerald-600" />
          ই-পাসপোর্ট অ্যাপ্লিকেশন স্ট্যাটাস ট্র্যাকিং
        </h3>
        <p className="text-xs text-emerald-800 mt-1">
          e-Passport অনলাইন অ্যাপ্লিকেশন আইডি (OID) অথবা এনরোলমেন্ট স্লিপ নম্বর দিয়ে আপনার পাসপোর্টের প্রিন্টিং ও ডেলিভারি স্ট্যাটাস চেক করুন।
        </p>
      </div>

      <div className="bg-white p-5 border border-slate-100 rounded-xl">
        {!statusResult ? (
          <form onSubmit={handleCheck} className="max-w-md mx-auto text-left space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Application ID (OID) / Enrollment ID *</label>
              <div className="flex gap-2">
                <input 
                  type="text" required value={oid}
                  onChange={e => setOid(e.target.value)}
                  placeholder="উদা: OID10293847"
                  className="flex-1 border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono"
                />
                <button 
                  type="button" 
                  onClick={() => setOid('OID99283741')}
                  className="bg-slate-100 text-[10px] p-2 border rounded-lg font-bold"
                >
                  ডেমো OID
                </button>
              </div>
            </div>
            <button 
              type="submit" disabled={checking}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 rounded-lg text-xs"
            >
              স্ট্যাটাস খুঁজুন
            </button>
          </form>
        ) : (
          <div className="max-w-lg mx-auto border-2 border-emerald-600 rounded-xl overflow-hidden bg-white print-section text-left font-sans">
            <div className="bg-emerald-600 text-white p-3 text-center">
              <h3 className="font-bold text-sm tracking-widest">APPLICATION STATUS</h3>
              <p className="text-[10px] opacity-80">Department of Immigration & Passports</p>
            </div>
            <div className="p-4 space-y-3 p-5">
              <div className="text-center mb-4">
                <div className="mx-auto w-16 h-16 border-4 border-emerald-500 text-emerald-600 rounded-full flex justify-center items-center font-bold text-xl mb-2">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="font-extrabold text-emerald-700">{statusResult.statusLevel}</h4>
              </div>
              <p className="text-[11px] text-slate-800 bg-emerald-50 p-3 rounded-lg border border-emerald-100 leading-relaxed font-mono">
                {statusResult.details}
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 pt-2 border-t mt-2">
                <p>নাম: <span className="font-bold">{statusResult.name}</span></p>
                <p>অ্যাপ্লিকেশন আইডি: <span className="font-bold font-mono text-emerald-700">{statusResult.appId}</span></p>
                <p>Delivery Office: <span>{statusResult.issueOffice}</span></p>
              </div>
            </div>
            <div className="text-center pb-4 pt-1 bg-slate-50">
              <button onClick={() => setStatusResult(null)} className="text-xs text-blue-600 font-bold underline hover:text-blue-800">
                অন্য পাসপোর্ট চেক করুন
              </button>
            </div>
          </div>
        )}
      </div>

      <ServiceChat serviceId="epassport" serviceTitle="ই-পাসপোর্ট স্ট্যাটাস চেক" />
    </div>
  );
}

// 16. AGE CALCULATOR
export function AgeCalculator() {
  const [dob, setDob] = useState('');
  const [targetDate, setTargetDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [ageResult, setAgeResult] = useState<any>(null);

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dob || !targetDate) return;

    const d1 = new Date(dob);
    const d2 = new Date(targetDate);

    if (d1 > d2) {
      alert('জন্ম তারিখ টার্গেট দিনের চেয়ে ছোট হতে হবে!');
      return;
    }

    let years = d2.getFullYear() - d1.getFullYear();
    let months = d2.getMonth() - d1.getMonth();
    let days = d2.getDate() - d1.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonth = new Date(d2.getFullYear(), d2.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    setAgeResult({ years, months, days });
  };

  return (
    <div className="space-y-6">
      <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 rounded-r-lg">
        <h3 className="font-bold text-indigo-950 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-indigo-600" />
          সরকারি চাকরির বয়স ক্যালকুলেটর
        </h3>
        <p className="text-xs text-indigo-800 mt-1">
          সরকারি চাকরি, আবেদন কিংবা যেকোনো দাপ্তরিক কাজের জন্য নির্দিষ্ট তারিখে আপনার বয়স (দিন, মাস, বছর) নিখুঁতভাবে হিসাব করুন।
        </p>
      </div>

      <div className="bg-white p-5 border border-slate-100 rounded-xl max-w-lg mx-auto">
        <form onSubmit={handleCalculate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">জন্ম তারিখ (DOB)</label>
              <input 
                type="date" required value={dob}
                onChange={e => setDob(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">যে দিনের বয়সের হিসাব</label>
              <input 
                type="date" required value={targetDate}
                onChange={e => setTargetDate(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>
          
          <button 
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-lg text-xs"
          >
            বয়স হিসাব করুন
          </button>
        </form>

        {ageResult && (
          <div className="mt-6 pt-5 border-t">
            <h4 className="text-center font-bold text-slate-700 mb-3 block border-b pb-2">হিসাবকৃত বয়স</h4>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                <span className="block text-2xl font-extrabold text-indigo-700 mb-1">{ageResult.years}</span>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Years / বছর</span>
              </div>
              <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                <span className="block text-2xl font-extrabold text-indigo-700 mb-1">{ageResult.months}</span>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Months / মাস</span>
              </div>
              <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                <span className="block text-2xl font-extrabold text-indigo-700 mb-1">{ageResult.days}</span>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Days / দিন</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <ServiceChat serviceId="age-calc" serviceTitle="বয়স ক্যালকুলেটর" />
    </div>
  );
}

// 17. EDUCATION BOARD RESULT
export function EduBoardResult() {
  const [roll, setRoll] = useState('');
  const [reg, setReg] = useState('');
  const [exam, setExam] = useState('HSC');
  const [board, setBoard] = useState('Dhaka');
  const [year, setYear] = useState('2024');
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roll || !reg) return;
    setSearching(true);
    setTimeout(() => {
      setResult({
        exam: `${exam} Examination - ${year}`,
        board: board,
        resultStatus: 'PASSED',
        gpa: '5.00',
        name: 'MD. TAWHIDUL ISLAM',
        father: 'ABU SAYED',
        mother: 'TAHMINA ISLAM',
        roll: roll,
        reg: reg,
        institute: 'DHAKA RESIDENTIAL MODEL COLLEGE (108182)',
        group: 'SCIENCE',
        type: 'REGULAR',
        grades: [
          { subject: 'BENGALI', grade: 'A+' },
          { subject: 'ENGLISH', grade: 'A+' },
          { subject: 'MATHEMATICS', grade: 'A+' },
          { subject: 'PHYSICS', grade: 'A+' },
          { subject: 'CHEMISTRY', grade: 'A+' },
          { subject: 'BIOLOGY', grade: 'A+' }
        ]
      });
      setSearching(false);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg">
        <h3 className="font-bold text-blue-950 flex items-center gap-2">
          <Award className="w-5 h-5 text-blue-600" />
          বোর্ড পরীক্ষার রেজাল্ট ও মার্কশিট (SSC/HSC)
        </h3>
        <p className="text-xs text-blue-800 mt-1">
          রোল এবং রেজিস্ট্রেশন নাম্বার দিয়ে বাংলাদেশের সকল শিক্ষা বোর্ডের পাবলিক পরীক্ষার (Public Exam) গ্রেড পয়েন্ট এবং বিষয়ভিত্তিক মার্কশিট ফলাফল চেক করুন।
        </p>
      </div>

      <div className="bg-white p-5 border border-slate-100 rounded-xl">
        {!result ? (
          <form onSubmit={handleSearch} className="max-w-md mx-auto text-left space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">পরীক্ষা (Examination)</label>
                <select value={exam} onChange={e=>setExam(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none">
                  <option value="JSC/JDC">JSC/JDC</option>
                  <option value="SSC/Dakhil">SSC/Dakhil</option>
                  <option value="SSC(Vocational)">SSC(Vocational)</option>
                  <option value="HSC">HSC</option>
                  <option value="HSC/Alim">HSC/Alim</option>
                  <option value="HSC(Vocational)">HSC(Vocational)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">পাশের সাল (Year)</label>
                <select value={year} onChange={e=>setYear(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none">
                  {[2025, 2024, 2023, 2022, 2021, 2020].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">বোর্ড (Board)</label>
              <select value={board} onChange={e=>setBoard(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none">
                {['Dhaka', 'Barisal', 'Chittagong', 'Comilla', 'Dinajpur', 'Jessore', 'Mymensingh', 'Rajshahi', 'Sylhet', 'Madrasah', 'Technical'].map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">রোল (Roll) *</label>
                <input type="text" required value={roll} onChange={e=>setRoll(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500 font-mono focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">রেজিস্ট্রেশন (Reg) *</label>
                <input type="text" required value={reg} onChange={e=>setReg(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500 font-mono focus:outline-none" />
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <button type="submit" disabled={searching} className="flex-1 bg-[#009639] hover:bg-green-700 text-white font-bold py-2 rounded-lg text-xs">
                {searching ? 'Processing...' : 'Submit & Check Result'}
              </button>
              <button type="button" onClick={() => { setRoll('182937'); setReg('1510293848'); }} className="bg-slate-100 text-[10px] px-3 font-bold py-2 border rounded-lg hover:bg-slate-200">
                DEMO
              </button>
            </div>
          </form>
        ) : (
          <div className="max-w-xl mx-auto border-4 border-slate-300 p-2 bg-slate-50 relative print-section bg-white text-left font-sans text-slate-800">
            <div className="text-center font-bold pb-2 border-b-2 border-slate-300">
              <h3 className="text-sm font-extrabold tracking-wide uppercase text-blue-900">Ministry of Education</h3>
              <p className="text-xs text-slate-600">Intermediate and Secondary Education Boards Bangladesh</p>
              <div className="inline-block px-3 py-1 bg-green-100 text-green-800 rounded font-bold text-xs mt-1 uppercase shadow-sm">Official Result Publication</div>
            </div>

            <div className="flex justify-between items-center bg-blue-50 py-2 px-3 my-2 text-xs border border-blue-200 uppercase font-bold text-blue-800 shadow-inner">
              <span>{result.exam}</span>
              <span>GPA: <span className="text-green-700 font-extrabold text-lg">{result.gpa}</span></span>
            </div>

            <table className="w-full text-[10px] md:text-xs text-left my-2 border-collapse bg-white">
              <tbody>
                <tr className="border-b"><td className="p-1.5 font-bold w-1/3">Roll No</td><td className="p-1.5 font-mono">{result.roll}</td><td className="p-1.5 font-bold">Name</td><td className="p-1.5 font-bold text-blue-800">{result.name}</td></tr>
                <tr className="border-b"><td className="p-1.5 font-bold">Registration</td><td className="p-1.5 font-mono">{result.reg}</td><td className="p-1.5 font-bold">Father's Name</td><td className="p-1.5">{result.father}</td></tr>
                <tr className="border-b"><td className="p-1.5 font-bold">Board</td><td className="p-1.5 uppercase">{result.board}</td><td className="p-1.5 font-bold">Mother's Name</td><td className="p-1.5">{result.mother}</td></tr>
                <tr className="border-b"><td className="p-1.5 font-bold">Group</td><td className="p-1.5 uppercase">{result.group}</td><td className="p-1.5 font-bold">Result Status</td><td className="p-1.5 font-bold text-green-600">PASSED</td></tr>
                <tr><td className="p-1.5 font-bold">Institute</td><td colSpan={3} className="p-1.5 uppercase text-blue-800 font-bold">{result.institute}</td></tr>
              </tbody>
            </table>

            <div className="font-extrabold text-xs mb-1 uppercase tracking-wider text-slate-600">Subject-Wise Grade Sheet:</div>
            <table className="w-full text-xs text-left border bg-white shadow-sm mb-4">
              <thead>
                <tr className="bg-slate-200">
                  <th className="p-2 border">Subject Name</th>
                  <th className="p-2 border text-center w-1/4">Grade</th>
                </tr>
              </thead>
              <tbody>
                {result.grades.map((g: any, i: number) => (
                  <tr key={i} className="border-b hover:bg-slate-50">
                    <td className="p-1.5 px-3 border-r font-bold text-slate-700">{g.subject}</td>
                    <td className="p-1.5 text-center font-extrabold font-mono border-r text-green-700 bg-green-50/30">{g.grade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            <div className="text-center pt-2">
              <button 
                onClick={() => setResult(null)} 
                className="bg-[#009639] text-white px-5 py-2 font-bold text-xs rounded-lg uppercase shadow-lg shadow-green-700/30 w-full"
              >
                Search Again
              </button>
            </div>
          </div>
        )}
      </div>

      <ServiceChat serviceId="edu-board" serviceTitle="বোর্ড রেজাল্ট (SSC/HSC)" />
    </div>
  );
}
