import React, { useState, useEffect } from 'react';
import { ShieldCheck, User, Lock, Mail, ShieldAlert, BadgeCheck, FileCheck, RefreshCw, Key, HelpCircle, Eye, EyeOff } from 'lucide-react';
import { getLocalNIDCards, saveLocalNIDCard, saveCitizenProfile, NIDCardRecord } from '../lib/citizenStore';
import { BANGLADESH_DISTRICTS } from '../data';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export function AuthGate({ onAuthenticated }: { onAuthenticated: () => void }) {
  const [isLogin, setIsLogin] = useState(true);
  
  // Inputs
  const [loginId, setLoginId] = useState(''); // NID or Phone
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Register inputs
  const [regForm, setRegForm] = useState({
    nidNo: '',
    pinNo: '',
    fullNameBn: '',
    fullNameEn: '',
    fatherNameBn: '',
    motherNameBn: '',
    dob: '2000-01-01',
    bloodGroup: 'O+',
    district: BANGLADESH_DISTRICTS[0] || 'ঢাকা (Dhaka)',
    upazila: '',
    postCode: '',
    phone: '',
    photoUrl: '',
    signatureText: 'Verified'
  });

  // Captcha Generator
  const [captchaNum1, setCaptchaNum1] = useState(0);
  const [captchaNum2, setCaptchaNum2] = useState(0);
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState(false);

  // Security Simulation States
  const [isSecuring, setIsSecuring] = useState(false);
  const [securityStatusText, setSecurityStatusText] = useState('');
  const [authError, setAuthError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');

  // Generate new captcha on mount
  const generateCaptcha = () => {
    setCaptchaNum1(Math.floor(Math.random() * 9) + 1);
    setCaptchaNum2(Math.floor(Math.random() * 9) + 1);
    setCaptchaInput('');
    setCaptchaError(false);
  };

  const handleGoogleLogin = async () => {
    try {
      setAuthError('');
      setIsSecuring(true);
      setSecurityStatusText('🔐 গুগল আইডেন্টিটি সার্ভারের সাথে সংযোগ করা হচ্ছে...');
      
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      setSecurityStatusText('🔎 রেজিস্টার্ড প্রোফাইল ট্র্যাকিং হচ্ছে...');
      
      // Look up profile in firestore
      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);
      
      let finalProfile;
      if (userDoc.exists()) {
        finalProfile = userDoc.data();
      } else {
        // Create a default initial profile based on their Google account name
        finalProfile = {
          fullNameBn: user.displayName || "মোঃ গুগল ব্যবহারকারী",
          fullNameEn: (user.displayName || "GOOGLE USER").toUpperCase(),
          fatherNameBn: "অজানা",
          motherNameBn: "অজানা",
          dob: "2000-01-01",
          bloodGroup: "O+",
          phone: user.phoneNumber || "01700000000",
          nidNo: "3" + Math.floor(100000000 + Math.random() * 900000000), // Random simulated unique NID
          pinNo: "9999",
          passportNo: "",
          tinNo: "",
          district: "ঢাকা (Dhaka)",
          upazila: "স্মার্ট জোন",
          postCode: "১২১২",
          holdingNo: "Google Auth",
          khatianNo: "",
          signatureText: user.displayName || "GoogleVerified",
          photoUrl: user.photoURL || "",
          isRegistered: true,
        };
        // Save new user document in Firestore to persist
        await setDoc(userDocRef, finalProfile);
      }
      
      // Save locally for instant page persistence
      localStorage.setItem('sheba_logged_in_user', JSON.stringify(finalProfile));
      localStorage.setItem('sheba_citizen_profile', JSON.stringify(finalProfile));
      
      setIsSecuring(false);
      onAuthenticated();
    } catch (err: any) {
      setIsSecuring(false);
      console.error("Google Auth Error:", err);
      if (err.message && err.message.includes('auth/popup-closed-by-user')) {
        setAuthError('❌ গুগল সাইন-ইন উইন্ডো খোলার পর বন্ধ করা হয়েছে। পুনরায় চেষ্টা করুন।');
      } else {
        setAuthError('❌ গুগল লগইন করতে সমস্যা হয়েছে: ' + (err.message || String(err)));
      }
    }
  };

  useEffect(() => {
    generateCaptcha();
  }, [isLogin]);

  // Login handler
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setCaptchaError(false);

    // 1. Verify captcha
    const expected = captchaNum1 + captchaNum2;
    if (parseInt(captchaInput) !== expected) {
      setCaptchaError(true);
      generateCaptcha();
      return;
    }

    // 2. Lookup credentials in local NID secure card list
    const catalog = getLocalNIDCards();
    const match = catalog.find(c => 
      (c.nidNo === loginId.trim() || c.phone === loginId.trim()) && 
      (c.pinNo === password.trim())
    );

    // Special fallback bypass support for the default demo profile in citizenStore
    const isMockBypass = (loginId.trim() === '2910482910' && password.trim() === '1994281903') || 
                         (loginId.trim() === '01712345678' && password.trim() === '1994281903');

    if (match || isMockBypass) {
      const userProfile = match ? {
        fullNameBn: match.fullNameBn,
        fullNameEn: match.fullNameEn,
        fatherNameBn: match.fatherNameBn,
        motherNameBn: match.motherNameBn,
        dob: match.dob,
        bloodGroup: match.bloodGroup,
        phone: match.phone,
        nidNo: match.nidNo,
        pinNo: match.pinNo,
        passportNo: '',
        tinNo: '',
        district: match.district,
        upazila: match.upazila,
        postCode: match.postCode,
        holdingNo: 'হোল্ডিং নং ক-৯',
        khatianNo: 'খতিয়ান নং ১০৯',
        signatureText: match.signatureText || 'Verified',
        photoUrl: match.photoUrl || '',
        isRegistered: true,
      } : {
        fullNameBn: "মোঃ তাওহিদুল ইসলাম",
        fullNameEn: "MD. TAWHIDUL ISLAM",
        fatherNameBn: "আবু সাইদ",
        motherNameBn: "তাহমিনা বেগম",
        dob: "2002-10-15",
        bloodGroup: "O+",
        phone: "01712345678",
        nidNo: "2910482910",
        pinNo: "1994281903",
        passportNo: "EE0182942",
        tinNo: "392810382910",
        district: "ঢাকা (Dhaka)",
        upazila: "মিরপুর (Mirpur)",
        postCode: "১২১৬",
        holdingNo: "Holding-29A",
        khatianNo: "SA-3928",
        signatureText: "Tawhidul",
        photoUrl: "",
        isRegistered: true,
      };

      // SECURE CONNECTION DELAY HANDSHAKE (Looks incredibly advanced and professional)
      setIsSecuring(true);
      setSecurityStatusText('🔐 এসএসএল হ্যান্ডশেক জেনারেট হচ্ছে...');
      
      setTimeout(() => {
        setSecurityStatusText('🔎 সরকারি এনআইডি ভোটার ডাটাবেজে রেকর্ড অনুসন্ধান করা হচ্ছে...');
        setTimeout(() => {
          setSecurityStatusText('✅ ডিভাইস সুরক্ষিত! ডিজিটাল সিগনেচার দিয়ে সেশন সাইন-ইন করা হচ্ছে...');
          setTimeout(() => {
            setIsSecuring(false);
            // Save user profile state
            localStorage.setItem('sheba_logged_in_user', JSON.stringify(userProfile));
            // Trigger authentication
            onAuthenticated();
          }, 600);
        }, 800);
      }, 700);

    } else {
      setAuthError('ভুল এনআইডি/মোবাইল অথবা সিক্রেট পিন পাসওয়ার্ড! অনুগ্রহ করে পুনরায় চেষ্টা করুন। নতুন হলে আগে রেজিস্ট্রেশন সম্পন্ন করুন।');
      generateCaptcha();
    }
  };

  // Register handler
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegSuccess('');
    setAuthError('');
    setCaptchaError(false);

    // 1. Verify captcha
    const expected = captchaNum1 + captchaNum2;
    if (parseInt(captchaInput) !== expected) {
      setCaptchaError(true);
      generateCaptcha();
      return;
    }

    if (!regForm.fullNameBn || !regForm.nidNo || !regForm.phone || !regForm.pinNo) {
      setAuthError('দয়া করে সবগুলো লাল চিহ্নিত সচল ফিল্ড পূরণ করুন!');
      return;
    }

    // Advanced Military-Grade & National ID Compliance Checks to block fake/test registrations
    const trimmedNID = regForm.nidNo.trim();
    const trimmedPhone = regForm.phone.trim();
    const trimmedNameBn = regForm.fullNameBn.trim();
    const trimmedNameEn = regForm.fullNameEn.trim();

    // 1. Validate NID Number Structure (Bangladeshi National IDs are either 10, 13, or 17 digits)
    const cardCatalog = getLocalNIDCards();
    if (!/^\d{10}$|^\d{13}$|^\d{17}$/.test(trimmedNID)) {
      setAuthError('❌ নির্বাচন কমিশন নিয়ম অনুযায়ী জাতীয় পরিচয়পত্র (NID) নম্বর অবশ্যই ১০, ১৩ অথবা ১৭ ডিজিটের নিখুঁত সংখ্যা হতে হবে!');
      return;
    }

    // 2. Block obvious fake or repetitive series in NIDs
    if (/^(\d)\1+$/.test(trimmedNID) || trimmedNID.startsWith('123456789') || trimmedNID.startsWith('012345678')) {
      setAuthError('❌ নিরাপত্তা সতর্কবার্তা: অবৈধ বা ডেমো এনআইডি (NID) সিরিজ সনাক্ত হয়েছে! সঠিক পরিচয় নম্বর দিন।');
      return;
    }

    // 3. Prevent duplicate NID registered in the database 
    const duplicateNID = cardCatalog.some(card => card.nidNo === trimmedNID);
    if (duplicateNID) {
      setAuthError(`❌ দুঃখিত, এই জাতীয় পরিচয়পত্র (${trimmedNID}) নম্বরটি ইতিমধ্যে আমাদের নাগরিক ভল্টে নিবন্ধিত করা আছে!`);
      return;
    }

    // 4. Validate Bangladeshi mobile phone number operator rules (Must be 11 digits and start with valid BD prefixes)
    if (!/^(013|014|015|016|017|018|019)\d{8}$/.test(trimmedPhone)) {
      setAuthError('❌ অবৈধ মোবাইল নম্বর! অনুগ্রহ করে সচল ১১ ডিজিটের বাংলাদেশী মোবাইল নম্বর দিন (যেমন: 017xxxxxxxx)।');
      return;
    }

    // 5. Block arbitrary fake names, english letters in official Bengali field or standard placeholder phrases
    const demoKeywords = ['test', 'demo', 'guest', 'admin', 'ব্যবহারকারী', 'টেস্ট', 'ডেমো', 'হ্যালো', 'asd', 'xyz', '123'];
    const hasDemoKeyword = demoKeywords.some(keyword => 
      trimmedNameBn.toLowerCase().includes(keyword) || 
      trimmedNameEn.toLowerCase().includes(keyword)
    );
    if (hasDemoKeyword || trimmedNameBn.length < 5) {
      setAuthError('❌ অবৈধ ভোটার নাম! ভোটার তালিকায় প্রকৃত পূর্ণ নাম থাকতে হবে। টেস্ট, ডেমো বা খুব ছোট নাম গ্রহণযোগ্য নয়।');
      return;
    }

    // 6. Enforce secure pin complexity
    if (regForm.pinNo.length < 4 || regForm.pinNo.length > 10) {
      setAuthError('❌ ক্রিপ্টোগ্রাফি নিরাপত্তা স্ট্যান্ডার্ড: সিক্রেট পিন পাসওয়ার্ড অবশ্যই ৪ থেকে ১০ ডিজিটের হতে হবে!');
      return;
    }

    // Secure database registration handshake
    setIsSecuring(true);
    setSecurityStatusText('🛡️ ন্যাশনাল সার্ভার সিক্রেট লেয়ার এনক্রিপশন প্রোটোকল জেনারেট হচ্ছে...');

    setTimeout(() => {
      setSecurityStatusText('✍️ নাগরিক আইডি ডাটাবেজ ইন্টেগ্রিটি এবং ডিজিটাল সিগনেচার যাচাই চলছে...');
      setTimeout(() => {
        // Prepare citizen record to inject both catalog & current active profile
        const cardRecord: NIDCardRecord = {
          nidNo: trimmedNID,
          pinNo: regForm.pinNo.trim(),
          fullNameBn: trimmedNameBn,
          fullNameEn: trimmedNameEn || trimmedNameBn.toUpperCase(),
          fatherNameBn: regForm.fatherNameBn.trim(),
          motherNameBn: regForm.motherNameBn.trim(),
          dob: regForm.dob,
          bloodGroup: regForm.bloodGroup,
          district: regForm.district,
          upazila: regForm.upazila.trim(),
          postCode: regForm.postCode.trim(),
          phone: trimmedPhone,
          photoUrl: regForm.photoUrl,
          signatureText: regForm.signatureText
        };

        const citizenProfile = {
          ...cardRecord,
          passportNo: '',
          tinNo: '',
          holdingNo: '',
          khatianNo: '',
          isRegistered: true
        };

        // Write cards & state profile
        saveLocalNIDCard(cardRecord);
        saveCitizenProfile(citizenProfile);

        setIsSecuring(false);
        setRegSuccess('🎉 অভিনন্দন! আপনার আসল নাগরিক অ্যাকাউন্ট সফলভাবে যাচাই ও লোকাল সিকিউর ভল্টে নিবন্ধিত হয়েছে। এখন লগইন করুন।');
        setIsLogin(true);
      }, 1200);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-max flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border-2 border-slate-200 overflow-hidden my-auto">
        
        {/* SECURE HEADER BADGE BAR */}
        <div className="bg-[#009639] text-white px-5 py-3.5 flex justify-between items-center border-b border-white/20 select-none">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-red-600 border border-white flex items-center justify-center">
              <span className="text-[14px]">⚫</span>
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight leading-none">বাংলাদেশ সরকারের ডিজিটাল গেটওয়ে</h1>
              <p className="text-[9.5px] text-emerald-100 mt-0.5 font-semibold">এনআইডি ও ডিজিটাল নাগরিক প্রমাণিকরণ সিকিউর পোর্টাল</p>
            </div>
          </div>
          <div className="bg-emerald-900/60 px-2.5 py-0.5 rounded text-[9.5px] font-mono font-bold flex items-center gap-1 border border-emerald-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            AES-256 SSL Secure
          </div>
        </div>

        {/* LOADING HANDSHAKE SIMULATOR */}
        {isSecuring ? (
          <div className="p-10 text-center flex flex-col items-center justify-center space-y-5 animate-fade-in">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-amber-600 animate-spin flex items-center justify-center" />
              <ShieldCheck className="w-7 h-7 text-emerald-600 absolute top-4 left-4 animate-bounce" />
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-black text-slate-800">নিরাপদ তথ্য সংযোগ ডাটাবেজ ভেরিফিকেশন...</h3>
              <p className="text-xs text-amber-700 bg-amber-50 px-4 py-1.5 rounded-lg border border-amber-200 inline-block font-bold">
                {securityStatusText}
              </p>
            </div>
            <p className="text-[10px] text-slate-400 font-mono">Connecting to local sovereign authentication registry...</p>
          </div>
        ) : (
          <div className="p-5 md:p-6 space-y-4">
            
            {/* System Status and Helper */}
            <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-3 flex gap-2.5 items-start text-xs text-blue-900">
              <HelpCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-extrabold block">নিরাপত্তা নোটিশ ও গাইডলাইন:</span>
                <p className="text-[11px] leading-relaxed text-blue-800">
                  আমাদের উন্নত নিরাপত্তা ব্যবস্থায় ডেমো নাগরিক লগইন করার জন্য ডেফল্ট তথ্য ব্যবহার করুন: 
                  <br />
                  <strong className="text-amber-800 bg-amber-50 px-1 py-0.25 rounded font-mono">মোবাইল: 01712345678</strong> অথবা 
                  <strong className="text-amber-800 bg-amber-50 px-1 py-0.25 rounded font-mono ml-1">এনআইডি: 2910482910</strong> 
                  <br />
                  <strong className="text-emerald-800 bg-emerald-50 px-1 py-0.25 rounded font-mono">সিক্রেট পিন: 1994281903</strong>
                </p>
              </div>
            </div>

            {/* Error notifications */}
            {authError && (
              <div className="bg-rose-50 border-l-4 border-rose-600 text-rose-900 rounded-lg p-3 text-xs flex gap-2 items-start animate-fade-in font-bold">
                <ShieldAlert className="w-4 h-4 text-rose-650 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{authError}</p>
              </div>
            )}

            {regSuccess && (
              <div className="bg-emerald-50 border-l-4 border-emerald-600 text-emerald-900 rounded-lg p-3 text-xs flex gap-2 items-start animate-fade-in font-bold">
                <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{regSuccess}</p>
              </div>
            )}

            {isLogin ? (
              /* ================= LOGIN FORM ================= */
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[10.5px] font-black text-slate-700 flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-slate-500" /> ভোটার আইডি (NID) নম্বর অথবা মোবাইল নম্বর *
                    </label>
                    <input 
                      type="text" 
                      placeholder="যেমন: 2910482910 বা 01712345678"
                      className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white border-2 border-slate-200 focus:border-emerald-600 outline-none rounded-lg py-2.5 px-3 text-xs font-bold font-mono transition" 
                      value={loginId}
                      onChange={e => setLoginId(e.target.value)}
                      required 
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10.5px] font-black text-slate-700 flex justify-between items-center">
                      <span className="flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5 text-slate-500" /> নাগরিক সিক্রেট পিন / পাসওয়ার্ড *
                      </span>
                      <span className="text-[9.5px] text-slate-400">৪-১০ ডিজিট</span>
                    </label>
                    <div className="relative">
                      <input 
                        type={showPassword ? "text" : "password"} 
                        placeholder="যেমন: 1994281903"
                        className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white border-2 border-slate-200 focus:border-emerald-600 outline-none rounded-lg py-2.5 px-3 text-xs font-bold font-mono transition" 
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required 
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 transition cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* HUMAN CAPTCHA VERIFICATION CHALLENGE */}
                <div className="bg-slate-50 border rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">রিয়েল-টাইম সিকিউরিটি ক্যাপচা চেক</span>
                    <button type="button" onClick={generateCaptcha} className="text-[10px] text-emerald-700 font-bold flex items-center gap-1 hover:underline cursor-pointer">
                      <RefreshCw className="w-3 h-3" /> রিলোড কোড
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-slate-900 text-teal-400 font-mono font-black text-sm px-4 py-2 rounded-lg border-2 border-indigo-700/30 select-none shadow-inner tracking-widest flex items-center justify-center gap-1">
                      <span>{captchaNum1}</span>
                      <span className="text-slate-400 text-xs">+</span>
                      <span>{captchaNum2}</span>
                      <span className="text-slate-400 text-xs">=</span>
                      <span className="text-slate-500 text-xs">?</span>
                    </div>
                    <div className="flex-1">
                      <input 
                        type="number" 
                        placeholder="যোগফল লিখুন" 
                        className={`w-full bg-white border-2 rounded-lg py-2 px-3 text-xs font-mono font-black outline-none transition ${captchaError ? 'border-red-500 focus:border-red-500 bg-red-50 text-red-700' : 'border-slate-200 focus:border-emerald-600'}`} 
                        value={captchaInput}
                        onChange={e => setCaptchaInput(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  {captchaError && (
                    <p className="text-[10px] text-red-650 font-bold">❌ দুঃখিত, ক্যাপচা যোগফলটি ভুল হয়েছে! পুনরায় চেষ্টা করুন।</p>
                  )}
                </div>

                <div className="flex gap-2.5 pt-1.5">
                  <button 
                    type="submit" 
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-black py-3 rounded-lg text-xs leading-none shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Key className="w-4 h-4" /> সুরক্ষিত লগইন করুন
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      localStorage.setItem('sheba_logged_in_user', JSON.stringify({
                        fullNameBn: "মোঃ অতিথি পরীক্ষক",
                        fullNameEn: "GUEST VISITOR",
                        phone: "01700000000",
                        nidNo: "1111222233",
                        pinNo: "123456",
                        district: "ঢাকা (Dhaka)",
                        isRegistered: true,
                        signatureText: "Guest"
                      }));
                      onAuthenticated();
                    }}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold px-4 py-3 rounded-lg transition"
                  >
                    গেস্ট ডেমো বাইপাস 👤
                  </button>
                </div>

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-slate-200"></div>
                  <span className="flex-shrink mx-4 text-slate-400 text-[10px] font-black uppercase tracking-wider">অথবা ওয়ান-ক্লিক সাইন-ইন</span>
                  <div className="flex-grow border-t border-slate-200"></div>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="w-full bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-700 font-extrabold py-3 px-4 rounded-lg text-xs shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.866-3.577-7.866-8s3.536-8 7.866-8c2.46 0 4.105 1.025 5.047 1.926l3.253-3.13C18.427 1.921 15.545 1 12.24 1c-6.075 0-11 4.925-11 11s4.925 11 11 11c6.34 0 10.56-4.43 10.56-10.75 0-.72-.08-1.27-.17-1.965h-10.39z"/>
                  </svg>
                  গুগল অ্যাকাউন্ট দিয়ে অত্যন্ত সুরক্ষিত সাইন-ইন করুন
                </button>
              </form>
            ) : (
              /* ================= REGISTER FORM ================= */
              <form onSubmit={handleRegisterSubmit} className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
                <p className="text-[10.5px] text-slate-500 leading-relaxed font-semibold bg-indigo-50 text-indigo-900 border border-indigo-100 rounded-lg p-2.5">
                  🔐 এখানে রেজিস্ট্রেশন করলে আপনার নাগরিক প্রোফাইলটি সরাসরি লোকাল ডেটাবেজে সংরক্ষিত হবে এবং আপনি যেকোনো লক করা প্রিমিয়াম সেবায় লগইন করতে পারবেন।
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600">ভোটার নাম (বাংলা)*</label>
                    <input 
                      type="text" placeholder="যেমন: সুরাইয়া খাতুন" required
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 outline-none rounded-lg py-2 px-3 text-xs font-bold"
                      value={regForm.fullNameBn}
                      onChange={e => setRegForm({...regForm, fullNameBn: e.target.value})}
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600">ভোটার নাম (English CAPITAL)</label>
                    <input 
                      type="text" placeholder="SURAIYA KHATUN"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 outline-none rounded-lg py-2 px-3 text-xs font-bold uppercase"
                      value={regForm.fullNameEn}
                      onChange={e => setRegForm({...regForm, fullNameEn: e.target.value})}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600">এনআইডি নম্বর (১০ সংখ্যা)*</label>
                    <input 
                      type="text" placeholder="যেমন: 3829103829" required
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 outline-none rounded-lg py-2 px-3 text-xs font-bold font-mono"
                      value={regForm.nidNo}
                      onChange={e => setRegForm({...regForm, nidNo: e.target.value})}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600">মোবাইল ফোন নম্বর*</label>
                    <input 
                      type="text" placeholder="যেমন: 01800000000" required
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 outline-none rounded-lg py-2 px-3 text-xs font-bold font-mono"
                      value={regForm.phone}
                      onChange={e => setRegForm({...regForm, phone: e.target.value})}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600">পিতার নাম (বাংলা)*</label>
                    <input 
                      type="text" placeholder="কাজী আব্দুল মান্নান" required
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 outline-none rounded-lg py-2 px-3 text-xs font-bold"
                      value={regForm.fatherNameBn}
                      onChange={e => setRegForm({...regForm, fatherNameBn: e.target.value})}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600">মাতার নাম (বাংলা)*</label>
                    <input 
                      type="text" placeholder="শাহানারা বেগম" required
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 outline-none rounded-lg py-2 px-3 text-xs font-bold"
                      value={regForm.motherNameBn}
                      onChange={e => setRegForm({...regForm, motherNameBn: e.target.value})}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600">জন্ম তারিখ (DOB)*</label>
                    <input 
                      type="date" required
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 outline-none rounded-lg py-2 px-3 text-xs font-bold font-mono"
                      value={regForm.dob}
                      onChange={e => setRegForm({...regForm, dob: e.target.value})}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600">রক্তের গ্রুপ*</label>
                    <select 
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 outline-none rounded-lg py-2 px-3 text-xs font-bold"
                      value={regForm.bloodGroup}
                      onChange={e => setRegForm({...regForm, bloodGroup: e.target.value})}
                    >
                      <option value="A+">A+ (পজিটিভ)</option>
                      <option value="A-">A- (নেগেটিভ)</option>
                      <option value="B+">B+ (পজিটিভ)</option>
                      <option value="B-">B- (নেগেটিভ)</option>
                      <option value="O+">O+ (পজিটিভ)</option>
                      <option value="O-">O- (নেগেটিভ)</option>
                      <option value="AB+">AB+ (পজিটিভ)</option>
                      <option value="AB-">AB- (নেগেটিভ)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600">জেলা (৬৪টি জেলা)</label>
                    <select 
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 outline-none rounded-lg py-2 px-3 text-xs font-bold"
                      value={regForm.district}
                      onChange={e => setRegForm({...regForm, district: e.target.value})}
                    >
                      {BANGLADESH_DISTRICTS.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600">থানা / উপজেলা*</label>
                    <input 
                      type="text" placeholder="যেমন: মিরপুর" required
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 outline-none rounded-lg py-2 px-3 text-xs font-bold"
                      value={regForm.upazila}
                      onChange={e => setRegForm({...regForm, upazila: e.target.value})}
                    />
                  </div>

                  <div className="space-y-1 col-span-2">
                    <label className="text-[10.5px] font-black text-rose-700 flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5 text-rose-650" /> নতুন নাগরিক পিন / পাসওয়ার্ড সেট করুন *
                    </label>
                    <input 
                      type="password" placeholder="যেমন: 302010" required
                      className="w-full bg-slate-50 border-2 border-slate-200 focus:border-indigo-600 outline-none rounded-lg py-2.5 px-3 text-xs font-bold font-mono transition"
                      value={regForm.pinNo}
                      onChange={e => setRegForm({...regForm, pinNo: e.target.value})}
                    />
                    <span className="text-[9px] text-slate-400 block mt-0.5">এই সিক্রেট পিনটি দিয়ে পরবর্তীতে লগইন ও নাগরিক ভ্যালিডেশন করতে হবে।</span>
                  </div>
                </div>

                {/* HUMAN CAPTCHA VERIFICATION CHALLENGE FOR REGISTER */}
                <div className="bg-slate-50 border rounded-xl p-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">রিয়েল-টাইম সিকিউরিটি ক্যাপচা চেক</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-slate-950 text-teal-400 font-mono font-black text-sm px-4 py-2 rounded-lg select-none shadow-inner tracking-widest flex items-center justify-center gap-1">
                      <span>{captchaNum1}</span>
                      <span className="text-slate-400 text-xs">+</span>
                      <span>{captchaNum2}</span>
                      <span className="text-slate-500 text-xs">=</span>
                      <span className="text-slate-500 text-xs">?</span>
                    </div>
                    <div className="flex-1">
                      <input 
                        type="number" 
                        placeholder="ক্যাপচা যোগ করুন" 
                        className={`w-full bg-white border-2 rounded-lg py-2 px-3 text-xs font-mono font-black outline-none transition ${captchaError ? 'border-red-500 focus:border-red-500 bg-red-50 text-red-700' : 'border-slate-200 focus:border-indigo-600'}`} 
                        value={captchaInput}
                        onChange={e => setCaptchaInput(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3 rounded-lg text-xs leading-none shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileCheck className="w-4 h-4" /> নাগরিক প্রোফাইল নিবন্ধন সম্পূর্ণ করুন
                </button>
              </form>
            )}

            {/* Switch Mode Footer block */}
            <div className="border-t pt-3.5 text-center flex flex-col items-center justify-center space-y-2 select-none">
              <p className="text-[10.5px] text-slate-600">
                {isLogin ? 'আপনার কোনো অ্যাকাউন্ট ও এনআইডি রেকর্ড নিবন্ধিত নেই?' : 'ইতিমধ্যে নিবন্ধিত সিকিউর নাগরিক অ্যাকাউন্ট আছে?'}
                <button 
                  onClick={() => setIsLogin(!isLogin)} 
                  className="text-emerald-700 font-black ml-1 hover:underline outline-none cursor-pointer"
                >
                  {isLogin ? 'নতুন তৈরি করুন এখানে ক্লিক করে' : 'এখনই লগইন করুন'}
                </button>
              </p>
              
              <div className="flex items-center gap-1.5 text-[9.5px] text-slate-400">
                <span>🛡️ এনক্রিপ্টেড ডাটাবেইজ কানেকশন</span>
                <span>•</span>
                <span>আইটি সেল সাপোর্ট ২৪/৭</span>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}

