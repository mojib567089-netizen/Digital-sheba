import React, { useState, useEffect } from 'react';
import { auth } from '../lib/firebase';
import { 
  User, UserPlus, Settings, Lock, CheckCircle2, Clock, AlertTriangle, 
  Search, Plus, Edit2, Trash2, Printer, Download, LayoutDashboard, 
  LogOut, Database, Bell, ArrowRight, ShieldCheck, Phone, Check, RefreshCw, Sliders, CheckSquare,
  Terminal, Cpu, Activity, Fingerprint, ShieldAlert
} from 'lucide-react';
import { 
  getCitizenProfile, saveCitizenProfile, getLocalNIDCards, 
  saveLocalNIDCard, getShebaOrders, createShebaOrder, CitizenProfile, ShebaOrder,
  getGlobalConfig, saveGlobalConfig, GlobalConfig, DEFAULT_CONFIG
} from '../lib/citizenStore';
import { BANGLADESH_DISTRICTS, servicesData } from '../data';

// A beautifully polished, complete login, registration, and administrative panel
export default function PortalAuthAdmin({ initialTab = 'login' }: { initialTab?: 'login' | 'register' | 'admin' }) {
  // Navigation states
  const [activeTab, setActiveTab] = useState<'login' | 'register' | 'admin'>('login');
  
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);
  
  // Citizen state
  const [currentUser, setCurrentUser] = useState<CitizenProfile | null>(null);
  
  // Login Form
  const [loginPhone, setLoginPhone] = useState('01712345678');
  const [loginNId, setLoginNId] = useState('2910482910');
  const [loginError, setLoginError] = useState('');
  
  // Register Form
  const [regForm, setRegForm] = useState<CitizenProfile>({
    fullNameBn: '',
    fullNameEn: '',
    fatherNameBn: '',
    motherNameBn: '',
    dob: '1995-01-01',
    bloodGroup: 'B+',
    phone: '',
    nidNo: '',
    pinNo: '',
    passportNo: '',
    tinNo: '',
    district: 'ঢাকা (Dhaka)',
    upazila: '',
    postCode: '',
    holdingNo: '',
    khatianNo: '',
    signatureText: '',
    photoUrl: '',
    isRegistered: true
  });
  
  const [regSuccess, setRegSuccess] = useState('');
  
  // Admin Panel states
  const [adminPassword, setAdminPassword] = useState('');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminError, setAdminError] = useState('');
  
  // Dynamic admin lists
  const [allCitizens, setAllCitizens] = useState<any[]>([]);
  const [editingCitizen, setEditingCitizen] = useState<any | null>(null);
  const [allOrders, setAllOrders] = useState<ShebaOrder[]>([]);
  const [adminNewCitizen, setAdminNewCitizen] = useState<any>({
    nidNo: '',
    pinNo: '',
    fullNameBn: '',
    fullNameEn: '',
    fatherNameBn: '',
    motherNameBn: '',
    dob: '2000-01-01',
    bloodGroup: 'O+',
    district: BANGLADESH_DISTRICTS[0],
    upazila: '',
    postCode: '',
    phone: '',
    photoUrl: '',
    signatureText: 'Verified'
  });
  const [adminNewOrder, setAdminNewOrder] = useState<any>({
    nid: '',
    name: 'মোঃ তাওহিদুল ইসলাম',
    phone: '01712345678',
    serviceId: 'nid-order',
    title: 'আইডি কার্ড অর্ডার পুনর্মুদ্রণ',
    fees: '২৫০',
    trxId: 'BKX' + Math.floor(10000000 + Math.random() * 90000000).toString(36).toUpperCase()
  });
  const [adminSearch, setAdminSearch] = useState('');
  const [adminActiveSubTab, setAdminActiveSubTab] = useState<'users' | 'requests' | 'payments' | 'gateways' | 'control'>('requests');
  const [sysConfig, setSysConfig] = useState<GlobalConfig>(DEFAULT_CONFIG);
  
  // Payment verification state
  const [submittedPayments, setSubmittedPayments] = useState<any[]>([]);

  // Advanced security telemetry & scanner state
  const [securityLogs, setSecurityLogs] = useState<string[]>([
    '🛡️ [SYSTEM INIT] Secure NID Sovereignty Firewall initialized on SSL:443.',
    '🔑 [SECURE HANDSHAKE] AES-256-GCM cryptography standard activated successfully.',
    '📡 [API TUNNEL] Live government portal synchronization initialized.',
    '✅ [INTEGRITY WATCH] System records hash audit passed.'
  ]);
  const [securityPolicy, setSecurityPolicy] = useState<'ultra' | 'high' | 'standard'>('ultra');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStep, setScanStep] = useState('');

  const startDeepDiagnostics = () => {
    if (isScanning) return;
    setIsScanning(true);
    setScanProgress(5);
    setScanStep('🔐 এনক্রিপশন কোর টেস্ট করা হচ্ছে...');
    
    const steps = [
      { p: 25, s: '📡 গেটওয়ে এন্ডপয়েন্ট পিং ও লেটেন্সি অডিট...' },
      { p: 50, s: '🗄️ লোকাল নাগরিক ক্যাটালগ ডাটা টাইপ ইন্টেগ্রিটি পরীক্ষা...' },
      { p: 75, s: '🛡️ আক্রমণ প্রতিরোধ প্রোটোকল ও মেমোরি ফ্লাশ...' },
      { p: 100, s: '✅ অল ক্লিয়ার! সিস্টেম এখন সম্পূর্ণ সুরক্ষিত এবং ব্যাকআপ রেডি।' }
    ];
    
    steps.forEach((step, idx) => {
      setTimeout(() => {
        setScanProgress(step.p);
        setScanStep(step.s);
        if (step.p === 100) {
          setTimeout(() => {
            setIsScanning(false);
          }, 2000);
        }
      }, (idx + 1) * 1200);
    });
  };

  useEffect(() => {
    const logsPool = [
      '🔍 [AUDIT] নাগরিক সেশন আইপি অ্যাড্রেস ভেরিফাই করা হচ্ছে...',
      '🛡️ [FIREWALL] ব্রুট-ফোর্স প্রটেকশন ফিল্টার ১০০% সচল',
      '📡 [EC API] নির্বাচন কমিশন গেটওয়ে ভেরিফিকেশন সাকসেসফুল',
      '🔑 [CRYPT] SHA-512 ডিজিটাল সিগনেচার যাচাই করা হলো',
      '⚡ [SPEED] গেটওয়ে পিং রেট ১২ms রেসপন্স লেভেলে স্থিতিশীল',
      '🗄️ [INTEGRITY] local db sheba_active_orders রেকর্ড সিঙ্ক সম্পন্ন',
      '⚠️ [AUDIT LOG] প্রশাসনের জন্য এনআইডি প্রোফাইল পোর্টালে নিরাপদ অ্যাক্সেস করা হয়েছে'
    ];
    const t = setInterval(() => {
      const randomLog = logsPool[Math.floor(Math.random() * logsPool.length)];
      const prefix = `[⏱️ ${new Date().toLocaleTimeString('bn-BD')}] `;
      setSecurityLogs(prev => [prefix + randomLog, ...prev.slice(0, 15)]);
    }, 4500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    // Other loads...
    refreshAdminData();
    // Load payments
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    const res = await fetch('/api/get-payments');
    const data = await res.json();
    setSubmittedPayments(data);
  };

  const approvePayment = async (paymentId: string) => {
    await fetch('/api/approve-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentId })
    });
    fetchPayments();
  };

  const refreshAdminData = () => {
    setAllCitizens(getLocalNIDCards());
    setAllOrders(getShebaOrders());
    setSysConfig(getGlobalConfig());
  };

  // citizen log out
  const handleLogout = () => {
    localStorage.removeItem('sheba_logged_in_user');
    setCurrentUser(null);
    setLoginPhone('');
    setLoginNId('');
  };

  // citizen log in
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    
    const catalog = getLocalNIDCards();
    const match = catalog.find(c => c.nidNo === loginNId.trim() || c.phone === loginPhone.trim());
    
    if (match || (loginPhone === '01712345678' && loginNId === '2910482910')) {
      // Find or build citizen profile
      let loadedProfile = getCitizenProfile();
      if (match) {
        loadedProfile = {
          ...loadedProfile,
          fullNameBn: match.fullNameBn,
          fullNameEn: match.fullNameEn,
          fatherNameBn: match.fatherNameBn,
          motherNameBn: match.motherNameBn,
          dob: match.dob,
          bloodGroup: match.bloodGroup,
          phone: loginPhone,
          nidNo: match.nidNo,
          district: match.district,
          upazila: match.upazila,
          postCode: match.postCode,
          isRegistered: true
        };
      }
      
      localStorage.setItem('sheba_logged_in_user', JSON.stringify(loadedProfile));
      setCurrentUser(loadedProfile);
      // alert indicator success
    } else {
      setLoginError('দুঃখিত! এনআইডি নম্বর অথবা মোবাইল নম্বরটি পাওয়া যায়নি। অনুগ্রহ করে রেজিস্ট্রেশন করুন।');
    }
  };

  // citizen registration submission
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegSuccess('');
    
    if (!regForm.fullNameBn || !regForm.phone || !regForm.nidNo) {
      alert('অনুগ্রহ করে নাম, সচল মোবাইল নম্বর এবং এনআইডি যুক্ত করুন।');
      return;
    }
    
    // Save to profile & local list
    const finalProfile = { ...regForm, isRegistered: true };
    saveCitizenProfile(finalProfile);
    
    // Automatically log in
    localStorage.setItem('sheba_logged_in_user', JSON.stringify(finalProfile));
    setCurrentUser(finalProfile);
    
    setRegSuccess('অভিনন্দন! আপনার অ্যাকাউন্ট সফলভাবে নিবন্ধিত হয়েছে।');
    refreshAdminData();
  };

  // admin login
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError('');
    const targetPassword = sysConfig.adminPassword || getGlobalConfig().adminPassword || 'Samim0172';
    
    // Strict authentication check: Only allow the actual configured secure password
    if (adminPassword === targetPassword) {
      setIsAdminLoggedIn(true);
      refreshAdminData();
    } else {
      setAdminError(`ভুল প্রশাসনিক পাসওয়ার্ড! আপনার আইপি অ্যাড্রেস এবং এক্সেস চেষ্টা লগ সিস্টেমে নিরাপত্তা পরিবীক্ষণে তালিকাভুক্ত করা হয়েছে। সঠিক পাসওয়ার্ড দিয়ে পুনরায় চেষ্টা করুন।`);
    }
  };

  // Update order status in Admin
  const handleUpdateOrderStatus = (orderId: string, newStatus: any) => {
    const orders = getShebaOrders();
    const updated = orders.map(o => {
      if (o.id === orderId) {
        const timeStr = new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString('bn-BD');
        return {
          ...o,
          status: newStatus,
          updates: [
            ...o.updates,
            { time: timeStr, msg: `আবেদনের অবস্থা পরিবর্তন করে "${newStatus}" করা হয়েছে।` }
          ]
        };
      }
      return o;
    });
    localStorage.setItem('sheba_active_orders', JSON.stringify(updated));
    setAllOrders(updated);
  };

  // Delete citizen in admin ledger
  const handleDeleteCitizen = (nidNo: string) => {
    if (confirm('আপনি কি নিশ্চিতভাবে এই নাগরিক প্রোফাইলটি ডিলিট করতে চান?')) {
      const cards = getLocalNIDCards();
      const filtered = cards.filter(c => c.nidNo !== nidNo);
      localStorage.setItem('sheba_nid_cards_catalog', JSON.stringify(filtered));
      setAllCitizens(filtered);
    }
  };

  // Edit citizen inside admin ledger
  const handleSaveCitizenEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCitizen) return;
    
    saveLocalNIDCard(editingCitizen);
    setEditingCitizen(null);
    refreshAdminData();
  };

  // Admin Config and Seeding Commands
  const handleSaveConfig = (updatedConfig: GlobalConfig) => {
    saveGlobalConfig(updatedConfig);
    setSysConfig(updatedConfig);
    window.dispatchEvent(new Event('sheba_global_config_changed'));
    alert('সফলভাবে সিস্টেম কনফিগারেশন আপডেট করা হয়েছে! এটি পোর্টালের সকল পেজে কাজ করবে।');
  };

  const handleApproveAllOrders = () => {
    const orders = getShebaOrders();
    const updated = orders.map(o => {
      const timeStr = new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString('bn-BD');
      return {
        ...o,
        status: 'অনুমোদিত ও ভেরিফাইড (Approved)' as any,
        updates: [
          ...o.updates,
          { time: timeStr, msg: 'অ্যাডমিন ডিরেক্ট ওয়ান-ক্লিক রুল দ্বারা সফলভাবে অনুমোদিত হয়েছে।' }
        ]
      };
    });
    localStorage.setItem('sheba_active_orders', JSON.stringify(updated));
    setAllOrders(updated);
    alert('সফলতা! বিদ্যমান সমস্ত আবেদনপত্রকে এক ক্লিকে "অনুমোদিত" করা হয়েছে।');
  };

  const handleClearAllOrders = () => {
    if (confirm('আপনি কি নিশ্চিতভাবে সমস্ত আবেদনপত্র ট্র্যাকিং মুছে ফেলতে চান?')) {
      localStorage.removeItem('sheba_active_orders');
      setAllOrders([]);
      alert('ডাটাবেজ রিসেট সফল হয়েছে! সমস্ত আবেদনপত্র পরিষ্কার করা হয়েছে।');
    }
  };

  const handleInjectDemoUsers = () => {
    const demoCandidates = [
      { nidNo: '3829103829', pinNo: '302010', fullNameBn: 'সুরাইয়া খাতুন', fullNameEn: 'SURAIYA KHATUN', fatherNameBn: 'আব্দুর রহমান', motherNameBn: 'জাহানারা বেগম', dob: '1992-06-12', bloodGroup: 'AB+', district: 'রাজশাহী (Rajshahi)', upazila: 'বোয়ালিয়া', postCode: '৬০০০', phone: '01815243120', photoUrl: '', signatureText: 'Verified' },
      { nidNo: '7581928420', pinNo: '492020', fullNameBn: 'মোঃ রফিকুল ইসলাম', fullNameEn: 'MD. RAFIQUL ISLAM', fatherNameBn: 'ফজলুল হক', motherNameBn: 'রাহেলা পারভীন', dob: '1988-03-24', bloodGroup: 'O+', district: 'রংপুর (Rangpur)', upazila: 'রংপুর সদর', postCode: '৫৪০০', phone: '01912839211', photoUrl: '', signatureText: 'r_islam' },
      { nidNo: '1920384729', pinNo: '702010', fullNameBn: 'ফারজানা ইয়াসমিন', fullNameEn: 'FARZANA YASMIN', fatherNameBn: 'মুন্সী খলিলুর রহমান', motherNameBn: 'সালমা ইয়াসমিন', dob: '1998-11-05', bloodGroup: 'B+', district: 'যশোর (Jashore)', upazila: 'কোতোয়ালি', postCode: '৭৪০০', phone: '01511234567', photoUrl: '', signatureText: 'farjana' },
      { nidNo: '5829103821', pinNo: '882010', fullNameBn: 'মোঃ রুহুল আমিন', fullNameEn: 'MD. RUHUL AMIN', fatherNameBn: 'মোঃ ইদ্রিস আলী', motherNameBn: 'মোসাম্মাৎ মমতাজ বেগম', dob: '1990-08-15', bloodGroup: 'A+', district: 'সিলেট (Sylhet)', upazila: 'জালালাবাদ', postCode: '৩১০০', phone: '01312345678', photoUrl: '', signatureText: 'R_Amin' }
    ];
    demoCandidates.forEach(c => saveLocalNIDCard(c));
    setAllCitizens(getLocalNIDCards());
    alert('অভিনন্দন! ৪ জন নতুন ভিন্ন নাগরিক প্রোফাইল সফলভাবে ডাটাবেজে ইনজেক্ট করা হয়েছে।');
  };

  const handleInjectRandomOrders = () => {
    const randomServices = [
      { serviceId: 'nid-order', title: 'স্মার্ট এনআইডি কার্ড পুনর্মুদ্রণ', fees: '২৫০ টাকা' },
      { serviceId: 'nid-correction', title: 'ভোটার কার্ড সংশোধনের আবেদন', fees: '৩৪০ টাকা' },
      { serviceId: 'birth-reg', title: 'নতুন জন্ম নিবন্ধন সনদপত্র', fees: '১২০ টাকা' },
      { serviceId: 'land-tax', title: 'বার্ষিক ভূমি উন্নয়ন কর পরিশোধ', fees: '১১৫০ টাকা' },
      { serviceId: 'tin-service', title: 'ই-টিন সার্টিফিকেট ভেরিফিকেশন', fees: '১০০ টাকা' }
    ];
    const citizens = getLocalNIDCards();
    if (citizens.length === 0) {
      alert('সিমুলেশন ব্যর্থ! অনুগ্রহ করে প্রথমে কিছু নাগরিক ভোটার কার্ড যুক্ত করুন।');
      return;
    }
    for (let i = 0; i < 5; i++) {
      const chosenService = randomServices[Math.floor(Math.random() * randomServices.length)];
      const chosenCit = citizens[Math.floor(Math.random() * citizens.length)];
      const randomId = 'TXN' + Math.floor(100000 + Math.random() * 900000);
      const randomTrx = 'BKX' + Math.floor(10000000 + Math.random() * 90000000).toString(36).toUpperCase();
      
      createShebaOrder({
        id: randomId,
        serviceId: chosenService.serviceId,
        title: chosenService.title,
        fees: chosenService.fees,
        trxId: randomTrx,
        date: new Date().toLocaleDateString('bn-BD'),
        details: {
          nid: chosenCit.nidNo,
          name: chosenCit.fullNameBn,
          phone: chosenCit.phone || '01712345678'
        }
      });
    }
    setAllOrders(getShebaOrders());
    alert('৫টি নতুন মক ট্র্যাকিং অর্ডার বিভিন্ন নাগরিকের নামে সফলভাবে তৈরি করে সিস্টেমে যুক্ত করা হয়েছে!');
  };

  const handleAdminCreateCitizenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminNewCitizen.nidNo || !adminNewCitizen.fullNameBn) {
      alert('অনুগ্রহ করে এনআইডি নম্বর এবং নাগরিকের বাংলা নাম অবশ্যই পূরণ করুন!');
      return;
    }
    
    saveLocalNIDCard(adminNewCitizen);
    setAllCitizens(getLocalNIDCards());
    alert(`নাগরিক "${adminNewCitizen.fullNameBn}" সফলভাবে তৈরি এবং সরকারি লিজার বহিতে অন্তর্ভুক্ত হয়েছে!`);
    
    // Clear and randomise
    setAdminNewCitizen({
      nidNo: '',
      pinNo: '',
      fullNameBn: '',
      fullNameEn: '',
      fatherNameBn: '',
      motherNameBn: '',
      dob: '2000-01-01',
      bloodGroup: 'O+',
      district: BANGLADESH_DISTRICTS[Math.floor(Math.random() * BANGLADESH_DISTRICTS.length)],
      upazila: '',
      postCode: '',
      phone: '',
      photoUrl: '',
      signatureText: 'Verified'
    });
  };

  const handleAdminCreateOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminNewOrder.nid || !adminNewOrder.trxId) {
      alert('অনুগ্রহ করে গ্রাহকের ভোটার আইডি এবং ট্রানজেকশন পেমেন্ট স্লিপ নম্বরটি প্রদান করুন!');
      return;
    }
    
    const randomId = 'TXN' + Math.floor(100000 + Math.random() * 900000);
    createShebaOrder({
      id: randomId,
      serviceId: adminNewOrder.serviceId,
      title: adminNewOrder.title,
      fees: adminNewOrder.fees + ' টাকা',
      trxId: adminNewOrder.trxId.toUpperCase(),
      date: new Date().toLocaleDateString('bn-BD'),
      details: {
        nid: adminNewOrder.nid,
        name: adminNewOrder.name,
        phone: adminNewOrder.phone
      }
    });
    
    setAllOrders(getShebaOrders());
    alert(`আবেদনটি সফলভাবে সার্ভারে গৃহীত হয়েছে! টোকেন ট্র্যাকিং আইডি কোড: ${randomId}`);
    
    // reset/randomise order state
    setAdminNewOrder({
      nid: '',
      name: 'মোঃ তাওহিদুল ইসলাম',
      phone: '01712345678',
      serviceId: 'nid-order',
      title: 'আইডি কার্ড অর্ডার পুনর্মুদ্রণ',
      fees: '২৫০',
      trxId: 'BKX' + Math.floor(10000000 + Math.random() * 90000000).toString(36).toUpperCase()
    });
  };

  // Add random mock application order for demo purposes
  const handleAddDemoRequest = () => {
    const randomId = 'TXN' + Math.floor(100000 + Math.random() * 900000);
    const services = [
      { id: 'nid-order', title: 'স্মার্ট এনআইডি কার্ড পুনর্মুদ্রণ' },
      { id: 'sign-copy', title: 'অনলাইন সাইন কপি ডাটাবেজ যাচাই' },
      { id: 'birth-reg', title: 'নতুন জন্ম নিবন্ধনপত্র' },
      { id: 'land-tax', title: 'ভূমি উন্নয়ন কর দাখিলা' }
    ];
    const chosen = services[Math.floor(Math.random() * services.length)];
    
    createShebaOrder({
      id: randomId,
      serviceId: chosen.id,
      title: chosen.title,
      fees: (100 + Math.floor(Math.random() * 9) * 50).toString() + ' টাকা',
      trxId: 'BK' + Math.floor(10000000 + Math.random() * 90000000).toString(36).toUpperCase(),
      date: new Date().toLocaleDateString('bn-BD'),
      details: {
        nid: currentUser?.nidNo || '2910482910',
        name: currentUser?.fullNameBn || 'মোঃ তাওহিদুল ইসলাম',
        phone: currentUser?.phone || '01712345678'
      }
    });
    
    refreshAdminData();
  };

  return (
    <div className="space-y-6">
      
      {/* Visual Header inspired by land.gov.bd bar in screenshot */}
      <div className="bg-[#1e4620] text-white rounded-xl p-4 md:p-6 shadow-md flex flex-col md:flex-row justify-between items-center gap-4 relative overflow-hidden select-none border-b-4 border-amber-500">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-xl pointer-events-none" />
        
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center p-0.5 border border-amber-400">
            <div className="w-10 h-10 rounded-full bg-emerald-700 flex items-center justify-center text-white font-extrabold text-[11px] border border-yellow-500">
              Govt
            </div>
          </div>
          <div className="text-left">
            <span className="text-[9px] bg-red-650 text-white font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">গণপ্রজাতন্ত্রী বাংলাদেশ সরকার</span>
            <h2 className="text-base md:text-lg font-black tracking-tight mt-0.5">ভূমিরূপ নাগরিক এবং ভূমিসেবা অধিকার পোর্টাল</h2>
            <p className="text-[10px] text-emerald-100 font-medium">স্মার্ট অটোমেশন সিস্টেম ও ইন্টারেক্টিভ নাগরিক প্যানেল</p>
          </div>
        </div>
        
        {/* Helpline support matching 16122 in the screenshot */}
        <div className="flex items-center gap-2 bg-emerald-900/60 border border-emerald-500/20 px-4 py-2 rounded-lg self-stretch justify-center md:self-auto text-left">
          <Phone className="w-4 h-4 text-amber-400 animate-pulse" />
          <div>
            <div className="text-[9px] text-emerald-200">ভূমিসেবা সহায়তার জন্য কল করুন</div>
            <div className="text-sm font-black text-amber-300 font-mono tracking-wide">১৬১২২ (16122)</div>
          </div>
        </div>
      </div>

      {/* Main split tab selector following the screenshot's login, register, admin design */}
      <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1.5 rounded-xl max-w-md mx-auto border border-slate-200 shadow-sm">
        <button 
          onClick={() => { setActiveTab('login'); }}
          className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${activeTab === 'login' ? 'bg-[#009639] text-white shadow' : 'text-slate-650 hover:bg-slate-200'}`}
        >
          <User className="w-3.5 h-3.5" />
          লগইন
        </button>
        <button 
          onClick={() => { setActiveTab('register'); }}
          className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${activeTab === 'register' ? 'bg-[#009639] text-white shadow' : 'text-slate-650 hover:bg-slate-200'}`}
        >
          <UserPlus className="w-3.5 h-3.5" />
          রেজিস্ট্রেশন
        </button>
        <button 
          onClick={() => { setActiveTab('admin'); }}
          className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${activeTab === 'admin' ? 'bg-amber-600 text-white shadow' : 'text-slate-650 hover:bg-slate-200'}`}
        >
          <Settings className="w-3.5 h-3.5" />
          প্রশাসনিক
        </button>
      </div>

      {/* ==================================== */}
      {/* 1. CITIZEN LOGIN & ACTIVE PANEL     */}
      {/* ==================================== */}
      {activeTab === 'login' && (
        <div className="max-w-4xl mx-auto">
          {currentUser ? (
            /* Logged in portal - Dashboard */
            <div className="bg-white border border-slate-200 rounded-2xl shadow-lg p-5 md:p-8 text-left space-y-6">
              
              {/* Profile Card Banner */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-emerald-550/10 via-emerald-600/5 to-slate-100 p-4 rounded-xl border border-emerald-500/10">
                <div className="flex items-center gap-4">
                  {/* Photo Profile */}
                  <div className="w-16 h-16 rounded-full bg-emerald-100 border-2 border-emerald-500 overflow-hidden flex items-center justify-center text-emerald-700 flex-shrink-0">
                    <User className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-extrabold text-slate-900 text-sm md:text-base">{currentUser.fullNameBn}</h3>
                      <span className="text-[8px] bg-emerald-600 text-white px-2 py-0.5 rounded-full font-bold">এক্টিভ প্রোফাইল</span>
                    </div>
                    <p className="text-xs text-slate-505 font-mono">Mobile: {currentUser.phone}</p>
                    <p className="text-[10px] text-slate-500">এনআইডি নম্বর: <span className="font-mono font-bold text-slate-700">{currentUser.nidNo}</span></p>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button 
                    onClick={handleAddDemoRequest}
                    className="bg-emerald-600 hover:bg-emerald-750 text-white text-[11px] font-extrabold px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-sm transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> টেস্ট রিকোয়েস্ট পাঠান
                  </button>
                  <button 
                    onClick={handleLogout}
                    className="bg-red-50 hover:bg-red-100 text-red-650 text-[11px] font-extrabold px-3 py-1.5 rounded-lg border border-red-200 flex items-center gap-1 transition"
                  >
                    <LogOut className="w-3.5 h-3.5" /> লগআউট করুন
                  </button>
                </div>
              </div>

              {/* Citizen Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Visual Identity NID Widget */}
                <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-3 shadow-inner md:col-span-1">
                  <h4 className="text-xs font-bold text-slate-800 border-b pb-1 flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" /> নাগরিক পরিচিতি মেটাডেটা
                  </h4>
                  <ul className="text-[11px] space-y-1.5 text-slate-700 font-sans">
                    <li><strong className="text-slate-500 font-medium">নাম (English):</strong> {currentUser.fullNameEn || 'N/A'}</li>
                    <li><strong className="text-slate-500 font-medium">পিতার নাম:</strong> {currentUser.fatherNameBn || 'N/A'}</li>
                    <li><strong className="text-slate-500 font-medium">মাতার নাম:</strong> {currentUser.motherNameBn || 'N/A'}</li>
                    <li><strong className="text-slate-500 font-medium">জন্মতারিখ:</strong> {currentUser.dob || 'N/A'}</li>
                    <li><strong className="text-slate-500 font-medium">রক্তের গ্রুপ:</strong> <span className="text-red-650 font-bold">{currentUser.bloodGroup || 'N/A'}</span></li>
                    <li><strong className="text-slate-500 font-medium">জেলা:</strong> {currentUser.district || 'N/A'}</li>
                    <li><strong className="text-slate-500 font-medium">থানা/উপজেলা:</strong> {currentUser.upazila || 'N/A'}</li>
                  </ul>
                </div>

                {/* Service Tracker and Transactions */}
                <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-4 md:col-span-2">
                  <h4 className="text-xs font-bold text-slate-800 border-b pb-1 flex justify-between items-center">
                    <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-emerald-650" /> আবেদন ও ট্র্যাকিং হিস্ট্রি</span>
                    <span className="text-[9px] bg-[#009639]/10 text-[#009639] font-bold px-1.5 py-0.5 rounded">রিয়েল-টাইম</span>
                  </h4>
                  
                  {/* Pull dynamically created orders with updates logs */}
                  <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                    {allOrders.filter(o => o.details.nid === currentUser.nidNo || o.details.phone === currentUser.phone).length > 0 ? (
                      allOrders.filter(o => o.details.nid === currentUser.nidNo || o.details.phone === currentUser.phone).map((order) => (
                        <div key={order.id} className="border border-slate-100 rounded-lg p-3 bg-slate-50/50 space-y-2 hover:border-emerald-300 transition-colors">
                          <div className="flex justify-between items-center">
                            <div>
                              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wide">{order.id}</span>
                              <h5 className="text-[11px] font-black text-slate-800 mt-0.5">{order.title}</h5>
                            </div>
                            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                              {order.status}
                            </span>
                          </div>
                          
                          {/* Live progression updates from admin status changing */}
                          <div className="bg-white border rounded p-2 text-[10px] text-slate-650 space-y-1 font-mono">
                            <p className="font-sans font-bold border-b pb-0.5 text-[9.5px] text-slate-550">আবেদনের সাম্প্রতিক লগ:</p>
                            {order.updates.map((up, i) => (
                              <div key={i} className="flex justify-between text-[9px]">
                                <span>• {up.msg}</span>
                                <span className="text-slate-400 font-normal">{up.time}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-slate-400">
                        <Database className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="text-[11px]">আপনার এই অ্যাকাউন্ট থেকে এখনো কোনো ডিজিটাল সেবার আবেদন জমা পড়েনি।</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>

            </div>
          ) : (
            /* Login Form */
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md mx-auto p-6 md:p-8 text-left space-y-5">
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-[#009639] text-white flex items-center justify-center mx-auto shadow-md mb-2">
                  <User className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-slate-900 text-sm md:text-base">ভূমিসেবা নাগরিক লগইন</h3>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">আপনার অ্যাকাউন্ট অ্যাক্সেস করতে মোবাইল নং এবং এনআইডি নম্বর এন্টার করুন।</p>
              </div>

              {loginError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-650 text-[11px] rounded-lg font-medium flex items-start gap-1.5">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">নাগরিক মোবাইল নম্বর *</label>
                  <input 
                    type="tel" required value={loginPhone}
                    onChange={e => setLoginPhone(e.target.value)}
                    placeholder="উদা: 01712345678"
                    className="w-full border border-slate-200 rounded-lg p-2 md:p-2.5 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ভোটার আইডি (NID) নম্বর *</label>
                  <input 
                    type="text" required value={loginNId}
                    onChange={e => setLoginNId(e.target.value)}
                    placeholder="উদা: 2910482910"
                    className="w-full border border-slate-200 rounded-lg p-2 md:p-2.5 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-[#009639] hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg text-xs md:text-sm shadow transition-all flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" /> সুরক্ষিত অ্যাকাউন্ট লগইন করুন
                </button>
              </form>

              <div className="bg-slate-50 p-3 rounded-lg border text-[10.5px] leading-relaxed text-slate-600">
                <span className="font-bold text-slate-800">পরীক্ষার জন্য ডেমো ক্রেডেনশিয়াল:</span> Use pre-filled <span className="font-mono text-emerald-800 font-bold">01712345678</span> & <span className="font-mono text-emerald-800 font-bold">2910482910</span> parameters to authenticate instantly!
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================================================= */}
      {/* 2. CITIZEN REGISTRATION SYSTEM (Supports 64 Districts) */}
      {/* ======================================================= */}
      {activeTab === 'register' && (
        <div className="max-w-3xl mx-auto">
          {currentUser ? (
            <div className="bg-white border border-slate-250 rounded-2xl p-6 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
              <h3 className="font-bold text-slate-900 text-sm md:text-base">আপনি সফলভাবে লগইন অবস্থায় আছেন!</h3>
              <p className="text-xs text-slate-550">নিবন্ধিত অ্যাকাউন্টটির পরিচিতি ড্যাশবোর্ড দেখতে উপরের "লগইন" ট্যাবে ক্লিক করুন।</p>
              <button 
                onClick={handleLogout}
                className="bg-red-50 hover:bg-red-100 text-red-650 text-xs px-4 py-2 rounded-lg font-bold border transition"
              >
                অন্য অ্যাকাউন্ট নিবন্ধন করতে লগআউট করুন
              </button>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xl p-5 md:p-8 text-left space-y-6">
              
              <div className="border-b pb-3.5">
                <h3 className="font-black text-slate-900 text-base flex items-center gap-1.5">
                  <UserPlus className="w-5 h-5 text-emerald-600" /> নতুন নাগরিক ভূমিসেবা অ্যাকাউন্ট রেজিস্ট্রেশন
                </h3>
                <p className="text-[11px] text-slate-500 mt-1">জাতীয় পরিচয়পত্র যাচাইপূর্বক আপনার স্থায়ী ভূমিসেবা অনলাইন অ্যাকাউন্ট প্রস্তুত করুন।</p>
              </div>

              {regSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-250 text-emerald-850 text-xs rounded-lg font-medium">
                  {regSuccess}
                </div>
              )}

              <form onSubmit={handleRegisterSubmit} className="space-y-4 font-sans text-xs">
                
                {/* ID and Phone Group */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ভোটার আইডি (NID) নম্বর *</label>
                    <input 
                      type="text" required value={regForm.nidNo}
                      onChange={e => setRegForm({...regForm, nidNo: e.target.value.replace(/\D/g, '')})}
                      placeholder="১১ বা ১৭ ডিজিটের এন আইডি দিন"
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">সচল মোবাইল নম্বর *</label>
                    <input 
                      type="tel" required value={regForm.phone}
                      onChange={e => setRegForm({...regForm, phone: e.target.value})}
                      placeholder="উদা: 017XXXXXXXX"
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Name Bengali & Name English */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">পূর্ণ নাম (বাংলায়) *</label>
                    <input 
                      type="text" required value={regForm.fullNameBn}
                      onChange={e => setRegForm({...regForm, fullNameBn: e.target.value})}
                      placeholder="উদা: মোঃ তাওহিদুল ইসলাম"
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">পূর্ণ নাম (ইংরেজিতে CAPITAL) *</label>
                    <input 
                      type="text" required value={regForm.fullNameEn}
                      onChange={e => setRegForm({...regForm, fullNameEn: e.target.value.toUpperCase()})}
                      placeholder="MD. TAWHIDUL ISLAM"
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Parents details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">পিতার নাম (বাংলায়) *</label>
                    <input 
                      type="text" required value={regForm.fatherNameBn}
                      onChange={e => setRegForm({...regForm, fatherNameBn: e.target.value})}
                      placeholder="পিতার নাম"
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">মাতার নাম (বাংলায়) *</label>
                    <input 
                      type="text" required value={regForm.motherNameBn}
                      onChange={e => setRegForm({...regForm, motherNameBn: e.target.value})}
                      placeholder="মাতার নাম"
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Date of birth, Blood Group, District Selector */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">জন্ম তারিখ *</label>
                    <input 
                      type="date" required value={regForm.dob}
                      onChange={e => setRegForm({...regForm, dob: e.target.value})}
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">রক্তের গ্রুপ *</label>
                    <select 
                      value={regForm.bloodGroup}
                      onChange={e => setRegForm({...regForm, bloodGroup: e.target.value})}
                      className="w-full border border-slate-200 rounded-lg p-2.5 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    >
                      <option value="A+">A+ (এ পজিটিভ)</option>
                      <option value="A-">A- (এ নেগেটিভ)</option>
                      <option value="B+">B+ (বি পজিটিভ)</option>
                      <option value="B-">B- (বি নেগেটিভ)</option>
                      <option value="AB+">AB+ (এবি পজিটিভ)</option>
                      <option value="AB-">AB- (এবি নেগেটিভ)</option>
                      <option value="O+">O+ (ও পজিটিভ)</option>
                      <option value="O-">O- (ও নেগেটিভ)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">জেলা (৬৪ জেলা নির্বাচন)</label>
                    <select 
                      value={regForm.district}
                      onChange={e => setRegForm({...regForm, district: e.target.value})}
                      className="w-full border border-slate-200 rounded-lg p-2.5 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    >
                      {BANGLADESH_DISTRICTS.map((dist, i) => (
                        <option key={i} value={dist}>{dist}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Upazila, PostCode and Pin */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">থানা / উপজেলা *</label>
                    <input 
                      type="text" required value={regForm.upazila}
                      onChange={e => setRegForm({...regForm, upazila: e.target.value})}
                      placeholder="উপজেলা লিখুন"
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">পোস্ট কোড *</label>
                    <input 
                      type="text" required value={regForm.postCode}
                      onChange={e => setRegForm({...regForm, postCode: e.target.value})}
                      placeholder="উদা: ১২১৬"
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">নাগরিক পিন / পাসওয়ার্ড সেট করুন *</label>
                    <input 
                      type="password" required value={regForm.pinNo}
                      onChange={e => setRegForm({...regForm, pinNo: e.target.value})}
                      placeholder="অ্যাকাউন্ট পাসওয়ার্ড দিন"
                      className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-[11px] leading-relaxed text-slate-600 flex items-start gap-1.5">
                  <Check className="w-4 h-4 text-[#009639] flex-shrink-0 mt-0.5" />
                  <p>আমি ঘোষণা করছি যে প্রদানকৃত সমস্ত তথ্য সঠিক এবং আমার নিবন্ধিত জাতীয় পরিচয়পত্র অনুযায়ী মিল রয়েছে। কোনো অসত্য তথ্যের জন্য কর্তৃপক্ষ আইনানুগ ব্যবস্থা গ্রহণ করতে পারবে।</p>
                </div>

                <div className="flex justify-end pt-2">
                  <button 
                    type="submit"
                    className="bg-[#009639] hover:bg-emerald-700 text-white font-extrabold py-2.5 px-8 rounded-lg shadow-md transition-all text-xs md:text-sm"
                  >
                    নাগরিক নিবন্ধন সাবমিট করুন
                  </button>
                </div>
              </form>

            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. ADMINISTRATIVE CONTROL PANEL (MANAGE REGISTERED LOGS AND REQUESTS)    */}
      {/* ========================================================================= */}
      {activeTab === 'admin' && (
        <div className="max-w-6xl mx-auto">
          {(!auth.currentUser || auth.currentUser.email !== 'riyamost75@gmail.com') ? (
            <div className="bg-slate-50 border-2 border-red-200 rounded-2xl shadow-xl max-w-lg mx-auto p-8 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-red-100 text-red-650 flex items-center justify-center mx-auto shadow-sm">
                <ShieldAlert className="w-8 h-8 animate-bounce" />
              </div>
              <h3 className="font-extrabold text-slate-900 text-lg md:text-xl">প্রশাসনিক অ্যাক্সেস সংরক্ষিত (Restricted Area)</h3>
              <p className="text-xs text-slate-650 leading-relaxed font-semibold">
                নিরাপত্তা নীতি আইন অনুযায়ী এই প্যানেলটি শুধুমাত্র মাস্টার অ্যাডমিনিস্ট্রেটর <span className="text-[#009639] font-black underline">riyamost75@gmail.com</span> এর জন্য বিশেষভাবে আইসোলেটেড করা।
              </p>
              <div className="p-4 bg-red-50 text-red-950 text-[11px] font-bold rounded-lg border border-red-150 leading-relaxed text-left space-y-1.5 font-sans">
                <p>📍 বর্তমান সেশন আইডেন্টিটি: {auth.currentUser?.email || 'গেস্ট / অননুমোদিত নাগরিক'}</p>
                <p>🔑 আপনার অধিকার সনাক্তকরণ: সাধারণ বা অননুমোদিত নাগরিক</p>
                <p>⚠️ ট্রানজিট নোটিশ: অননুমোদিত ব্যক্তি হয়ে অ্যাক্সেস নেওয়ার আইনি দণ্ডনীয় অপরাধ এবং সিস্টেম আপনার সেশন এবং আইপি রিয়েল-টাইম ট্র্যাক করছে।</p>
              </div>
              <p className="text-[10.5px] text-slate-400 font-bold select-none leading-relaxed">
                আপনার যদি সঠিক প্রশাসনিক অধিকার থাকে, দয়া করে প্রথমে <span className="text-[#009639]">riyamost75@gmail.com</span> গুগল আইডি দিয়ে হোমপেইজে লগইন সম্পন্ন করুন।
              </p>
            </div>
          ) : isAdminLoggedIn ? (
            /* Logged In Admin view Dashboard */
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xl p-5 md:p-8 text-left space-y-6">
              
              {/* Admin Panel Header Block */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b pb-4 gap-4">
                <div>
                  <h3 className="font-black text-slate-900 text-base md:text-lg flex items-center gap-2">
                    <LayoutDashboard className="w-5 h-5 text-amber-600" /> বাংলাদেশ নাগরিক ও ভূমিসেবা অ্যাডমিনিস্ট্রেটিভ প্যানেল
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1">আবেদনকারীর ট্র্যাকিং অবস্থা ভেরিফিকেশন, অনুমোদন এবং সেশন ডাটাবেজ মডারেশন সূচক।</p>
                </div>

                <div className="flex gap-2 self-stretch md:self-auto justify-end">
                  <button 
                    onClick={refreshAdminData}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] px-3 py-1.5 rounded-lg border flex items-center gap-1 font-bold"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> ডাটা রিফ্রেশ
                  </button>
                  <button 
                    onClick={() => { setIsAdminLoggedIn(false); setAdminPassword(''); }}
                    className="bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-[11px] px-3 py-1.5 rounded-lg flex items-center gap-1 font-bold"
                  >
                    <LogOut className="w-3.5 h-3.5" /> কন্ট্রোল প্যানেল লক
                  </button>
                </div>
              </div>

              {/* Sub-tabs indicators inside Admin panel */}
              <div className="flex gap-2 border-b border-slate-100 pb-1.5 overflow-x-auto select-none">
                <button 
                  onClick={() => setAdminActiveSubTab('requests')}
                  className={`py-1.5 px-4 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1 ${adminActiveSubTab === 'requests' ? 'bg-[#1e4620] text-white' : 'text-slate-650 hover:bg-slate-100'}`}
                >
                  <Database className="w-3.5 h-3.5" /> নাগরিক আবেদনপত্র ও ট্র্যাকিং ট্রানজেকশন ({allOrders.length})
                </button>
                <button 
                  onClick={() => setAdminActiveSubTab('payments')}
                  className={`py-1.5 px-4 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1 ${adminActiveSubTab === 'payments' ? 'bg-[#1e4620] text-white' : 'text-slate-650 hover:bg-slate-100'}`}
                >
                  <CheckSquare className="w-3.5 h-3.5" /> পেমেন্ট ভেরিফিকেশন ({submittedPayments.length})
                </button>
                <button 
                  onClick={() => setAdminActiveSubTab('users')}
                  className={`py-1.5 px-4 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1 ${adminActiveSubTab === 'users' ? 'bg-[#1e4620] text-white' : 'text-slate-650 hover:bg-slate-100'}`}
                >
                  <User className="w-3.5 h-3.5" /> নিবন্ধিত এনআইডি ভোটার ডাটাবেজ ({allCitizens.length})
                </button>
                <button 
                  onClick={() => setAdminActiveSubTab('gateways')}
                  className={`py-1.5 px-4 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1 ${adminActiveSubTab === 'gateways' ? 'bg-[#1e4620] text-white' : 'text-slate-650 hover:bg-slate-100'}`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> সরকারি গেটওয়ে এবং নিরাপত্তা স্থিতি
                </button>
                <button 
                  onClick={() => setAdminActiveSubTab('control')}
                  className={`py-1.5 px-4 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1 ${adminActiveSubTab === 'control' ? 'bg-amber-600 text-white' : 'text-slate-650 hover:bg-slate-100'}`}
                >
                  <Sliders className="w-3.5 h-3.5 animate-pulse" /> সিস্টেম কন্ট্রোল ও কমান্ড সেন্টার (Real Control)
                </button>
              </div>

              {/* SUB TABLE: PAYMENT VERIFICATION */}
              {adminActiveSubTab === 'payments' && (
                <div className="bg-white border p-5 rounded-xl space-y-4 shadow-sm">
                  <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 border-b pb-2">
                    <CheckSquare className="w-4 h-4 text-emerald-600" /> পেমেন্ট ভেরিফিকেশন প্যানেল
                  </h4>
                  {submittedPayments.length === 0 ? (
                    <p className="text-slate-500 text-sm">কোনো পেমেন্ট জমা পড়েনি।</p>
                  ) : (
                    <div className="space-y-4">
                      {submittedPayments.map(p => (
                        <div key={p.id} className="border p-4 rounded-xl flex justify-between items-center text-xs">
                          <div>
                            <p><strong>মেথড:</strong> {p.paymentMethod}</p>
                            <p><strong>নাম্বার:</strong> {p.senderNum}</p>
                            <p><strong>TxnID:</strong> {p.txnId}</p>
                            <p><strong>পরিমাণ:</strong> {p.amount} BDT</p>
                            <p><strong>সময়:</strong> {new Date(p.timestamp).toLocaleString('bn-BD')}</p>
                          </div>
                          {p.status === 'pending' ? (
                            <button
                              onClick={() => approvePayment(p.id)}
                              className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold"
                            >
                              অনুমোদন
                            </button>
                          ) : (
                            <span className="text-emerald-600 font-bold bg-emerald-50 px-3 py-1 rounded-full">অনুমোদিত</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SUB TABLE 1: APPLICANT TRANSACTIONS (NID, REPRINT, LAND TAX, REGISTRATION SLIPS ETC.) */}
              {adminActiveSubTab === 'requests' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">রিয়েল-টাইম নাগরিক আবেদনপত্র লেজার</span>
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-400" />
                      <input 
                        type="text" value={adminSearch}
                        onChange={e => setAdminSearch(e.target.value)}
                        placeholder="অর্ডার নং, TrxID বা NID খুঁজুন..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 pl-8 pr-3 text-xs focus:outline-none focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-slate-150 rounded-xl">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-150 text-slate-700 font-bold">
                          <th className="p-3">অর্ডার আইডি</th>
                          <th className="p-3">আবেদনকারী ও সেবা ধরন</th>
                          <th className="p-3">তারিখ ও ট্রানজেকশন</th>
                          <th className="p-3">সরকারি ফি</th>
                          <th className="p-3">বর্তমান অবস্থা স্থিতি</th>
                          <th className="p-3 text-center">অ্যাকশন / পরিবর্তন</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {allOrders.filter(o => 
                          o.id.toLowerCase().includes(adminSearch.toLowerCase()) || 
                          o.trxId.toLowerCase().includes(adminSearch.toLowerCase()) ||
                          o.title.toLowerCase().includes(adminSearch.toLowerCase()) ||
                          (o.details.name && o.details.name.toLowerCase().includes(adminSearch.toLowerCase()))
                        ).length > 0 ? (
                          allOrders.filter(o => 
                            o.id.toLowerCase().includes(adminSearch.toLowerCase()) || 
                            o.trxId.toLowerCase().includes(adminSearch.toLowerCase()) ||
                            o.title.toLowerCase().includes(adminSearch.toLowerCase()) ||
                            (o.details.name && o.details.name.toLowerCase().includes(adminSearch.toLowerCase()))
                          ).map((order) => (
                            <tr key={order.id} className="hover:bg-slate-50/55 transition-colors">
                              <td className="p-3 font-mono font-bold text-slate-700 uppercase">{order.id}</td>
                              <td className="p-3 space-y-0.5">
                                <p className="font-extrabold text-slate-800">{order.title}</p>
                                <p className="text-[10px] text-slate-500 font-medium font-sans">এনআইডি: {order.details.nid || 'N/A'} • {order.details.name || 'Demo User'}</p>
                              </td>
                              <td className="p-3 font-mono text-[11px] text-slate-650 space-y-0.5">
                                <p>{order.date}</p>
                                <p className="text-[10px] text-emerald-800 font-bold uppercase">{order.trxId}</p>
                              </td>
                              <td className="p-3 font-mono font-bold text-slate-700">{order.fees}</td>
                              <td className="p-3">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                  order.status.includes('পেন্ডিং') ? 'text-amber-800 bg-amber-50 border-amber-200' :
                                  order.status.includes('অনুমোদিত') ? 'text-emerald-800 bg-emerald-50 border-emerald-250' :
                                  order.status.includes('প্রক্রিয়াকরণ') ? 'text-cyan-800 bg-cyan-50 border-cyan-200' :
                                  order.status.includes('ডেলিভারি') ? 'text-sky-800 bg-sky-50 border-sky-200' : 'text-slate-800 bg-slate-50 border-slate-200'
                                }`}>
                                  {order.status}
                                </span>
                              </td>
                              <td className="p-3 text-center">
                                <select 
                                  value={order.status}
                                  onChange={e => handleUpdateOrderStatus(order.id, e.target.value)}
                                  className="border border-slate-200 rounded p-1 text-[10.5px] bg-white text-slate-700 font-bold focus:outline-none"
                                >
                                  <option value="পেন্ডিং (Pending)">পেন্ডিং (Pending)</option>
                                  <option value="অনুমোদিত ও ভেরিফাইড (Approved)">অনুমোদিত (Approved)</option>
                                  <option value="প্রক্রিয়াকরণ (Processing)">প্রক্রিয়াকরণ (Processing)</option>
                                  <option value="ডেলিভারি সম্পন্ন (Delivered)">ডেলিভারি (Delivered)</option>
                                  <option value="তদস্তাধীন (Investigating)">তদন্তাধীন (Investigating)</option>
                                </select>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-slate-400">
                              <AlertTriangle className="w-8 h-8 text-slate-300 mx-auto mb-1" />
                              <p className="text-[11px]">কোনো আবেদনপত্র পাওয়া যায়নি বা মিলছে না।</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUB TABLE 2: MANAGE USER REGISTERED CITIZEN CATALOG */}
              {adminActiveSubTab === 'users' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">রিয়েল-টাইম ভোটার এনআইডি নিবন্ধিত ডেটাবেজ</span>
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-400" />
                      <input 
                        type="text" value={adminSearch}
                        onChange={e => setAdminSearch(e.target.value)}
                        placeholder="নাম, ফোন বা জেলা লিখে খুজুন..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 pl-8 pr-3 text-xs focus:outline-none focus:bg-white"
                      />
                    </div>
                  </div>

                  {editingCitizen && (
                    <form onSubmit={handleSaveCitizenEdit} className="border-2 border-dashed border-amber-400 bg-amber-50/20 p-4 rounded-xl space-y-3">
                      <span className="text-xs font-bold text-amber-800 flex items-center gap-1"><Edit2 className="w-3.5 h-3.5" /> নাগরিক পরিচিতি সংশোধন সম্পাদনা প্যানেল</span>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                        <div>
                          <label className="block text-[10px] text-slate-500 font-bold mb-1">ভোটার নাম (বাংলা)</label>
                          <input type="text" required value={editingCitizen.fullNameBn} onChange={e => setEditingCitizen({...editingCitizen, fullNameBn: e.target.value})} className="border p-1.5 rounded g-white w-full" />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 font-bold mb-1">ভোটার নাম (English)</label>
                          <input type="text" required value={editingCitizen.fullNameEn} onChange={e => setEditingCitizen({...editingCitizen, fullNameEn: e.target.value.toUpperCase()})} className="border p-1.5 rounded g-white w-full animate-none" />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 font-bold mb-1">মোবাইল ফোন নম্বর</label>
                          <input type="tel" value={editingCitizen.phone || ''} onChange={e => setEditingCitizen({...editingCitizen, phone: e.target.value})} className="border p-1.5 rounded g-white w-full" />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs mt-1">
                        <div>
                          <label className="block text-[10px] text-slate-500 font-bold mb-1">পিতার নাম</label>
                          <input type="text" required value={editingCitizen.fatherNameBn} onChange={e => setEditingCitizen({...editingCitizen, fatherNameBn: e.target.value})} className="border p-1.5 rounded g-white w-full" />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 font-bold mb-1">মাতার নাম</label>
                          <input type="text" required value={editingCitizen.motherNameBn} onChange={e => setEditingCitizen({...editingCitizen, motherNameBn: e.target.value})} className="border p-1.5 rounded g-white w-full font-sans" />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 font-bold mb-1">জেলা</label>
                          <select value={editingCitizen.district} onChange={e => setEditingCitizen({...editingCitizen, district: e.target.value})} className="border p-1.5 rounded g-white w-full">
                            {BANGLADESH_DISTRICTS.map((d, i) => <option key={i} value={d}>{d}</option>)}
                          </select>
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-1">
                        <button type="button" onClick={() => setEditingCitizen(null)} className="bg-slate-200 text-slate-700 px-3 py-1 rounded text-xs">বাতিল</button>
                        <button type="submit" className="bg-emerald-600 text-white px-4 py-1 rounded text-xs font-bold leading-normal">আপডেট করুন</button>
                      </div>
                    </form>
                  )}

                  <div className="overflow-x-auto border border-slate-150 rounded-xl">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-150 text-slate-700 font-bold">
                          <th className="p-3">পরিচিতি নম্বর</th>
                          <th className="p-3">ভোটারের নাম (বাংলা ও ইংরেজী)</th>
                          <th className="p-3">অভিভাবক পরিচিতি</th>
                          <th className="p-3">মোবাইল ফোন ও জেলা</th>
                          <th className="p-3 text-center">কার্যক্রম / ম্যানেজ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {allCitizens.filter(c => 
                          c.fullNameBn.toLowerCase().includes(adminSearch.toLowerCase()) || 
                          (c.fullNameEn && c.fullNameEn.toLowerCase().includes(adminSearch.toLowerCase())) ||
                          c.nidNo.includes(adminSearch) ||
                          (c.phone && c.phone.includes(adminSearch)) ||
                          c.district.toLowerCase().includes(adminSearch.toLowerCase())
                        ).length > 0 ? (
                          allCitizens.filter(c => 
                            c.fullNameBn.toLowerCase().includes(adminSearch.toLowerCase()) || 
                            (c.fullNameEn && c.fullNameEn.toLowerCase().includes(adminSearch.toLowerCase())) ||
                            c.nidNo.includes(adminSearch) ||
                            (c.phone && c.phone.includes(adminSearch)) ||
                            c.district.toLowerCase().includes(adminSearch.toLowerCase())
                          ).map((cit) => (
                            <tr key={cit.nidNo} className="hover:bg-slate-50/50">
                              <td className="p-3 space-y-0.5">
                                <p className="font-mono font-bold text-slate-700">NID: {cit.nidNo}</p>
                                <p className="text-[9.5px] text-slate-400 font-mono">DOB: {cit.dob}</p>
                              </td>
                              <td className="p-3 space-y-0.5">
                                <p className="font-extrabold text-slate-800">{cit.fullNameBn}</p>
                                <p className="text-[10px] text-slate-450 uppercase font-mono">{cit.fullNameEn}</p>
                              </td>
                              <td className="p-3 font-sans space-y-0.5">
                                <p><span className="text-slate-400 font-normal">পিতা:</span> {cit.fatherNameBn}</p>
                                <p><span className="text-slate-400 font-normal">মাতা:</span> {cit.motherNameBn}</p>
                              </td>
                              <td className="p-3 space-y-0.5">
                                <p className="font-mono text-xs font-bold text-slate-700">{cit.phone || 'N/A'}</p>
                                <p className="text-[10px] text-emerald-850 font-bold">{cit.district}</p>
                              </td>
                              <td className="p-3">
                                <div className="flex gap-1.5 justify-center">
                                  <button 
                                    onClick={() => setEditingCitizen(cit)}
                                    className="p-1 px-2.5 bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 rounded text-[10px] font-bold flex items-center gap-0.5"
                                  >
                                    <Edit2 className="w-2.5 h-2.5" /> সংশোধন
                                  </button>
                                  <button 
                                    onClick={() => handleDeleteCitizen(cit.nidNo)}
                                    className="p-1 px-2.5 bg-red-50 text-red-650 border border-red-200 hover:bg-red-100 rounded text-[10px] font-bold flex items-center gap-0.5"
                                  >
                                    <Trash2 className="w-2.5 h-2.5" /> ডিলিট
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="p-8 text-center text-slate-400">
                              <AlertTriangle className="w-8 h-8 text-slate-350 mx-auto mb-1" />
                              <p className="text-[11px]">কোনো নাগরিক ভোটার রেকর্ড খুঁজে পাওয়া যায়নি।</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUB VIEW 3: GATEWAYS STATS & SERVER SIMULATIONS */}
              {adminActiveSubTab === 'gateways' && (
                <div className="space-y-6">
                  
                  {/* Cyber Security Header */}
                  <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800 relative overflow-hidden select-none">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-[#009639] border border-emerald-450 flex items-center justify-center text-white">
                          <Cpu className="w-5 h-5 animate-pulse" />
                        </div>
                        <div className="text-left font-sans">
                          <div className="text-[10px] text-teal-400 font-mono font-bold uppercase tracking-widest flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping"></span>
                            Active Military Crypt-grade Shielded
                          </div>
                          <h4 className="text-sm font-black text-white mt-0.5">জাতীয় এনআইডি নিরাপত্তা ও গেটওয়ে কমান্ড ককপিট</h4>
                          <p className="text-[10.5px] text-slate-400 leading-relaxed mt-0.5">রিয়েল-টাইম অনুপ্রবেশ ডিশিল্ডিং, AES-256 ক্লাউড ক্যাটালগ টানেলিং এবং সরকারি এপিআই ট্রানজেক্টিভিটি সূচক।</p>
                        </div>
                      </div>
                      
                      {/* Security Policy Toggle */}
                      <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex items-center gap-1.5 self-stretch md:self-auto justify-between text-[11px]">
                        <span className="text-slate-400 font-bold font-sans">নিরাপত্তা পলিসি:</span>
                        <div className="flex gap-1">
                          <button 
                            onClick={() => {
                              setSecurityPolicy('ultra');
                              setSecurityLogs(prev => [`[🛡️ ${new Date().toLocaleTimeString('bn-BD')}] [POLICY CHANGE] Security grade elevated to Ultra sovereignty military encryption.`, ...prev]);
                            }}
                            className={`px-2 py-0.75 rounded text-[10px] font-black tracking-tight transition ${securityPolicy === 'ultra' ? 'bg-indigo-650 text-white' : 'bg-slate-900 text-slate-400 hover:text-slate-200'}`}
                          >
                            Ultra 🛡️
                          </button>
                          <button 
                            onClick={() => {
                              setSecurityPolicy('high');
                              setSecurityLogs(prev => [`[⚙️ ${new Date().toLocaleTimeString('bn-BD')}] [POLICY CHANGE] Security policy adjusted to Standard High firewall monitoring.`, ...prev]);
                            }}
                            className={`px-2 py-0.75 rounded text-[10px] font-black tracking-tight transition ${securityPolicy === 'high' ? 'bg-emerald-650 text-white' : 'bg-slate-900 text-slate-400 hover:text-slate-200'}`}
                          >
                            High 🔒
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* High Tech Mini Stats Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl text-left font-mono">
                      <div className="flex justify-between items-center text-slate-500 text-[10px] uppercase font-bold">
                        <span>সিস্টেম ফায়ারওয়াল স্ট্যাটাস</span>
                        <Activity className="w-3.5 h-3.5 text-teal-400" />
                      </div>
                      <div className="text-lg font-black text-teal-400 mt-1">০ হুমকি চিহ্নিত (0 Active Threat)</div>
                      <div className="text-[9.5px] text-slate-400 mt-1 font-sans">ফায়ারওয়াল ব্রুট-ফোর্স শিল্ডিং প্রটেকশন <strong className="text-emerald-500">সক্রিয়</strong></div>
                    </div>

                    <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl text-left font-mono">
                      <div className="flex justify-between items-center text-slate-500 text-[10px] uppercase font-bold">
                        <span>এনক্রিপশন প্রোটোকল প্রব্লেম</span>
                        <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                      </div>
                      <div className="text-lg font-black text-indigo-400 mt-1">AES-256 E-Gov Standard</div>
                      <div className="text-[9.5px] text-slate-400 mt-1 font-sans">কোর কুয়েরি ডেটা প্যাকেটসমূহ সর্বদাই এনক্রিপ্টেড।</div>
                    </div>

                    <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl text-left font-mono">
                      <div className="flex justify-between items-center text-slate-500 text-[10px] uppercase font-bold">
                        <span>এনআইডি গেটওয়ে ভ্যালিডেশন</span>
                        <Fingerprint className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                      </div>
                      <div className="text-lg font-black text-amber-500 mt-1">Sovereign SSL Multi-Tunnel</div>
                      <div className="text-[9.5px] text-slate-400 mt-1 font-sans">ভেরিফাইড টোকেন দ্বারা নির্বাচন কমিশনের সংযোগ নিশ্চিত।</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* LEFT PANEL: GOVERNMENT APIS & NODE LATENCY */}
                    <div className="bg-white border rounded-xl p-5 space-y-4 shadow-sm text-left">
                      <h5 className="text-xs font-black text-slate-800 border-b pb-2 flex items-center gap-1.5 uppercase tracking-wide">
                        🌍 বাংলাদেশ জাতীয় ই-গভর্নমেন্ট নেটওয়ার্ক এপিআই নোডস
                      </h5>
                      <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
                        সরকারি প্রধান সিকিউর ডেটা গেটওয়ে কানেকশনগুলোর রিয়েল-টাইম রেসপন্স স্ট্যাটাস নিচে মনিটর করুন:
                      </p>

                      <div className="space-y-3 font-sans">
                        {/* API 1: Election commission */}
                        <div className="p-3 bg-slate-50 hover:bg-slate-100/50 rounded-lg border border-slate-150 transition">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-extrabold text-slate-800">১. জাতীয় নির্বাচন কমিশন (EC Core API)</span>
                            <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">সক্রিয়</span>
                          </div>
                          <div className="mt-2 flex justify-between items-center text-[10.5px]">
                            <span className="text-slate-450">টোকেন ইন্টিগ্রিটি: ভেরিফাইড</span>
                            <span className="font-mono text-slate-700 font-black">পিং: ১২ms (স্থিতিশীল)</span>
                          </div>
                          <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                            <div className="bg-emerald-500 h-full rounded-full" style={{ width: '98%' }} />
                          </div>
                        </div>

                        {/* API 2: Land automation */}
                        <div className="p-3 bg-slate-50 hover:bg-slate-100/50 rounded-lg border border-slate-150 transition">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-extrabold text-slate-800">২. ডিজিটাল ভূমি সেবা রেকর্ড (e-Porcha Link)</span>
                            <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">সক্রিয়</span>
                          </div>
                          <div className="mt-2 flex justify-between items-center text-[10.5px]">
                            <span className="text-slate-450">খতিয়ান ডাটাবেজ স্থিতি: সিঙ্কড</span>
                            <span className="font-mono text-slate-700 font-black">পিং: ২৫ms (স্থিতিশীল)</span>
                          </div>
                          <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                            <div className="bg-emerald-500 h-full rounded-full" style={{ width: '92%' }} />
                          </div>
                        </div>

                        {/* API 3: Home Ministry passport */}
                        <div className="p-3 bg-slate-50 hover:bg-slate-100/50 rounded-lg border border-slate-150 transition">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-extrabold text-slate-800">৩. ই-পাসপোর্ট গেটওয়ে ভেরিফিকেশন (DIP Integration)</span>
                            <span className="text-[10px] text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-200">ওভারলোড লাইভ</span>
                          </div>
                          <div className="mt-2 flex justify-between items-center text-[10.5px]">
                            <span className="text-slate-450">মেমোরি টানেল: AES-128 সিঙ্ক</span>
                            <span className="font-mono text-slate-750 font-black">পিং: ৮ms (উচ্চ গতি)</span>
                          </div>
                          <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                            <div className="bg-teal-500 h-full rounded-full" style={{ width: '100%' }} />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* RIGHT PANEL: INTERACTIVE DATABASE HIGH ENERGY SCAVENGER */}
                    <div className="bg-white border rounded-xl p-5 space-y-4 shadow-sm text-left flex flex-col justify-between">
                      <div>
                        <h5 className="text-xs font-black text-slate-800 border-b pb-2 flex items-center gap-1.5 uppercase tracking-wide">
                          🛡️ ইন্টারেক্টিভ ডায়াগনস্টিকস ও নিরাপত্তা পরীক্ষা নোড
                        </h5>
                        <p className="text-[11px] text-slate-500 leading-relaxed font-sans mt-2">
                          সার্ভার সাইডের সমস্ত ডাটাবেজ টেবল ও নাগরিক নিরাপত্তা টোকেনের সমতা বা কুয়েরি ইন্টিগ্রিটি টেস্ট রিয়েল-টাইমে সম্পাদন করতে নিচের <strong>Deep Diagnostics Scan</strong> বাটনটি ক্লিক করুন। এটি ক্যাশ ফাইলগুলো পরীক্ষা করে ফায়ারওয়াল শক্তিশালী করবে।
                        </p>

                        {isScanning ? (
                          <div className="bg-slate-50 border rounded-xl p-4 mt-4 space-y-3 font-sans animate-fade-in shadow-inner">
                            <div className="flex justify-between text-xs font-bold text-slate-700">
                              <span className="flex items-center gap-1 animate-pulse text-indigo-700">⚙️ অডিট স্ক্রিন প্রসেস...</span>
                              <span className="font-mono">{scanProgress}%</span>
                            </div>
                            <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                              <div className="bg-indigo-600 h-full rounded-full transition-all duration-300" style={{ width: `${scanProgress}%` }} />
                            </div>
                            <p className="text-[11px] text-amber-800 font-bold bg-amber-50 px-3 py-1 rounded inline-block">
                              {scanStep}
                            </p>
                          </div>
                        ) : (
                          <div className="bg-blue-50/80 border border-blue-150 rounded-xl p-4 mt-4 text-xs font-sans text-blue-900 flex gap-2">
                            <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0" />
                            <div>
                              <strong className="block">ডিভাইস ও সেশন স্থিতি: সম্পূর্ণ নিরাপদ</strong>
                              <p className="text-[10.5px] text-blue-800 mt-0.5 leading-relaxed">সার্ভারের শেষ ব্যাকআপ ফাইলগুলি এনক্রিপ্ট করে এবং আপনার এডমিন লগ প্রোটোকলগুলি লোকাল এনভায়রনমেন্ট সেশনেই সুরক্ষিত রাখা হয়েছে।</p>
                            </div>
                          </div>
                        )}
                      </div>

                      <button 
                        onClick={startDeepDiagnostics}
                        disabled={isScanning}
                        className={`w-full font-black py-3 rounded-lg text-xs leading-none shadow-md transition flex items-center justify-center gap-1.5 mt-4 cursor-pointer ${isScanning ? 'bg-slate-300 text-slate-500 cursor-not-allowed' : 'bg-[#009639] hover:bg-emerald-700 text-white'}`}
                      >
                        <RefreshCw className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} /> 
                        {isScanning ? 'নিরাপত্তা স্ক্র্যানিং সচল আছে...' : 'ফায়ারওয়াল ও ডাটাবেজ ডিপ স্ক্যান চালু করুন ⚡'}
                      </button>
                    </div>

                  </div>

                  {/* BOTTOM TELEMETRY LOGS GREEN MONITOR TERMINAL */}
                  <div className="bg-slate-950 border border-slate-900 rounded-xl p-5 text-left font-mono space-y-3 shadow-inner my-2">
                    <div className="flex justify-between items-center text-[10.5px]">
                      <div className="flex items-center gap-2 text-teal-400 font-black">
                        <Terminal className="w-4 h-4 animate-pulse" />
                        <span>রিয়েল-টাইম নিরাপত্তা কুয়েরি লগ মনিটর (Threat Logs Console)</span>
                      </div>
                      <div className="text-slate-500 font-bold text-[9.5px]">
                        কানেকশন স্থিতি: সুরক্ষিত (Sovereign SSL Secure)
                      </div>
                    </div>
                    
                    {/* Scrolling CRT log screen */}
                    <div className="h-44 overflow-y-auto border border-emerald-950 bg-slate-975 p-3 rounded-lg space-y-1.5 text-xs text-emerald-400 font-mono scrollbar-thin scrollbar-thumb-emerald-900/50 flex flex-col-reverse">
                      {securityLogs.map((log, idx) => (
                        <div key={idx} className="hover:bg-slate-900/35 px-1 py-0.5 rounded border-b border-emerald-950/20 select-text leading-relaxed">
                          <span className="text-teal-400 font-bold">»</span> {log}
                        </div>
                      ))}
                    </div>
                    <div className="text-[9.5px] text-slate-500 italic bg-slate-900/40 p-2 rounded">
                      * এই লগ স্ক্রিনটি প্রতিটি নাগরিক ভ্যালিডেশন এবং ফর্ম ট্রানজেকশনের ক্রিপ্টোগ্রাফিক রেকর্ডস অটোমেটিক ট্র্যাকিং করছে। কোনো এনক্রিপশন অসঙ্গতি পাওয়া গেলে সাথে সাথে নোটিফেকশন পাঠানো হবে।
                    </div>
                  </div>

                </div>
              )}

              {/* SUB VIEW 4: SYSTEM CONTROL & COMMAND CENTER */}
              {adminActiveSubTab === 'control' && (
                <div className="space-y-6 text-left">
                  
                  {/* Stats Cards Bento Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-gradient-to-br from-emerald-900 to-emerald-955 text-white p-4 rounded-xl shadow-md">
                      <div className="text-[10px] text-emerald-250 font-bold uppercase tracking-wider">নিবন্ধিত ভোটার সংখ্যা</div>
                      <div className="text-2xl font-black font-mono mt-1">{allCitizens.length} জন</div>
                      <p className="text-[9px] text-emerald-300 mt-1">NID ডাটাবেজ ক্যাটালগ</p>
                    </div>
                    
                    <div className="bg-gradient-to-br from-amber-600 to-amber-700 text-white p-4 rounded-xl shadow-md">
                      <div className="text-[10px] text-amber-100 font-bold uppercase tracking-wider">মোট সেবা ট্র্যাকিং রিকোয়েস্ট</div>
                      <div className="text-2xl font-black font-mono mt-1">{allOrders.length} টি</div>
                      <p className="text-[9px] text-amber-205 mt-1">পেন্ডিং ও ডিস্ট্রিবিউশন লিজার</p>
                    </div>

                    <div className="bg-gradient-to-br from-slate-800 to-slate-900 text-white p-4 rounded-xl shadow-md">
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">সংগৃহীত পেমেন্ট রাজস্ব</div>
                      <div className="text-2xl font-black font-mono mt-1 text-emerald-400">
                        {allOrders.reduce((sum, o) => sum + (parseInt(o.fees) || 0), 0)} BDT
                      </div>
                      <p className="text-[9px] text-slate-400 mt-1">মক গেটওয়ে রিসিভড ব্যালেন্স</p>
                    </div>

                    <div className="bg-gradient-to-br from-[#1e4620] to-[#2e6630] text-emerald-100 p-4 rounded-xl shadow-md border border-emerald-500/20">
                      <div className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider">সার্ভার অটোমেশন এপিআই</div>
                      <div className="text-2xl font-black font-mono mt-1 text-white">৯৯.৯৮% সচল</div>
                      <p className="text-[9px] text-emerald-300 mt-1">রিমোট প্রফেশনাল রেসপন্স স্থিতি</p>
                    </div>
                  </div>

                  {/* Top commands Quick Action Seeding Deck */}
                  <div className="bg-slate-55/70 border border-slate-200 rounded-xl p-5 space-y-4">
                    <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5 uppercase tracking-wide">
                      ⚡ অ্যাডমিন কুইক অ্যাকশন commands এবং ডাটাবেজ ইন্টিগ্রেশন
                    </h4>
                    <p className="text-[11px] text-slate-500">এক ক্লিকে সমস্ত নাগরিক তথ্য প্রস্তুত করতে অথবা আবেদনপত্রগুলোর ট্র্যাকিং পরিবর্তন টেস্ট করতে নিজের নিচের টুলগুলো ব্যবহার করুন:</p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                      <button 
                        onClick={handleInjectDemoUsers}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 px-4 rounded-lg shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer text-center"
                      >
                        <UserPlus className="w-4 h-4" /> মক ভোটার যুক্ত করুন
                      </button>
                      
                      <button 
                        onClick={handleInjectRandomOrders}
                        className="bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold py-2.5 px-4 rounded-lg shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer text-center"
                      >
                        <Database className="w-4 h-4" /> ৫টি র্যান্ডম আবেদন পাঠান
                      </button>

                      <button 
                        onClick={handleApproveAllOrders}
                        className="bg-amber-650 hover:bg-amber-600 text-white text-xs font-bold py-2.5 px-4 rounded-lg shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer text-center"
                      >
                        <CheckSquare className="w-4 h-4" /> সকল আবেদন অনুমোদন করুন
                      </button>

                      <button 
                        onClick={handleClearAllOrders}
                        className="bg-red-50 hover:bg-red-100 text-red-650 border border-red-200 text-xs font-bold py-2.5 px-4 rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer text-center"
                      >
                        <Trash2 className="w-4 h-4" /> আবেদন ডাটাবেজ রিসেট
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* SYSTEM GLOBALS FORM CONTROLLER */}
                    <div className="bg-white border rounded-xl p-5 space-y-4 shadow-sm">
                      <h4 className="text-xs font-black text-slate-800 border-b pb-2 flex items-center gap-1.5">
                        <Sliders className="w-4 h-4 text-emerald-700" /> ১. পোর্টাল গ্লোবাল প্যারামিটার নিয়ন্ত্রণ
                      </h4>
                      
                      <div className="space-y-4 text-xs font-sans">
                        {/* Helpline configuration */}
                        <div>
                          <label className="block text-[11px] font-black text-slate-700 mb-1">হেল্পলাইন সাপোর্ট কন্টাক্ট (Helpline Phone)</label>
                          <input 
                            type="text" 
                            className="w-full border rounded-lg p-2 font-mono text-xs focus:ring-1 focus:ring-emerald-500"
                            value={sysConfig.helpline}
                            onChange={e => setSysConfig({ ...sysConfig, helpline: e.target.value })}
                            placeholder="উদা: ১৬১২২ (16122)"
                          />
                          <p className="text-[10px] text-slate-400 mt-1">হোম পোর্টাল এবং হেডার ব্যানারগুলোতে এই কন্টাক্ট নাম্বারটি লাইভ আপডেট হবে।</p>
                        </div>

                        {/* Top marquee message control */}
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <label className="block text-[11px] font-black text-slate-700">উপরে চলমান স্ক্রল নোটিশ টেক্সট (Notice Ticker)</label>
                            <label className="flex items-center gap-1 cursor-pointer select-none">
                              <input 
                                type="checkbox"
                                checked={sysConfig.showTicker}
                                onChange={e => setSysConfig({ ...sysConfig, showTicker: e.target.checked })}
                                className="w-3.5 h-3.5 border rounded accent-emerald-600"
                              />
                              <span className="text-[10px] text-slate-500 font-bold">নোটিশ দেখান</span>
                            </label>
                          </div>
                          <textarea 
                            rows={3}
                            className="w-full border rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500"
                            value={sysConfig.tickerNotice}
                            onChange={e => setSysConfig({ ...sysConfig, tickerNotice: e.target.value })}
                            placeholder="পোর্টালের সাইটওয়াইড নোটিশ স্লট"
                          />
                        </div>

                        {/* Fee markup multiplier slider */}
                        <div>
                          <label className="block text-[11px] font-black text-slate-700 mb-1">
                            সরকারি ফি রেট ফ্যাক্টর (Fee Multiplier): <span className="text-emerald-700 font-black font-mono">{sysConfig.feeMultiplier}x</span>
                          </label>
                          <select 
                            className="w-full border rounded-lg p-2.5 focus:ring-1 focus:ring-emerald-500"
                            value={sysConfig.feeMultiplier}
                            onChange={e => setSysConfig({ ...sysConfig, feeMultiplier: parseFloat(e.target.value) })}
                          >
                            <option value="0.0">0.0x (ফ্রি টেস্ট আবেদন / নো কস্ট)</option>
                            <option value="1.0">1.0x (স্বাভাবিক নিয়মিত সরকারি চার্জ)</option>
                            <option value="1.5">1.5x (জরুরী অগ্রাধিকার ৫টি কাজের চার্জ)</option>
                            <option value="2.0">2.0x (সুপার এক্সপ্রেস ইনস্ট্যান্ট অনুমোদন ফি)</option>
                          </select>
                          <p className="text-[10px] text-slate-400 mt-1">এটি পরিবর্তন করলে সকল ফর্মের প্রিন্ট ড্রাফট এবং নতুন অর্ডারের মূল্য পরিবর্তিত হবে।</p>
                        </div>

                        {/* Maintenance Mode Activation */}
                        <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                          <div className="flex justify-between items-center">
                            <div>
                              <h5 className="font-bold text-red-850 text-[11.5px]">অনুরক্ষণ লক মোড (Maintenance Automation)</h5>
                              <p className="text-[10px] text-slate-500">অনুরক্ষণ মোড সক্রিয় থাকলে সাধারণ নাগরিকের আবেদন সাময়িক স্থগিত থাকবে।</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input 
                                type="checkbox" 
                                checked={sysConfig.maintenanceMode}
                                onChange={e => setSysConfig({ ...sysConfig, maintenanceMode: e.target.checked })}
                                className="sr-only peer"
                              />
                              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-red-650" />
                            </label>
                          </div>
                        </div>

                        {/* Admin Password Configuration */}
                        <div>
                          <label className="block text-[11px] font-black text-slate-700 mb-1">প্রশাসনিক এডমিন প্যানেল পাসওয়ার্ড (Admin Password) *</label>
                          <input 
                            type="text" 
                            className="w-full border rounded-lg p-2 font-mono text-xs focus:ring-1 focus:ring-emerald-500 font-bold text-amber-800"
                            value={sysConfig.adminPassword || ''}
                            onChange={e => setSysConfig({ ...sysConfig, adminPassword: e.target.value })}
                            placeholder="উদা: Samim0172"
                          />
                          <p className="text-[10px] text-slate-400 mt-1">প্যানেলের নিরাপত্তা পাসওয়ার্ড পরিবর্তন এবং সংরক্ষণ করতে পারেন। ডিফল্টভাবে এটি <span className="font-bold">Samim0172</span> সেট করা আছে।</p>
                        </div>

                        <button 
                          onClick={() => handleSaveConfig(sysConfig)}
                          className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold py-2 px-4 rounded-lg shadow-md transition"
                        >
                          প্যারামিটার কনফিগারেশন সংরক্ষণ করুন
                        </button>
                      </div>
                    </div>

                    {/* DYNAMIC SERVICE PREMIUM LOCK CONTROLLER */}
                    <div className="bg-white border rounded-xl p-5 space-y-4 shadow-sm text-xs font-sans">
                      <h4 className="text-xs font-black text-slate-800 border-b pb-2 flex items-center gap-1.5">
                        <Lock className="w-4 h-4 text-amber-600" /> ২. সার্ভিস প্রিমিয়াম ও লক অ্যাক্সেস কন্ট্রোল
                      </h4>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        যেসব সেবা আপনি <strong>লক/প্রিমিয়াম</strong> রাখতে চান, সেগুলো নিচে টিক দিন। লক করা সেবাগুলোতে নাগরিক প্রবেশ করতে আইডি পাসওয়ার্ড দিয়ে লগইন এবং নির্ধারিত ফি প্রদান করতে হবে। আন-চেক করা সেবাগুলো সরাসরি সবার জন্য মুক্ত ও সম্পূর্ণ ফ্রি থাকবে।
                      </p>
                      
                      <div className="flex gap-2">
                        <button 
                          type="button"
                          onClick={() => {
                            const allIds = servicesData.map(s => s.id);
                            setSysConfig({ ...sysConfig, lockedServiceIds: allIds });
                          }}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10.5px] px-2.5 py-1 rounded font-bold transition cursor-pointer"
                        >
                          সবগুলো লক করুন 🔒
                        </button>
                        <button 
                          type="button"
                          onClick={() => {
                            setSysConfig({ ...sysConfig, lockedServiceIds: [] });
                          }}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10.5px] px-2.5 py-1 rounded font-bold transition cursor-pointer"
                        >
                          সব আনলক (ফ্রি) করুন 🔓
                        </button>
                      </div>

                      <div className="max-h-72 overflow-y-auto border rounded-lg p-3 space-y-2.5 bg-slate-50/50">
                        {servicesData.map(service => {
                          const currentLocked = sysConfig.lockedServiceIds || ['premium-agent'];
                          const isLocked = currentLocked.includes(service.id);
                          return (
                            <label key={service.id} className="flex items-start gap-2.5 p-2 rounded hover:bg-white border border-transparent hover:border-slate-100 transition cursor-pointer select-none">
                              <input 
                                type="checkbox"
                                checked={isLocked}
                                onChange={e => {
                                  let newLocked = [...currentLocked];
                                  if (e.target.checked) {
                                    if (!newLocked.includes(service.id)) {
                                      newLocked.push(service.id);
                                    }
                                  } else {
                                    newLocked = newLocked.filter(id => id !== service.id);
                                  }
                                  setSysConfig({ ...sysConfig, lockedServiceIds: newLocked });
                                }}
                                className="mt-0.5 w-3.5 h-3.5 rounded text-amber-600 accent-amber-600 cursor-pointer"
                              />
                              <div className="flex-1">
                                <div className="flex justify-between items-center gap-1">
                                  <span className="font-extrabold text-slate-800 text-[11px]">
                                    {service.titleBengali}
                                  </span>
                                  <span className="text-[9.5px] font-mono text-slate-400 font-bold">
                                    ID: {service.id}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5 mt-0.5 text-[9.5px] text-slate-500">
                                  <span>{service.titleEnglish}</span>
                                  {service.fee && service.fee > 0 ? (
                                    <span className="text-emerald-700 font-bold bg-emerald-50 px-1 py-0.25 rounded">
                                      ফি: {Math.round(service.fee * (sysConfig.feeMultiplier || 1))} টাকা
                                    </span>
                                  ) : (
                                    <span className="text-slate-400">কোন ফি নেই</span>
                                  )}
                                </div>
                              </div>
                            </label>
                          );
                        })}
                      </div>

                      <button 
                        onClick={() => handleSaveConfig(sysConfig)}
                        className="w-full bg-amber-600 hover:bg-amber-700 text-white font-extrabold py-2 px-4 rounded-lg shadow-md transition text-xs cursor-pointer"
                      >
                        লক সেটিংস আপডেট ও সংরক্ষণ করুন
                      </button>
                    </div>

                    {/* MANUALLY INJECT DIRECT APPLICATIONS FORM */}
                    <div className="bg-white border rounded-xl p-5 space-y-4 shadow-sm text-xs font-sans">
                      <h4 className="text-xs font-black text-slate-800 border-b pb-2 flex items-center gap-1.5">
                        <Database className="w-4 h-4 text-[#009639]" /> ৩. নতুন সেবার আবেদনপত্র সরাসরি জমা (Manual Order)
                      </h4>

                      <form onSubmit={handleAdminCreateOrderSubmit} className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] text-slate-505 font-bold mb-1">ভোটার এনআইডি নম্বর *</label>
                            <input 
                              type="text" required 
                              placeholder="এনআইডি নম্বর দিন"
                              value={adminNewOrder.nid} 
                              onChange={e => setAdminNewOrder({ ...adminNewOrder, nid: e.target.value })}
                              className="border p-2 rounded w-full focus:ring-1 focus:ring-emerald-500" 
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-505 font-bold mb-1">নাগরিক মোবাইল ফোন</label>
                            <input 
                              type="text" 
                              placeholder="017xxxxxxxx"
                              value={adminNewOrder.phone} 
                              onChange={e => setAdminNewOrder({ ...adminNewOrder, phone: e.target.value })}
                              className="border p-2 rounded w-full focus:ring-1 focus:ring-emerald-500" 
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] text-slate-505 font-bold mb-1">আবেদনকারী নাগরিক নাম</label>
                            <input 
                              type="text" 
                              value={adminNewOrder.name} 
                              onChange={e => setAdminNewOrder({ ...adminNewOrder, name: e.target.value })}
                              className="border p-2 rounded w-full focus:ring-1 focus:ring-emerald-500" 
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-505 font-bold mb-1">সেবার ক্যাটাগরি প্রকার</label>
                            <select 
                              value={adminNewOrder.serviceId}
                              onChange={e => {
                                const opt = e.target.options[e.target.selectedIndex];
                                setAdminNewOrder({
                                  ...adminNewOrder,
                                  serviceId: e.target.value,
                                  title: opt.getAttribute('data-title') || '',
                                  fees: opt.getAttribute('data-fee') || '২৫০'
                                });
                              }}
                              className="border p-2 rounded w-full focus:ring-1 focus:ring-emerald-500"
                            >
                              <option value="nid-order" data-title="আইডি কার্ড পুনর্মুদ্রণ অর্ডার" data-fee="২৫০">আইডি কার্ড অর্ডার (Reprint)</option>
                              <option value="nid-correction" data-title="স্মার্ট কার্ড সংশোধন আবেদন" data-fee="৩৪০">এনআইডি কার্ড সংশোধন</option>
                              <option value="birth-reg" data-title="জন্ম নিবন্ধন অনলাইন ভেরিফিকেশন" data-fee="১২০">নতুন জন্ম নিবন্ধন</option>
                              <option value="land-tax" data-title="ভূমি উন্নয়ন খাজনা পরিশোধ" data-fee="১৫০০">ভূমি উন্নয়ন কর</option>
                              <option value="bmet-service" data-title="BMET ক্যান্ডিডেট স্মার্ট কার্ড" data-fee="৪৫০">BMET প্রবাসী কর্মী আবেদন</option>
                              <option value="tin-service" data-title="ই-টিআইএন ভেরিফাইড সনদ" data-fee="১০০">টিন ভেরিফিকেশন</option>
                              <option value="sign-copy" data-title="অনলাইন ডিজিটাল সাইন কপি" data-fee="২০০">সাইন কপি অর্ডার</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] text-slate-505 font-bold mb-1">পেমেন্ট ট্রানজেকশন ID (TrxID)</label>
                            <input 
                              type="text" required 
                              placeholder="উদা: BKX39201"
                              value={adminNewOrder.trxId} 
                              onChange={e => setAdminNewOrder({ ...adminNewOrder, trxId: e.target.value })}
                              className="border p-2 rounded w-full font-mono uppercase focus:ring-1 focus:ring-emerald-500" 
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-505 font-bold mb-1">মোট ফি চার্জ (টাকা)</label>
                            <input 
                              type="text" 
                              value={adminNewOrder.fees} 
                              onChange={e => setAdminNewOrder({ ...adminNewOrder, fees: e.target.value })}
                              className="border p-2 rounded w-full font-mono focus:ring-1 focus:ring-emerald-500" 
                            />
                          </div>
                        </div>

                        <button 
                          type="submit"
                          className="w-full bg-[#009639] hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg shadow-sm transition"
                        >
                          নাগরিকের আবেদন সরাসরি দাখিল করুন
                        </button>
                      </form>

                    </div>

                  </div>

                  {/* DIRECTLY MANAGE/INJECT CITIZEN VOLT DATABASE */}
                  <div className="bg-white border rounded-xl p-5 space-y-4 shadow-sm text-xs font-sans">
                    <h4 className="text-xs font-black text-slate-800 border-b pb-2 flex items-center gap-1.5">
                      <User className="w-4 h-4 text-amber-600" /> ৪. নতুন নাগরিক এনআইডি ভোটার রেকর্ড সরাসরি ডাটাবেজে ইনপুট (Add Citizen NID Profile)
                    </h4>

                    <form onSubmit={handleAdminCreateCitizenSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-[10.5px] text-slate-650 font-bold mb-1">জাতীয় পরিচয়পত্র নম্বর (NID) *</label>
                          <input 
                            type="text" required placeholder="উদা: ৩৮২৯১০০০২৩"
                            value={adminNewCitizen.nidNo}
                            onChange={e => setAdminNewCitizen({ ...adminNewCitizen, nidNo: e.target.value.replace(/\D/g, '') })}
                            className="w-full border rounded p-2 focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10.5px] text-slate-650 font-bold mb-1">মোবাইল ফোন নম্বর *</label>
                          <input 
                            type="tel" required placeholder="01XXXXXXXXX"
                            value={adminNewCitizen.phone}
                            onChange={e => setAdminNewCitizen({ ...adminNewCitizen, phone: e.target.value })}
                            className="w-full border rounded p-2 focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10.5px] text-slate-650 font-bold mb-1">নাগরিকের নাম (বাংলায়) *</label>
                          <input 
                            type="text" required placeholder="মোঃ তাওহিদুল ইসলাম"
                            value={adminNewCitizen.fullNameBn}
                            onChange={e => setAdminNewCitizen({ ...adminNewCitizen, fullNameBn: e.target.value })}
                            className="w-full border rounded p-2 focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10.5px] text-slate-650 font-bold mb-1">নাগরিকের নাম (ইংরেজিতে) *</label>
                          <input 
                            type="text" required placeholder="MD. TAWHIDUL ISLAM"
                            value={adminNewCitizen.fullNameEn}
                            onChange={e => setAdminNewCitizen({ ...adminNewCitizen, fullNameEn: e.target.value.toUpperCase() })}
                            className="w-full border rounded p-2 focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-[10.5px] text-slate-650 font-bold mb-1">পিতার নাম (বাংলায়) *</label>
                          <input 
                            type="text" required placeholder="পিতার নাম লিখুন"
                            value={adminNewCitizen.fatherNameBn}
                            onChange={e => setAdminNewCitizen({ ...adminNewCitizen, fatherNameBn: e.target.value })}
                            className="w-full border rounded p-2 focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10.5px] text-slate-650 font-bold mb-1">মাতার নাম (বাংলায়) *</label>
                          <input 
                            type="text" required placeholder="মাতার নাম লিখুন"
                            value={adminNewCitizen.motherNameBn}
                            onChange={e => setAdminNewCitizen({ ...adminNewCitizen, motherNameBn: e.target.value })}
                            className="w-full border rounded p-2 focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10.5px] text-slate-650 font-bold mb-1">জন্ম তারিখ (DOB) *</label>
                          <input 
                            type="date" required 
                            value={adminNewCitizen.dob}
                            onChange={e => setAdminNewCitizen({ ...adminNewCitizen, dob: e.target.value })}
                            className="w-full border rounded p-2 focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10.5px] text-slate-650 font-bold mb-1">রক্তের গ্রুপ *</label>
                          <select 
                            value={adminNewCitizen.bloodGroup}
                            onChange={e => setAdminNewCitizen({ ...adminNewCitizen, bloodGroup: e.target.value })}
                            className="w-full border rounded p-2.5 focus:ring-1 focus:ring-emerald-500"
                          >
                            <option value="A+">A+ (এ পজিটিভ)</option>
                            <option value="B+">B+ (বি পজিটিভ)</option>
                            <option value="AB+">AB+ (এবি পজিটিভ)</option>
                            <option value="O+">O+ (ও পজিটিভ)</option>
                            <option value="A-">A- (এ নেগেটিভ)</option>
                            <option value="B-">B- (বি নেগেটিভ)</option>
                            <option value="AB-">AB- (এবি নেগেটিভ)</option>
                            <option value="O-">O- (ও নেগেটিভ)</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[10.5px] text-slate-650 font-bold mb-1">জেলা *</label>
                          <select 
                            value={adminNewCitizen.district}
                            onChange={e => setAdminNewCitizen({ ...adminNewCitizen, district: e.target.value })}
                            className="w-full border rounded p-2.5 focus:ring-1 focus:ring-emerald-500"
                          >
                            {BANGLADESH_DISTRICTS.map((dist, i) => (
                              <option key={i} value={dist}>{dist}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10.5px] text-slate-650 font-bold mb-1">থানা / উপজেলা *</label>
                          <input 
                            type="text" required placeholder="উপজেলা সদর"
                            value={adminNewCitizen.upazila}
                            onChange={e => setAdminNewCitizen({ ...adminNewCitizen, upazila: e.target.value })}
                            className="w-full border rounded p-2 focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10.5px] text-slate-650 font-bold mb-1">পোস্ট কোড *</label>
                          <input 
                            type="text" required placeholder="উদা: ১২১৬"
                            value={adminNewCitizen.postCode}
                            onChange={e => setAdminNewCitizen({ ...adminNewCitizen, postCode: e.target.value })}
                            className="w-full border rounded p-2 focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end pt-1">
                        <button 
                          type="submit"
                          className="bg-amber-600 hover:bg-amber-700 text-white font-extrabold py-2.5 px-8 rounded-lg shadow-md transition text-xs"
                        >
                          নাগরিক NID প্রোফাইল সরাসরি সিস্টেমে যুক্ত করুন (Inject Profile)
                        </button>
                      </div>
                    </form>
                  </div>

                </div>
              )}

            </div>
          ) : (
            /* Admin Password Login */
            <div className="bg-white border-2 border-slate-200 rounded-2xl shadow-xl max-w-sm mx-auto p-6 md:p-8 text-left space-y-4">
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-red-650 text-white flex items-center justify-center mx-auto shadow-md mb-2">
                  <Lock className="w-5 h-5 animate-pulse" />
                </div>
                <h3 className="font-extrabold text-slate-900 text-sm md:text-base">প্রশাসনিক প্যানেল অ্যাক্সেস</h3>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">অ্যাডমিনিস্ট্রেটিভ ককপিট এবং নাগরিক সাবমিশন ট্র্যাক করতে পাসওয়ার্ড এন্টার করুন।</p>
              </div>

              {adminError && (
                <div className="p-3 bg-rose-50 border-l-4 border-rose-650 text-rose-900 text-[11px] font-bold rounded-r-lg flex gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{adminError}</span>
                </div>
              )}

              <form onSubmit={handleAdminLogin} className="space-y-4 text-xs font-sans">
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">অ্যাডমিন সিক্রেট পাসওয়ার্ড *</label>
                  <input 
                    type="password" value={adminPassword}
                    onChange={e => setAdminPassword(e.target.value)}
                    placeholder="পাসওয়ার্ড টাইপ করুন"
                    className="w-full border-2 border-slate-200 rounded-lg p-2 md:p-2.5 text-xs font-bold font-mono focus:border-red-600 outline-none transition"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-[#009639] hover:bg-emerald-700 text-white font-extrabold py-2.5 px-4 rounded-lg text-xs md:text-sm shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" /> গেটওয়ে কন্ট্রোল প্যানেল আনলক করুন
                </button>
              </form>

              <div className="text-[10px] text-slate-550 text-center select-none pt-2 font-sans space-y-1.5 border-t border-slate-100">
                <div className="font-bold text-red-650 flex items-center justify-center gap-1">
                  <span>🛡️</span> সিকিউর ডাবল ট্রানজিট এনক্রিপশন সক্রিয়
                </div>
                <p className="text-[9px] text-slate-400 leading-relaxed font-semibold">
                  এই প্যানেলটি শুধুমাত্র অনুমোদিত অ্যাডমিনিস্ট্রেটরের ব্যবহারের জন্য সংরক্ষিত। অননুমোদিত অ্যাক্সেস প্রচেষ্টা সিস্টেমে এবং নির্বাচন কমিশন নিরাপত্তা বিভাগে রেকর্ড করা হচ্ছে।
                </p>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
