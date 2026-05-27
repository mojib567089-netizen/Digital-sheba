import React, { useState, useEffect } from 'react';
import { 
  Search, Shield, Phone, MessageSquare, ExternalLink, HelpCircle, 
  ArrowLeft, Star, ThumbsUp, Send, RefreshCw, X, Radio, ArrowRight, ShieldCheck, Settings, AlertTriangle, Globe, Lock
} from 'lucide-react';
import { servicesData, ServiceItem } from './data';
import { getGlobalConfig, GlobalConfig } from './lib/citizenStore';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

// Import our custom modular service components
import { NidSearch, NidOrder, NidCorrection, NidPassword, SignCopy } from './components/NidServices';
import { SimCheck, NumberLocation, CallSmsList } from './components/TelcoServices';
import { BirthReg, BMETServices, TinService, Biometrics, EPassportStatus, AgeCalculator, EduBoardResult } from './components/GovtServices';
import { BkashNagadInfo, LandDevelopment } from './components/FinanceLandServices';
import { PremiumAgentSection, AffiliateShopSection } from './components/BusinessFeatures';
import { AuthGate } from './components/AuthGate';
import { PaymentGateway } from './components/PaymentUI';
import PortalAuthAdmin from './components/PortalAuthAdmin';

export default function App() {
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [portalTab, setPortalTab] = useState<'login' | 'register' | 'admin'>('login');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingServiceId, setPendingServiceId] = useState<string | null>(null);
  
  const [paidServices, setPaidServices] = useState<string[]>([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentServiceId, setPaymentServiceId] = useState<string | null>(null);
  
  // Synchronise global dynamic parameters (helpline support, tickers, etc.)
  const [config, setConfig] = useState<GlobalConfig>(getGlobalConfig());

  const handleAuthenticated = () => {
    setIsAuthenticated(true);
    setShowAuthModal(false);
    if (pendingServiceId) {
      handleServiceClick(pendingServiceId);
      setPendingServiceId(null);
    }
  };

  const handleServiceClick = (id: string) => {
    const service = servicesData.find(s => s.id === id);
    if (!service) return;

    // Determine premium status dynamically based on admin configuration (lockedServiceIds)
    const lockedIds = config.lockedServiceIds || ['premium-agent'];
    const isPremium = lockedIds.includes(id);

    if (isPremium) {
      if (!isAuthenticated) {
        setPendingServiceId(id);
        setShowAuthModal(true);
        return;
      }
      
      if (service.fee && service.fee > 0 && !paidServices.includes(id)) {
        setPaymentServiceId(id);
        setShowPaymentModal(true);
        return;
      }
    }

    setSelectedServiceId(id);
  };

  useEffect(() => {
    const handleConfigChange = () => {
      setConfig(getGlobalConfig());
    };
    window.addEventListener('sheba_global_config_changed', handleConfigChange);
    return () => {
      window.removeEventListener('sheba_global_config_changed', handleConfigChange);
    };
  }, []);

  // Firebase Real-time Authentication Sync Hook
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setIsAuthenticated(true);
        // Seamlessly pull user profile from Firestore if registered
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            localStorage.setItem('sheba_citizen_profile', JSON.stringify(data));
            localStorage.setItem('sheba_logged_in_user', JSON.stringify(data));
            window.dispatchEvent(new Event('sheba_global_config_changed'));
          }
        } catch (err) {
          console.error("Firebase Profile Sync Error:", err);
        }
      } else {
        // If logged out from Firebase, clear local mock session
        const localUser = localStorage.getItem('sheba_logged_in_user');
        if (localUser && JSON.parse(localUser).nidNo !== '1111222233') { // Don't wipe guest demo
          localStorage.removeItem('sheba_logged_in_user');
          setIsAuthenticated(false);
        }
      }
    });
    return () => unsubscribe();
  }, []);
  
  // States for global floating general assistant helper
  const [showGlobalChat, setShowGlobalChat] = useState(false);
  const [globalMessages, setGlobalMessages] = useState<Array<{ role: 'user' | 'model'; text: string; timestamp: string }>>([
    {
      role: 'model',
      text: 'আসসালামু আলাইকুম। আমি "সহজ ডিজিটাল সেবা" হেল্পলাইন অ্যাসিস্ট্যান্ট। পাসপোর্ট, এনআইডি, জন্মনিবন্ধন, ড্রাইভিং লাইসেন্স এবং মোবাইল ব্যাংকিং সংক্রান্ত যেকোনো তথ্যের জন্য আমাকে জিজ্ঞেস করতে পারেন।',
      timestamp: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [globalInput, setGlobalInput] = useState('');
  const [globalLoading, setGlobalLoading] = useState(false);

  const filteredServices = servicesData.filter(s => 
    s.titleBengali.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.titleEnglish.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.descriptionBengali.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleGlobalSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalInput.trim() || globalLoading) return;

    const userText = globalInput;
    setGlobalInput('');
    const userMsg = {
      role: 'user' as const,
      text: userText,
      timestamp: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })
    };
    setGlobalMessages(prev => [...prev, userMsg]);
    setGlobalLoading(true);

    try {
      const res = await fetch('/api/sheba-gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userText,
          serviceContext: 'সাধারণ হেল্পলাইন ও পরামর্শ',
          history: globalMessages
        })
      });
      const data = await res.json();
      setGlobalMessages(prev => [...prev, {
        role: 'model',
        text: data.text || 'দুঃখিত, বর্তমানে এআই ডাটাবেজ অফলাইন মোডে আছে।',
        timestamp: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch {
      setGlobalMessages(prev => [...prev, {
        role: 'model',
        text: 'অনুগ্রহ করে পূর্বে ভ্যালিড জেমিনি এআই এপিআই কি সেটিংস এ গিয়ে যোগ করুন।',
        timestamp: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setGlobalLoading(false);
    }
  };

  // Find currently selected service details
  const activeService = servicesData.find(s => s.id === selectedServiceId);

  // Render the selected component
  const renderServiceContent = () => {
    switch (selectedServiceId) {
      case 'nid-search': return <NidSearch />;
      case 'nid-order': return <NidOrder />;
      case 'sim-check': return <SimCheck />;
      case 'nid-correction': return <NidCorrection />;
      case 'nid-password': return <NidPassword />;
      case 'num-location': return <NumberLocation />;
      case 'call-sms': return <CallSmsList />;
      case 'birth-reg': return <BirthReg />;
      case 'bmet-service': return <BMETServices />;
      case 'tin-service': return <TinService />;
      case 'sign-copy': return <SignCopy />;
      case 'bkash-nagad': return <BkashNagadInfo />;
      case 'land-tax': return <LandDevelopment />;
      case 'biometrics': return <Biometrics />;
      case 'epassport-status': return <EPassportStatus />;
      case 'age-calc': return <AgeCalculator />;
      case 'edu-board': return <EduBoardResult />;
      case 'premium-agent': return <PremiumAgentSection />;
      case 'affiliate-shop': return <AffiliateShopSection />;
      case 'portal-auth-admin': return <PortalAuthAdmin initialTab={portalTab} />;
      default: return null;
    }
  };

  // Saturated colorful nodes corresponding perfectly to the pop-graphic palette
  const circleStyles = [
    { bg: 'bg-[#d92a1c]', border: 'border-3 border-black shadow-[#d92a1c]/25' }, // 1
    { bg: 'bg-[#ec6e1f]', border: 'border-3 border-black shadow-[#ec6e1f]/25' }, // 2
    { bg: 'bg-[#139a5c]', border: 'border-3 border-black shadow-[#139a5c]/25' }, // 3
    { bg: 'bg-[#3fb6e8]', border: 'border-3 border-black shadow-[#3fb6e8]/30' }, // 4
    { bg: 'bg-[#7a2399]', border: 'border-3 border-black shadow-[#7a2399]/25' }, // 5
    { bg: 'bg-[#cb9b2d]', border: 'border-3 border-black shadow-[#cb9b2d]/30' }, // 6
    { bg: 'bg-[#1785f2]', border: 'border-3 border-black shadow-[#1785f2]/25' }, // 7
    { bg: 'bg-[#e61e72]', border: 'border-3 border-black shadow-[#e61e72]/20' }, // 8
    { bg: 'bg-[#7cb934]', border: 'border-3 border-black shadow-[#7cb934]/25' }, // 9
    { bg: 'bg-[#eb0072]', border: 'border-3 border-black shadow-[#eb0072]/25' }, // 10
    { bg: 'bg-[#640c83]', border: 'border-3 border-black shadow-[#640c83]/30' }, // 11
    { bg: 'bg-[#0d6e35]', border: 'border-3 border-black shadow-[#0d6e35]/25' }, // 12
    { bg: 'bg-[#d2161f]', border: 'border-3 border-black shadow-[#d2161f]/25' }, // 13
    { bg: 'bg-[#5d16bc]', border: 'border-3 border-black shadow-[#5d16bc]/25' }, // 14
    { bg: 'bg-[#009639]', border: 'border-3 border-black shadow-[#009639]/25' }, // 15
    { bg: 'bg-[#4f46e5]', border: 'border-3 border-black shadow-[#4f46e5]/25' }, // 16
    { bg: 'bg-[#0284c7]', border: 'border-3 border-black shadow-[#0284c7]/25' }, // 17
    { bg: 'bg-[#d97706]', border: 'border-3 border-black shadow-[#d97706]/25' }, // 18
    { bg: 'bg-[#2563eb]', border: 'border-3 border-black shadow-[#2563eb]/25' }  // 19
  ];

  // Helper custom icon renderers to match the visual pop style of the image circles
  const renderCircleGraphic = (index: number) => {
    switch (index) {
      case 0: // NID Search
        return (
          <div className="relative w-15 h-10 bg-[#e3f2fd] rounded-sm border border-slate-300 shadow-sm p-1 flex flex-col justify-between overflow-hidden scale-110">
            {/* Top Bar with Green/Red Identity Colors */}
            <div className="flex justify-between items-center bg-[#009639] text-[5.5px] text-white px-1 py-0.5 rounded-t-[1px] leading-none font-bold">
              <span className="text-red-500 text-[6px]">⚫</span>
              <span className="scale-90 origin-left">গণপ্রজাতন্ত্রী বাংলাদেশ</span>
            </div>
            
            <div className="flex gap-1 mt-1 flex-1">
              {/* Profile Avatar inside Card */}
              <div className="w-[14px] h-[18px] bg-slate-200 border border-slate-400 rounded-sm overflow-hidden flex flex-col items-center justify-end flex-shrink-0">
                <div className="w-2 h-2 rounded-full bg-slate-600 mb-[1px]" />
                <div className="w-3.5 h-1.5 bg-slate-600 rounded-b-sm" />
              </div>

              {/* Text Fields */}
              <div className="flex-1 space-y-0.5 pt-0.5">
                <div className="w-8 h-0.7 bg-[#009639]/30 rounded-full" />
                <div className="w-6 h-0.5 bg-slate-400 rounded-full" />
                <div className="w-7 h-0.5 bg-slate-400 rounded-full" />
              </div>
            </div>

            {/* Bottom Barcode */}
            <div className="flex justify-between items-center border-t border-slate-200 pt-[1px] mt-[1px]">
              <div className="flex gap-[0.5px]">
                <div className="w-[1px] h-1.5 bg-slate-900" />
                <div className="w-[0.5px] h-1.5 bg-slate-900" />
                <div className="w-[1.5px] h-1.5 bg-slate-900" />
                <div className="w-[0.5px] h-1.5 bg-slate-900" />
                <div className="w-[1px] h-1.5 bg-slate-900" />
              </div>
              <div className="text-[3px] font-bold text-red-600 scale-[0.8] origin-right font-mono">NID CARD</div>
            </div>
          </div>
        );
      case 1: // NID duplicate/order reprint
        return (
          <div className="relative w-15 h-11 scale-110 flex items-center justify-center">
            {/* Multi-Card layered order mockup */}
            <div className="absolute top-0.5 left-1 w-11 h-7.5 bg-orange-400/80 rounded-sm border border-orange-500 shadow-sm rotate-3" />
            <div className="relative w-11.5 h-7.5 bg-gradient-to-br from-amber-100 via-orange-100 to-amber-200 rounded-sm border border-orange-400 shadow p-1 flex flex-col justify-between -rotate-3">
              <div className="flex justify-between items-center">
                {/* Gold chip */}
                <div className="w-2.5 h-2 bg-yellow-500 rounded-[1px] border border-amber-600 flex flex-wrap p-[0.3px]">
                  <div className="w-[1px] h-[0.5px] bg-amber-700 m-[0.3px]" />
                  <div className="w-[1px] h-[0.5px] bg-amber-700 m-[0.3px]" />
                </div>
                <span className="text-[3.5px] font-bold text-orange-600">ORDER</span>
              </div>
              <div className="flex justify-between items-end">
                <span className="font-mono text-[3px] text-slate-700 tracking-tight">**** 4022</span>
                <div className="flex -space-x-1">
                  <div className="w-2 h-2 rounded-full bg-red-500 opacity-90" />
                  <div className="w-2 h-2 rounded-full bg-yellow-500 opacity-90" />
                </div>
              </div>
            </div>
          </div>
        );
      case 2: // SIM Registry Operator Check (IMI & NID to all numbers)
        return (
          <div className="relative w-11 h-12 bg-[#fffef4] rounded-sm rounded-tr-md border border-amber-500 shadow p-1 flex flex-col justify-between scale-110">
            {/* Folder Curl */}
            <div className="absolute top-0 right-0 w-3 h-3 bg-amber-200 border-l border-b border-amber-400 rounded-bl-sm" />
            
            <div className="mt-[1px]">
              <span className="text-[8.5px] font-black text-amber-900 leading-none tracking-tighter">.imy</span>
              <div className="w-4 h-[1px] bg-amber-500/50 mt-[1px]" />
            </div>

            {/* Simulated records data */}
            <div className="space-y-[2px] mt-1">
              <div className="flex justify-between items-center gap-[3px]">
                <div className="w-4.5 h-[1.5px] bg-emerald-600 rounded-full" />
                <div className="w-2.5 h-[1.5px] bg-slate-300 rounded-full" />
              </div>
              <div className="flex justify-between items-center gap-[3px]">
                <div className="w-5 h-[1.5px] bg-emerald-600 rounded-full" />
                <div className="w-2 h-[1.5px] bg-slate-300 rounded-full" />
              </div>
              <div className="flex justify-between items-center gap-[3px]">
                <div className="w-3.5 h-[1.5px] bg-emerald-600 rounded-full" />
                <div className="w-3 h-[1.5px] bg-[#009639]/30 rounded-full" />
              </div>
            </div>
          </div>
        );
      case 3: // NID Amendment (NID Correction Helper)
        return (
          <div className="relative w-15 h-11 scale-110">
            {/* White back sheet */}
            <div className="absolute top-0.5 left-1.5 w-11 h-7.5 bg-white rounded-sm border border-slate-300 shadow-sm flex flex-col p-1 justify-around" />
            
            {/* Front editable highlighted card */}
            <div className="absolute top-2 w-12 h-8 bg-[#eef9ff] rounded-sm border border-cyan-400 shadow p-1 flex flex-col justify-between overflow-hidden">
              <div className="bg-[#009639]/10 rounded-sm px-1 py-[0.5px] flex justify-between items-center">
                <span className="text-[4px] font-bold text-slate-800 scale-95 origin-left">AMEND</span>
                <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              
              <div className="flex gap-1 items-center mt-0.5">
                <div className="w-3 h-3.5 bg-teal-100 rounded-sm border border-teal-200" />
                <div className="flex-1 space-y-0.5">
                  <div className="w-6 h-0.5 bg-red-400 rounded-full" />
                  <div className="w-8 h-[1px] bg-emerald-500 rounded-sm" />
                  <div className="w-4 h-0.5 bg-slate-400 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        );
      case 4: // NID Password Set (என் আইডির ইউজার পাস সেট)
        return (
          <div className="relative w-12 h-[41px] bg-white rounded border border-purple-300 shadow flex flex-col justify-between p-1 scale-110">
            {/* Custom browser header with Login text */}
            <div className="bg-emerald-600 text-[5px] text-white p-0.5 font-bold text-center rounded-[1px] tracking-wide leading-none select-none uppercase">
              NID Login
            </div>
            
            {/* Portal layout with form */}
            <div className="flex gap-1 mt-0.5 items-center flex-1">
              <div className="w-3.5 h-3.5 bg-purple-100 rounded-full flex items-center justify-center text-purple-700 flex-shrink-0">
                <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>

              <div className="flex-1 space-y-0.7">
                <div className="h-1 bg-slate-100 border border-slate-200 rounded-[1px]" />
                <div className="h-1 bg-slate-100 border border-slate-200 rounded-[1px]" />
              </div>
            </div>

            {/* Home/Submit bar */}
            <div className="w-full h-[1.5px] bg-[#009639] rounded-[0.5px] mt-0.5" />
          </div>
        );
      case 5: // Number to map location (নাম্বার টু লোকেশন)
        return (
          <div className="relative w-12 h-12 scale-110 flex items-center justify-center">
            {/* Custom map disk */}
            <div className="w-10.5 h-10.5 rounded-full bg-[#f6ebcf] border-2 border-amber-600 flex items-center justify-center overflow-hidden relative shadow-inner">
              {/* Map grid lines */}
              <div className="absolute w-[1px] h-full bg-emerald-600/30 left-[30%]" />
              <div className="absolute w-[1px] h-full bg-emerald-600/30 left-[70%]" />
              <div className="absolute h-[1px] w-full bg-emerald-600/30 top-[30%]" />
              <div className="absolute h-[1px] w-full bg-emerald-600/30 top-[70%]" />
              
              {/* Crossed regional roads */}
              <div className="absolute w-1 h-full bg-amber-400 rotate-12 left-[48%]" />
              <div className="absolute h-1 w-full bg-amber-400 -rotate-12 top-[48%]" />

              {/* Target Location marks */}
              <div className="absolute top-2 left-2 w-1.5 h-1.5 bg-red-600 rounded-full border border-white" />
              <div className="absolute bottom-2 right-3 w-1.5 h-1.5 bg-blue-600 rounded-full border border-white" />
              <div className="absolute top-3 right-2 w-1.5 h-1.5 bg-orange-600 rounded-full border border-white" />
            </div>

            {/* Styled Magnifying Glass targeted at the center */}
            <div className="absolute top-2.5 left-2.5 w-6.5 h-6.5 rounded-full border-2 border-slate-800 bg-white/20 backdrop-blur-[0.5px] flex items-center justify-center shadow-md">
              <div className="absolute bottom-[-4px] right-[-4px] w-3 h-1 bg-slate-800 rotate-45 rounded-sm origin-left" />
              <div className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
            </div>
          </div>
        );
      case 6: // Call and SMS logs (কল/SMS লিস্ট)
        return (
          <div className="relative w-10.5 h-13 scale-110 bg-white rounded-md border-2 border-slate-300 shadow p-1 flex flex-col justify-between overflow-hidden">
            {/* Top notification header */}
            <div className="flex justify-between items-center px-0.5 text-[3.5px] text-sky-600">
              <span className="font-bold scale-95 origin-left">SMS Tracker</span>
              <div className="flex gap-[0.5px]">
                <div className="w-1 h-1 bg-sky-500 rounded-full" />
              </div>
            </div>

            {/* Interactive conversation bubbles */}
            <div className="flex-1 space-y-1 mt-1 font-sans">
              <div className="w-6.5 bg-emerald-100 border border-emerald-300 rounded-[3px] p-[1px] text-[3px] text-emerald-800 font-bold leading-none select-none">
                SIM log
              </div>
              <div className="w-6.5 bg-sky-100 border border-sky-300 rounded-[3px] p-[1px] text-[3px] text-sky-800 ml-auto font-bold leading-none select-none">
                SMS backup
              </div>
              <div className="w-8.5 bg-amber-50 border border-amber-200 rounded-[3px] p-[1px] flex items-center gap-[1px]">
                <span className="text-[3.5px]">📞</span>
                <span className="text-[2.5px] font-black text-amber-800 leading-none">Incoming/Outgoing</span>
              </div>
            </div>

            {/* Micro home notch */}
            <div className="w-2 h-[1px] bg-slate-400 rounded-full mx-auto" />
          </div>
        );
      case 7: // Birth Registration certificate (নতুন জন্ম নিবন্ধন)
        return (
          <div className="relative w-[48px] h-[66px] bg-[#fffdfa] border-[1.5px] border-pink-500 shadow-md p-1 flex flex-col justify-between scale-110 overflow-hidden select-none">
            {/* Official National boundary crest */}
            <div className="absolute top-0.5 left-0 right-0 flex justify-center">
              <div className="w-3.5 h-3.5 rounded-full bg-emerald-700 border border-amber-400 flex items-center justify-center p-[0.3px]">
                <div className="w-2.2 h-2.2 rounded-full bg-red-600" />
              </div>
            </div>

            {/* Document core layout */}
            <div className="mt-3.5 text-center flex-1">
              <div className="text-[3px] font-extrabold text-rose-800 leading-tight">জন্ম নিবন্ধন সনদ</div>
              <div className="text-[2px] text-slate-500 leading-none">Register of Birth</div>
              
              <div className="space-y-[2px] mt-1 pt-1 border-t border-dashed border-slate-200">
                <div className="flex justify-between px-0.5">
                  <div className="w-3 h-0.5 bg-slate-300" />
                  <div className="w-5 h-0.5 bg-slate-400" />
                </div>
                <div className="flex justify-between px-0.5">
                  <div className="w-4 h-0.5 bg-slate-300" />
                  <div className="w-4.5 h-0.5 bg-slate-400" />
                </div>
                <div className="flex justify-between px-0.5">
                  <div className="w-[8px] h-0.5 bg-slate-300" />
                  <div className="w-5.5 h-0.5 bg-slate-500" />
                </div>
              </div>
            </div>

            {/* Stamp and mini code */}
            <div className="flex justify-between items-center border-t border-slate-200 pt-[1px] mt-1">
              <div className="w-1.5 h-1.5 rounded-full bg-red-500 opacity-90" />
              <div className="w-3.5 h-1 flex gap-[0.3px]">
                <div className="w-[0.5px] h-full bg-black" />
                <div className="w-[1px] h-full bg-black" />
                <div className="w-[0.5px] h-full bg-black" />
              </div>
            </div>
          </div>
        );
      case 8: // BMET Card Check (BMET এর সেবা)
        return (
          <div className="relative w-10.5 h-13 scale-110 bg-white rounded-md border-2 border-[#7cb934] shadow p-1 flex flex-col justify-between overflow-hidden">
            {/* Top title */}
            <div className="bg-[#7cb934] text-white text-[3.8px] font-black text-center rounded-[1px] p-0.5 leading-none">
              BMET DATABASE
            </div>

            {/* Profile layout */}
            <div className="flex gap-1 items-center mt-1">
              <div className="w-3.5 h-4.5 bg-slate-200 border border-slate-300 rounded-[1.5px] flex flex-col items-center justify-end overflow-hidden flex-shrink-0">
                <div className="w-1.7 h-1.7 rounded-full bg-slate-500" />
                <div className="w-3 h-1.2 bg-slate-500 rounded-b-sm" />
              </div>
              <div className="flex-1 space-y-0.5">
                <div className="w-4 h-0.5 bg-[#7cb934] rounded" />
                <div className="w-3 h-0.5 bg-slate-400 rounded" />
                <div className="w-4 h-0.5 bg-slate-400 rounded" />
              </div>
            </div>

            {/* Clear Status indicators */}
            <div className="space-y-[1px] mt-1 pt-1 border-t border-slate-100 flex flex-col justify-center">
              <div className="flex items-center gap-0.5 text-[2.8px] font-bold text-slate-500 leading-none">
                <span className="text-[#7cb934]">✓</span>
                <span>PDT Card</span>
              </div>
              <div className="flex items-center gap-0.5 text-[2.8px] font-bold text-slate-500 leading-none">
                <span className="text-[#7cb934]">✓</span>
                <span>Clearance</span>
              </div>
            </div>

            {/* Notch */}
            <div className="w-2.5 h-[1px] bg-[#7cb934] rounded-full mx-auto" />
          </div>
        );
      case 9: // e-TIN Certificate (টিন সেবা)
        return (
          <div className="relative w-[48px] h-[64px] bg-white border-2 border-[#eb0072] shadow-md p-1 flex flex-col justify-between scale-110 overflow-hidden select-none">
            {/* Central Round Seal */}
            <div className="flex justify-center">
              <div className="w-3.5 h-3.5 rounded-full bg-emerald-700 p-[0.3px] border border-amber-300 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-red-600" />
              </div>
            </div>

            <div className="text-center mt-1">
              <p className="text-[3.2px] font-black text-slate-800 leading-none">E-TIN CERTIFICATE</p>
              <p className="text-[2px] font-mono text-slate-400 leading-none">NBR Bangladesh</p>
            </div>

            {/* Document grid items */}
            <div className="space-y-0.7 mt-1 pt-1 border-t border-slate-200">
              <div className="flex justify-between items-center gap-0.5">
                <div className="w-3.5 h-[1.3px] bg-slate-350" />
                <div className="flex-1 h-[1.3px] bg-slate-450" />
              </div>
              <div className="flex justify-between items-center gap-0.5">
                <div className="w-4 h-[1.3px] bg-slate-350" />
                <div className="flex-1 h-[1.3px] bg-slate-450" />
              </div>
              <div className="flex justify-between items-center gap-0.5">
                <div className="w-[11px] h-[1.3px] bg-[#eb0072]/40" />
                <div className="flex-1 h-[1.3px] bg-[#eb0072]/40" />
              </div>
            </div>

            {/* Bottom barcode verification */}
            <div className="flex justify-between items-end border-t border-slate-100 pt-[1px] mt-[1px]">
              <span className="text-[2.5px] text-[#eb0072] font-semibold italic">TIN PASSED</span>
              <div className="w-2 h-1.5 bg-slate-800 flex gap-[0.3px]">
                <div className="w-[0.5px] h-full bg-black" />
                <div className="w-[1px] h-full bg-black" />
                <div className="w-[0.5px] h-full bg-black" />
              </div>
            </div>
          </div>
        );
      case 10: // Certified Signature Copy (bKash/Nagad checkout logos) - সাইন কপি অর্ডার
        return (
          <div className="relative w-15 h-[41px] bg-white rounded border border-purple-300 shadow p-1 flex flex-col justify-between scale-110 select-none">
            {/* Title banner */}
            <div className="text-[4.2px] font-extrabold text-[#640c83] text-center border-b pb-[1.5px] mt-[1px] tracking-wide leading-none uppercase">
              Official Sign Copy
            </div>

            {/* Nagad / bKash vectors side-by-side inside card */}
            <div className="flex justify-around items-center flex-1 py-0.5">
              {/* Nagad Orange-Red logo */}
              <div className="flex flex-col items-center">
                <div className="relative w-4 h-3 flex items-center justify-center">
                  <span className="text-orange-500 font-extrabold text-[8px] leading-none">ন</span>
                  <div className="absolute top-[1px] right-0.5 w-1 h-1 bg-red-600 rounded-full" />
                </div>
                <span className="text-[3px] text-orange-600 font-black tracking-tighter">নগদ</span>
              </div>

              <div className="h-3 w-[0.5px] bg-slate-200" />

              {/* bKash Pink Bird logo */}
              <div className="flex flex-col items-center">
                <div className="relative w-4 h-3 flex items-center justify-center">
                  <span className="text-pink-600 font-black text-[7.5px] leading-none">b</span>
                  <div className="absolute bottom-[1px] right-0.5 w-1.2 h-1.2 bg-pink-500 rounded-tl-sm scale-90" />
                </div>
                <span className="text-[3px] text-pink-600 font-black tracking-tighter">বিকাশ</span>
              </div>
            </div>

            {/* Order authentication signature list indicator */}
            <div className="flex justify-between items-center bg-slate-50 px-0.5 py-[1px] border-t rounded-b-[1px]">
              <span className="text-[2.8px] text-slate-400 uppercase leading-none">Verified</span>
              <div className="w-3.5 h-[1.3px] border-b border-dashed border-red-500" />
            </div>
          </div>
        );
      case 11: // bKash Nagad calculation compare (নগদ/বিকাশ ইনফো)
        return (
          <div className="relative w-12 h-14 bg-[#f2fcf3] rounded-md border border-emerald-400 p-1 flex flex-col justify-between shadow scale-110">
            {/* Compare sheet header */}
            <div className="bg-[#0d6e35] text-white text-[4.2px] font-bold py-0.5 rounded-[1px] text-center leading-none tracking-tight select-none uppercase">
              MFS Cash Calc
            </div>

            {/* Charge breakdown rates */}
            <div className="space-y-[2px] my-1 flex-1 font-mono">
              <div className="flex justify-between items-center text-[3px] border-b border-dashed pb-[1px]">
                <span className="text-slate-500">App:</span>
                <span className="text-[#0d6e35] font-black">১১.৪৯৳</span>
              </div>
              <div className="flex justify-between items-center text-[3px] border-b border-dashed pb-[1px]">
                <span className="text-slate-500">USSD:</span>
                <span className="text-orange-600 font-black">১৪.৯০৳</span>
              </div>
              <div className="flex justify-between items-center text-[3px]">
                <span className="text-slate-500">Send:</span>
                <span className="text-sky-600 font-black">০.০০৳</span>
              </div>
            </div>

            {/* Side-by-side indicator dots */}
            <div className="flex justify-center items-center gap-[3px] bg-[#0d6e35]/15 py-0.5 px-0.7 rounded-[2px] leading-none">
              <div className="w-1.2 h-1.2 rounded-full bg-orange-500" />
              <span className="text-[3px] font-extrabold text-[#0d6e35] leading-none">CASH INFO</span>
              <div className="w-1.2 h-1.2 rounded-full bg-[#eb0072]" />
            </div>
          </div>
        );
      case 12: // Land development tax (ভূমি উন্নয়ন সার্ভিস)
        return (
          <div className="relative w-12 h-12 scale-110 flex items-center justify-center font-sans">
            <div className="relative">
              {/* Sunbeam pointer decoration */}
              <div className="absolute top-[-3px] right-[-2.5px] w-3.5 h-3.5 rounded-full bg-amber-400 opacity-60 animate-pulse" />
              
              {/* Yellow/orange roof land-tax administrative building mockup */}
              <div className="relative w-12 h-11 bg-white border border-rose-300 rounded-md shadow p-1 flex flex-col justify-end overflow-hidden">
                {/* Slanted Roof */}
                <div className="absolute top-0 left-0 right-0 h-3.5 bg-gradient-to-r from-yellow-500 to-amber-600 border-b border-amber-700" />
                
                <div className="flex justify-between items-center gap-1 mt-3">
                  {/* Administrative door title */}
                  <div className="w-3.5 h-4.5 bg-rose-600 rounded-t-[1.5px] border border-rose-800 flex items-center justify-center text-[4px] text-white font-bold leading-none select-none">
                    LAND
                  </div>

                  {/* Window holding details */}
                  <div className="flex-1 flex flex-col gap-0.5">
                    <div className="w-full h-2.5 bg-yellow-100 rounded-sm border border-yellow-300 flex items-center justify-center">
                      <span className="text-[3px] text-yellow-800 font-bold">৳ খাজনা</span>
                    </div>
                    <div className="w-full h-1 bg-slate-100 border rounded-sm" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 13: // Biometrics match (বায়োমেট্রিক অর্ডার)
        return (
          <div className="relative w-10.5 h-13 scale-110 bg-slate-900 rounded-md border-2 border-[#5d16bc] shadow-lg p-1 flex flex-col justify-between overflow-hidden">
            {/* Screen indicator layout */}
            <div className="flex justify-between items-center text-[3px] text-cyan-400 leading-none">
              <span className="font-mono">SYS ACTIVE</span>
              <span className="w-1.2 h-1.2 rounded-full bg-cyan-400 animate-ping inline-block" />
            </div>

            {/* Fingerprint Glyph pattern layout check */}
            <div className="my-[3px] flex items-center justify-center relative">
              <div className="absolute w-6.5 h-6.5 rounded-full border border-cyan-500/25 animate-pulse" />
              <div className="absolute w-4.5 h-4.5 rounded-full border border-cyan-500/40" />
              
              {/* Fingerprint SVG line pathways */}
              <svg className="w-5.2 h-5.2 text-cyan-400 drop-shadow-[0_0_2px_rgba(34,211,238,0.8)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 2a5 5 0 0 0-5 5v3" />
                <path d="M19 10a7 7 0 0 0-14 0" />
                <path d="M12 14V10" />
                <path d="M12 18v2" />
                <path d="M8 14a4 4 0 0 1 8 0" />
              </svg>
              {/* Linear green scanning beam sweep */}
              <div className="absolute left-0 right-0 h-[1px] bg-cyan-400/90 shadow-[0_0_2px_#22d3ee] animate-bounce" />
            </div>

            {/* Validated stamp */}
            <div className="bg-cyan-500/10 text-cyan-300 text-[3px] text-center rounded-[1px] py-[0.5px] leading-tight select-none font-mono uppercase tracking-tighter">
              BIOPASS LIVE
            </div>
          </div>
        );
      case 14: // e-Passport
        return (
          <div className="w-8 h-8 rounded-full bg-white flex flex-col items-center justify-center -rotate-3 overflow-hidden shadow-inner">
             <div className="w-5 h-4 bg-emerald-600 rounded-sm mt-1 relative flex justify-center items-center">
                 <div className="w-2 h-2 rounded-full border border-emerald-300"></div>
                 <div className="absolute top-[1px] text-[3px] text-white font-bold">PASSPORT</div>
             </div>
          </div>
        );
      case 15: // Age Calculator
        return (
          <div className="w-8 h-8 rounded-full bg-indigo-900 border-2 border-indigo-700 flex flex-col items-center justify-center p-1 shadow-inner relative overflow-hidden">
            <div className="w-full bg-red-500 h-2 flex gap-0.5 justify-center rounded-t-sm items-center">
              <div className="w-1 h-3 bg-white -mt-1 rounded-full"></div>
              <div className="w-1 h-3 bg-white -mt-1 rounded-full"></div>
              <div className="w-1 h-3 bg-white -mt-1 rounded-full"></div>
            </div>
            <div className="w-full bg-white h-4 rounded-b-sm grid grid-cols-3 gap-[1px] p-[1px]">
               <div className="bg-slate-200"></div><div className="bg-slate-200"></div><div className="bg-slate-200"></div>
               <div className="bg-slate-200"></div><div className="bg-slate-200"></div><div className="bg-slate-200"></div>
            </div>
          </div>
        );
      case 16: // Education Board
        return (
          <div className="w-9 h-9 rounded-full bg-sky-100 flex flex-col items-center justify-center p-1 border-2 border-sky-400 rotate-2">
            <div className="w-6 h-5 bg-yellow-400 relative rounded flex items-center justify-center border-l-[3px] border-yellow-600">
               <div className="w-3 h-0.5 bg-yellow-700 mb-2"></div>
               <div className="w-2 h-0.5 bg-yellow-700 absolute bottom-1.5 object-left left-1"></div>
               <div className="w-4 h-0.5 bg-yellow-700 absolute bottom-0.5 left-1"></div>
            </div>
            <div className="text-[3px] font-bold text-sky-800 mt-0.5 font-mono">RESULT</div>
          </div>
        );
      case 17: // Premium Agent Panel
        return <div className="text-xl">⭐</div>;
      case 18: // Shopping Shop
        return <div className="text-xl">🛍️</div>;
      default:
        return null;
    }
  };

  // Split services in rows to replicate connected horizontal node connections on desktop
  const desktopRows = [
    [0, 1, 2, 3],     // Row 1: NID, Reprint Order, SIM Operator, Correction
    [4, 5, 6, 7],     // Row 2: Portal Setup, Location, logs, Birth certificate
    [8, 9, 10, 11],   // Row 3: BMET, Tin, Signature Copy, Cash Charge
    [12, 13, 14, 15], // Row 4: Land Tax, Biometric Matches, ePassport, AgeCalc
    [16, 17, 18]      // Row 5: Board Results Check, Premium Agent, Shop
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#ebf7ec] via-white to-[#daedd9] flex flex-col font-sans selection:bg-emerald-250 select-none pb-12 relative overflow-hidden">
      
      {/* Absolute Decorative Green Arches/Gradient Orbs mimicking the original bg template */}
      <div className="absolute top-0 right-0 w-[450px] h-[450px] bg-green-200/25 rounded-full filter blur-3xl pointer-events-none -z-15" />
      <div className="absolute bottom-[-100px] left-[-100px] w-[550px] h-[550px] bg-emerald-200/25 rounded-full filter blur-3xl pointer-events-none -z-15" />
      <div className="absolute top-[40%] left-[30%] w-[350px] h-[350px] bg-green-100/20 rounded-full filter blur-3xl pointer-events-none -z-15" />

      {/* Dynamic top ticker notification from Admin */}
      {config.showTicker && config.tickerNotice && (
        <div className="bg-amber-500 text-amber-950 font-sans font-bold py-2 px-4 text-[11px] border-b border-amber-600 relative overflow-hidden whitespace-nowrap z-20 flex items-center gap-2">
          <span className="bg-amber-900 text-white text-[9px] font-black px-2 py-0.5 rounded uppercase flex-shrink-0 animate-pulse">জরুরী নোটিশ</span>
          <marquee className="w-full font-bold select-none cursor-default" scrollamount="4">
            {config.tickerNotice}
          </marquee>
        </div>
      )}

      {/* Dynamic top status notification bar */}
      <div className="bg-slate-900/95 backdrop-blur text-slate-300 py-2 px-4 text-[10px] md:text-xs flex justify-between items-center border-b border-slate-800 relative z-20">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
          ইস্যু ট্র্যাক: বিআরটিএ ও এনআইডি গেটওয়ে লাইভ এবং সচল আছে
        </span>
        <span className="font-mono text-slate-400">Time: {new Date().toLocaleTimeString('bn-BD')}</span>
      </div>

      {/* Main Header with Search helper */}
      <header className="bg-white/90 backdrop-blur-md shadow border-b border-slate-100 py-4 px-4 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3 self-start">
            <div className="w-12 h-12 rounded-full bg-[#009639] flex items-center justify-center text-white font-extrabold text-[16px] border-2 border-white shadow shadow-emerald-500/20 select-none">
              SD
            </div>
            <div>
              <h1 className="text-base md:text-lg font-black text-slate-900 tracking-tight flex items-center gap-1.5">
                সহজ ডিজিটাল সেবা
                <span className="text-[9px] bg-[#009639] text-white font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Digital Sheba</span>
              </h1>
              <p className="text-[10px] md:text-xs text-slate-500 font-medium">এক ক্লিকেই সব নাগরিক ডিজিটাল সুবিধা - "এখন সব সার্ভিস একসাথে"</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="সার্ভিস খুঁজুন (উদা: এনআইডি, বিকাশ)..."
                className="w-full bg-slate-50 border border-slate-200 rounded-full py-2 pl-10 pr-4 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none focus:bg-white transition-all"
              />
            </div>
            
            <button 
              onClick={() => setShowGlobalChat(!showGlobalChat)}
              className="bg-[#009639] hover:bg-emerald-700 text-white text-xs font-bold py-2 px-4 rounded-full flex items-center gap-1.5 transition-all shadow-md shadow-emerald-700/10"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              হেল্পলাইন
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl w-full mx-auto p-4 flex-1 relative z-10">
        
        {/* Maintenance Mode Interceptor */}
        {config.maintenanceMode && selectedServiceId !== 'portal-auth-admin' ? (
          <div className="max-w-xl mx-auto bg-white border border-red-200 rounded-3xl p-8 shadow-2xl text-center space-y-6 mt-12 font-sans">
            <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto border border-rose-200">
              <AlertTriangle className="w-8 h-8 animate-bounce text-rose-600" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg md:text-xl font-black text-rose-950">ডিজিটাল ভূমিসেবা পোর্টাল সাময়িক বন্ধ রয়েছে</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                পরম কাস্টম অ্যাডমিন প্যানেল গ্লোবাল কনফিগারেশনের নির্দেশানুসারে এই মুহূর্তে সিস্টেম উন্নয়ন ও ডাটাবেজ আপডেট কাজ চলছে। সাময়িক ত্রুটির জন্য আমরা দুঃখিত।
              </p>
            </div>
            
            <div className="bg-slate-50 border p-4 rounded-xl text-left max-w-sm mx-auto space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">রক্ষণাবেক্ষণ স্ট্যাটাস:</span>
                <span className="text-rose-700 font-bold">সক্রিয় (Active Maintenance)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">সাহায্যকারী ফোন হটলাইন:</span>
                <span className="text-emerald-700 font-bold">{config.helpline}</span>
              </div>
            </div>

            <div className="pt-4 border-t flex flex-col sm:flex-row justify-center gap-3">
              <button 
                onClick={() => { setSelectedServiceId('portal-auth-admin'); setPortalTab('admin'); }}
                className="bg-amber-600 hover:bg-amber-700 text-white font-black text-xs py-2.5 px-5 rounded-lg shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" /> প্রশাসনিক অ্যাক্সেস বাইপাস (Admin Login)
              </button>
              <button 
                onClick={() => window.location.reload()}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-2.5 px-5 rounded-lg transition"
              >
                রিফ্রেশ করুন
              </button>
            </div>
          </div>
        ) : selectedServiceId ? (
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 p-5 md:p-8 shadow-xl mt-4">
            <button 
              onClick={() => setSelectedServiceId(null)}
              className="text-xs bg-slate-100 text-slate-700 hover:bg-slate-200 py-2 px-4 rounded-lg flex items-center gap-1.5 font-bold mb-6 select-none border transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              প্রধান তালিকায় ফিরে যান
            </button>

            {activeService?.officialUrl && (
              <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="font-extrabold text-emerald-900 flex items-center gap-2">
                    <Globe className="w-5 h-5 text-emerald-600" />
                    সরাসরি সরকারি ওয়েবসাইটে কাজ করতে চান?
                  </h3>
                  <p className="text-xs text-emerald-700 mt-1">
                    নিরাপদে এবং সরকারিভাবে মূল কাজগুলো সম্পন্ন করতে {activeService.officialPortalName || 'অফিসিয়াল পোর্টালে'} প্রবেশ করুন।
                  </p>
                </div>
                <a 
                  href={activeService.officialUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="bg-[#009639] hover:bg-emerald-700 text-white font-bold py-2.5 px-5 rounded-lg text-sm whitespace-nowrap transition-all shadow shadow-emerald-500/30 flex items-center gap-2 flex-shrink-0"
                >
                  মূল ওয়েবসাইটে যান <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            )}

            {/* Inner child dynamic service dashboard screen */}
            {renderServiceContent()}
          </div>
        ) : searchQuery ? (
          /* SEARCH COMPLETED SECTION - standard neat layout */
          <div className="space-y-6 mt-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">অনুসন্ধান ফলাফল ({filteredServices.length}টি লাইভ ম্যাচ)</span>
              <button onClick={() => setSearchQuery('')} className="text-xs text-[#d92a1c] font-semibold underline">রিসেট করুন</button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredServices.map((service) => {
                const styleIdx = service.iconIndex - 1;
                const style = circleStyles[styleIdx] || circleStyles[0];
                const isLocked = (config.lockedServiceIds || ['premium-agent']).includes(service.id);
                return (
                  <div 
                    key={service.id}
                    onClick={() => handleServiceClick(service.id)}
                    className="p-5 bg-white border border-slate-200 rounded-2xl hover:border-[#009639] hover:shadow-xl transition-all duration-300 cursor-pointer text-left flex flex-col justify-between group h-44 hover:-translate-y-1"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <div className="relative">
                          <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg ${style.bg} ${style.border}`}>
                            {renderCircleGraphic(styleIdx)}
                          </div>
                          {isLocked && (
                            <div className="absolute -top-1 -right-1 bg-amber-600 text-white rounded-full p-0.5 border-2 border-white shadow-sm z-20">
                              <Lock className="w-3 h-3" />
                            </div>
                          )}
                        </div>
                        <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 animate-fade-in">
                          {isLocked ? (
                            <span className="text-amber-700 flex items-center gap-0.5 font-extrabold">🔒 প্রিমিয়াম</span>
                          ) : (
                            <span className="flex items-center gap-0.5">ধাপ {service.iconIndex} <ArrowRight className="w-2.5 h-2.5" /></span>
                          )}
                        </span>
                      </div>
                      
                      <h3 className="font-extrabold text-slate-800 text-xs md:text-sm tracking-tight border-b pb-1 mb-1.5 group-hover:text-[#009639]">
                        {service.titleBengali}
                      </h3>
                      <p className="text-[10.5px] text-slate-450 leading-relaxed line-clamp-2">
                        {service.descriptionBengali}
                      </p>
                    </div>
                    <div className="text-[9px] font-mono text-slate-400 font-semibold uppercase tracking-wider">{service.titleEnglish}</div>
                  </div>
                );
              })}
            </div>

            {filteredServices.length === 0 && (
              <div className="p-12 text-center bg-white border border-dashed rounded-2xl text-slate-4500">
                <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-2 animate-bounce" />
                <p className="text-xs font-semibold">দুঃখিত, আপনার জিজ্ঞাসাকৃত ডিজিটাল সেবাটি তালিকায় পাওয়া যায়নি।</p>
                <button onClick={() => setSearchQuery('')} className="text-xs text-emerald-600 font-bold underline mt-2 block">সব সেবা দেখুন</button>
              </div>
            )}
          </div>
        ) : (
          /* CORE HOMEPAGE VISUAL FLOWCHART (FAITHFUL REPLICA OF THE ATTACHED IMAGE) */
          <div className="space-y-4">

            {/* 100% Faithful Replica of the land.gov.bd Portal Hero from the screenshot */}
            <div className="bg-white border border-slate-205 rounded-2xl overflow-hidden shadow-lg mb-6 text-left">
              
              {/* Green Date Header from screenshot */}
              <div className="bg-[#1e4620] text-emerald-100 font-sans font-bold text-[10.5px] md:text-xs py-2.5 px-4 flex justify-between items-center select-none border-b border-emerald-700">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  মঙ্গলবার, ১২ জ্যৈষ্ঠ ১৪৩৩  •  ১৬ জ্যৈষ্ঠ ১৪৩৩ (বঙ্গাব্দ)  •  ২৬ মে ২০২৬ (খ্রিষ্টাব্দ)
                </span>
                <span className="hidden sm:inline-block font-medium">স্মার্ট ভূমিসেবা ও অটোমেশন পোর্টাল</span>
              </div>

              {/* Slanted gradient layout mimicking land.gov.bd hero slide in the screenshot */}
              <div className="relative min-h-[220px] md:min-h-[280px] bg-gradient-to-br from-emerald-50 to-slate-100 p-4 md:p-6 flex flex-col md:flex-row justify-between items-center gap-6">
                
                {/* Background Sunset/Crop visual CSS art representation on Left side */}
                <div className="flex-1 w-full h-[180px] md:h-[240px] rounded-xl overflow-hidden relative shadow bg-gradient-to-t from-emerald-900 via-[#ec6e1f]/20 to-sky-300 flex flex-col justify-end p-4 text-left">
                  
                  {/* Sun ray background overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-[#fca5a5]/30 via-transparent to-emerald-950/80 -z-10" />
                  
                  {/* Golden Rising Sun */}
                  <div className="absolute bottom-10 left-12 w-24 h-24 rounded-full bg-gradient-to-t from-amber-400 to-amber-200 filter blur-sm opacity-70" />
                  
                  {/* Green Paddy Hills stylized representation with CSS paths */}
                  <div className="absolute bottom-0 inset-x-0 h-16 bg-[#139a5c]/85 rounded-t-3xl flex items-end justify-around">
                    <div className="w-1.5 h-10 bg-emerald-600/40 rounded-full rotate-6" />
                    <div className="w-1.5 h-12 bg-emerald-700/40 rounded-full -rotate-3" />
                    <div className="w-1.5 h-8 bg-emerald-800/30 rounded-full rotate-12" />
                    <div className="w-1.5 h-11 bg-emerald-500/40 rounded-full -rotate-6" />
                  </div>
                  
                  <div className="relative z-10 space-y-1 select-none">
                    <h4 className="text-white font-extrabold text-sm md:text-base drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] leading-tight">ডিজিটাল ভূমিসেবা এবং নাগরিক অধিকার</h4>
                    <p className="text-emerald-105 text-[10.5px] md:text-xs drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] text-slate-100">সহজতম উপায়ে আপনার জমি ও নাগরিক পরিচিতির তথ্য ট্র্যাক করুন অনলাইনে।</p>
                  </div>
                </div>

                {/* Authentication Floating Block on Right side - Faithfully matching screenshot */}
                <div className="w-full md:w-80 bg-white border border-slate-200 p-5 rounded-xl shadow-xl flex flex-col gap-3 text-left relative z-10 self-stretch justify-center">
                  <div className="border-b pb-2">
                    <h4 className="font-extrabold text-slate-800 text-xs md:text-sm flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" /> নাগরিক সেলফ-সার্ভিস
                    </h4>
                    <p className="text-[10px] text-slate-500">আপনার সেশন এবং আবেদন পরিচালনা করুন</p>
                  </div>

                  <button 
                    onClick={() => { setPortalTab('login'); setSelectedServiceId('portal-auth-admin'); }}
                    className="w-full border-2 border-emerald-700 text-emerald-800 hover:bg-emerald-650 hover:text-white font-black py-2.5 px-4 rounded-lg text-xs md:text-sm text-center transition-all bg-emerald-50/20 flex items-center justify-between group cursor-pointer"
                  >
                    <span>লগইন করুন (Citizen Login)</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                  </button>

                  <button 
                    onClick={() => { setPortalTab('register'); setSelectedServiceId('portal-auth-admin'); }}
                    className="w-full border-2 border-emerald-700 text-emerald-800 hover:bg-emerald-655 hover:text-white font-black py-2.5 px-4 rounded-lg text-xs md:text-sm text-center transition-all bg-emerald-50/20 flex items-center justify-between group cursor-pointer"
                  >
                    <span>নতুন রেজিস্ট্রেশন (Sign Up)</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                  </button>

                  <button 
                    onClick={() => { setPortalTab('admin'); setSelectedServiceId('portal-auth-admin'); }}
                    className="w-full border-2 border-emerald-700 text-amber-700 hover:bg-amber-600 hover:text-white font-black py-2.5 px-4 rounded-lg text-xs md:text-sm text-center transition-all bg-amber-50/25 flex items-center justify-between group cursor-pointer border-dashed"
                  >
                    <span>প্রশাসনিক ড্যাশবোর্ড (Admin)</span>
                    <Settings className="w-4 h-4 text-amber-600 group-hover:rotate-45 transition" />
                  </button>
                </div>

              </div>

              {/* National Monument and Call Center support indicator below slider */}
              <div className="bg-slate-50 border-t p-4 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left select-none">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🏛️</span>
                  <div>
                    <h5 className="font-extrabold text-slate-800 text-[11px] md:text-xs">ভূমি সেবা সহায়তার জন্য সরাসরি হেল্পলাইন</h5>
                    <p className="text-[10px] text-slate-500 font-sans">যেকোনো প্রান্ত থেকে বিনা খরচে সরাসরি দেশের নাগরিক তথ্য সহায়তা</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-white px-4 py-2 border rounded-full shadow-sm">
                  <Phone className="w-4 h-4 text-[#009639] animate-pulse" />
                  <span className="text-xs font-black text-emerald-800 font-mono tracking-wider">কল করুন: {config.helpline}</span>
                </div>
              </div>
            </div>

            {/* Centered Large Green Rounded Pill - "এখন সব সার্ভিস একসাথে" */}
            <div className="text-center pt-4 pb-3 relative">
              <div className="inline-block bg-[#009639] text-white px-10 py-3 rounded-full shadow-lg shadow-emerald-700/30 border-4 border-white font-extrabold text-lg md:text-2xl uppercase tracking-wider">
                এখন সব সার্ভিস একসাথে
              </div>
              <p className="text-xs md:text-sm text-emerald-800 font-extrabold mt-2.5 animate-pulse bg-emerald-100/65 inline-block px-5 py-1.5 rounded-full border border-emerald-300">
                ✨ সাধারণ সকল সেবা সম্পূর্ণ আনলক ও সবার জন্য ফ্রী! (শুধুমাত্র স্পেশাল প্রিমিয়াম প্যানেল বাদে)
              </p>
            </div>

            {/* FLOWCHART DESKTOP CONNECTED NETWORK PLATFORM */}
            <div className="bg-transparent rounded-3xl p-1 md:p-6 space-y-4 relative">
              
              {/* Connected Rows of Saturated Pop Icons - DESKTOP VIEW */}
              <div className="hidden md:block space-y-12 max-w-4xl mx-auto relative z-10">
                {desktopRows.map((rowIndexes, rowIdx) => (
                  <div key={rowIdx} className="relative grid grid-cols-4 gap-4 py-2">
                    
                    {/* Background Connecting horizontal Line on Desktop */}
                    {rowIdx < 3 ? (
                      <div className="absolute left-[12.5%] right-[12.5%] top-[52px] h-[3px] bg-slate-400/70 -z-10" />
                    ) : (
                      // Row 4: Only connect columns 2 and 3
                      <div className="absolute left-[37.5%] right-[37.5%] top-[52px] h-[3px] bg-slate-400/70 -z-10" />
                    )}

                    {rowIndexes.map((serviceIdx, colIdx) => {
                      if (serviceIdx === null) {
                        return <div key={`empty-${colIdx}`} className="w-full h-24" />;
                      }

                      const service = servicesData[serviceIdx];
                      const style = circleStyles[serviceIdx];
                      if (!service) return null;

                      const isLocked = (config.lockedServiceIds || ['premium-agent']).includes(service.id);

                      return (
                        <div 
                          key={service.id}
                          onClick={() => handleServiceClick(service.id)}
                          className="flex flex-col items-center group cursor-pointer transition-all duration-300 select-none mx-auto w-44"
                        >
                          {/* Saturated pop-colored circular boundary bubble with thick outline border mimicking the original */}
                          <div className="relative">
                            <div className={`w-24 h-24 rounded-full flex items-center justify-center shadow-lg transform transition-all duration-300 group-hover:scale-110 active:scale-95 ${style.bg} border-4 border-white shadow-emerald-950/10`}>
                              {renderCircleGraphic(serviceIdx)}
                            </div>
                            {isLocked && (
                              <div className="absolute -top-1 -right-1 bg-amber-600 text-white rounded-full p-1.5 border-2 border-white shadow-md z-20 animate-bounce">
                                <Lock className="w-3.5 h-3.5" />
                              </div>
                            )}
                          </div>

                          {/* Matching deep slate readable description labels under circle exactly styled as the image */}
                          <div className="text-center mt-3 max-w-[170px]">
                            <h3 className="text-[15px] font-extrabold text-slate-900 tracking-tight leading-snug group-hover:text-[#009639] transition-colors">
                              {service.titleBengali}
                            </h3>
                            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider mt-0.5 leading-tight opacity-85 group-hover:opacity-100 group-hover:text-[#009639]">
                              {service.titleEnglish}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* FLOWCHART - MOBILE & TABLET RESPONSIVE VIEW (Perfect high density touch layout) */}
              <div className="block md:hidden grid grid-cols-2 gap-x-4 gap-y-8 max-w-md mx-auto relative z-10">
                {servicesData.map((service, serviceIdx) => {
                  const style = circleStyles[serviceIdx] || circleStyles[0];
                  const isLocked = (config.lockedServiceIds || ['premium-agent']).includes(service.id);
                  return (
                    <div 
                      key={service.id}
                      onClick={() => handleServiceClick(service.id)}
                      className="flex flex-col items-center bg-white/70 backdrop-blur-xs hover:bg-white rounded-2xl p-3 border border-slate-100 shadow-sm transition-all text-center cursor-pointer select-none"
                    >
                      <div className="relative">
                        <div className={`w-20 h-20 rounded-full flex items-center justify-center shadow-md ${style.bg} border-4 border-white shadow-slate-300/30 mb-2.5`}>
                          {renderCircleGraphic(serviceIdx)}
                        </div>
                        {isLocked && (
                          <div className="absolute top-0 right-0 bg-amber-600 text-white rounded-full p-1 border-2 border-white shadow-sm z-20">
                            <Lock className="w-2.5 h-2.5" />
                          </div>
                        )}
                      </div>
                      <h3 className="text-xs font-bold text-slate-900 leading-tight">
                        {service.titleBengali}
                      </h3>
                      <p className="text-[8px] text-slate-400 font-bold tracking-tight uppercase mt-0.5">
                        {service.titleEnglish}
                      </p>
                    </div>
                  );
                })}
              </div>

            </div>

            {/* LOWER PORTION: Digital Sheba Mascot Helpers, Watermarks, Thumbs up and Rocket exactly like the screenshot */}
            <div className="max-w-4xl mx-auto mt-6 pt-8 pb-4 relative min-h-[180px] overflow-hidden rounded-2xl flex flex-col md:flex-row justify-between items-center gap-6 px-6 bg-gradient-to-r from-emerald-500/10 via-emerald-600/5 to-emerald-600/20 border border-emerald-500/20 shadow-inner z-10">
              
              {/* Bottom curves background overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-600/10 to-transparent pointer-events-none -z-10" />
              <div className="absolute bottom-0 right-0 w-80 h-32 bg-emerald-700/10 rounded-tl-full blur-2xl pointer-events-none -z-10" />

              {/* Bottom-Left: "সহজ ডিজিটাল সেবা" helpline advisor branding vector badge */}
              <div 
                className="flex items-center gap-3 bg-white border-[3px] border-sky-400 p-2.5 rounded-full shadow-lg cursor-pointer hover:scale-105 active:scale-95 transition-all max-w-[270px] relative z-10" 
                onClick={() => setShowGlobalChat(true)}
                title="মতামত দিতে বা হেল্পলাইন অ্যাক্সেস করতে ক্লিক করুন"
              >
                {/* 100% Faithful Circular Emblem from Logo image */}
                <div className="relative w-16 h-16 rounded-full bg-white border-[3px] border-[#0ea5e9] flex items-center justify-center overflow-hidden flex-shrink-0">
                  <div className="absolute inset-[1px] rounded-full border-2 border-yellow-500 flex items-center justify-center">
                    <div className="absolute inset-[1px] rounded-full border border-emerald-600 flex flex-col items-center justify-between p-0.5 bg-white">
                      <span className="text-[7.5px] font-black text-red-650 leading-none tracking-tighter">সহজ</span>
                      
                      {/* Avatar inside visual shield */}
                      <div className="w-8 h-8 rounded-full bg-sky-50 border border-sky-200 flex items-center justify-center overflow-hidden relative">
                        <svg className="w-7 h-7 text-sky-700 absolute bottom-[-3px]" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                        </svg>
                        <div className="absolute w-5 h-5 rounded-full border-t border-sky-600 top-1" />
                        {/* Smile badge indicator */}
                        <div className="absolute right-1 top-2.5 w-1.2 h-1.2 rounded-full bg-emerald-500" />
                      </div>
                      
                      <span className="text-[7.5px] font-black text-emerald-700 leading-none tracking-tighter">সেবা</span>
                    </div>
                  </div>
                </div>
                
                <div className="pr-3 select-none text-left">
                  <div className="text-[14px] font-black text-slate-800 leading-tight">সহজ ডিজিটাল সেবা</div>
                  <div className="text-[10px] text-sky-600 font-extrabold uppercase tracking-wider leading-none mt-0.5">Digital Sheba</div>
                </div>
              </div>

              {/* Bottom-Center: Watermark slogan with rocket launching up from the bottom left */}
              <div className="text-center relative py-2 select-none z-10 flex-1">
                {/* Micro Rocket Icon mimicking the screenshot bottom-left widget */}
                <div className="absolute left-[-40px] md:left-[-70px] bottom-[-15px] animate-pulse">
                  <span className="text-3xl filter drop-shadow-[0_2px_5px_rgba(0,0,0,0.15)]">🚀</span>
                </div>

                <h4 className="font-sans font-black text-emerald-950 text-base md:text-xl tracking-tight leading-tight">
                  সহজ ডিজিটাল সেবা ও গাইডলাইন
                </h4>
                <p className="text-[11px] md:text-xs text-emerald-800 font-bold mt-1 tracking-tight">
                  এক জায়গায় সব ডিজিটাল সেবা... <span className="text-red-650 cursor-pointer hover:underline font-extrabold" onClick={() => setShowGlobalChat(true)}>more</span>
                </p>
              </div>

              {/* Bottom-Right: Pristine continuous line-art white thumbs up vector from the screenshot */}
              <div 
                className="relative flex items-center justify-center p-2 rounded-full bg-emerald-600 hover:bg-emerald-700 hover:scale-105 active:scale-95 transition-all shadow-md cursor-pointer z-10"
                onClick={() => {
                  alert("সহজ ডিজিটাল সেবা অ্যাপটি পছন্দ করার জন্য আপনাকে অনেক ধন্যবাদ! 👍");
                }}
              >
                <svg className="w-12 h-12 text-white stroke-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                </svg>
                {/* Orbit pulsing aura */}
                <span className="absolute inset-0 rounded-full border-2 border-white/50 animate-ping opacity-45 pointer-events-none" />
              </div>

            </div>

          </div>
        )}
      </main>

      {/* FLOAT GLOBAL HELPLINE CHAT ASSISTANT PANEL */}
      {showAuthModal && <AuthGate onAuthenticated={handleAuthenticated} />}
      {showPaymentModal && paymentServiceId && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="max-w-sm w-full">
            <PaymentGateway 
              amount={servicesData.find(s => s.id === paymentServiceId)?.fee || 0} 
              onSuccess={() => {
                setPaidServices(prev => [...prev, paymentServiceId]);
                handleServiceClick(paymentServiceId);
                setShowPaymentModal(false);
                setPaymentServiceId(null);
              }}
            />
          </div>
        </div>
      )}
      {showGlobalChat && (
        <div className="fixed bottom-6 right-6 w-80 md:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 flex flex-col max-h-[460px] overflow-hidden">
          <div className="bg-[#009639] text-white p-3 flex justify-between items-center select-none">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-yellow-300 animate-pulse" />
              <span className="text-xs font-bold">ডিজিটাল সেবা লাইভ হেল্পলাইন (সহকারী)</span>
            </div>
            <button onClick={() => setShowGlobalChat(false)} className="text-white hover:text-red-250 p-1">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-72 flex flex-col bg-slate-50">
            {globalMessages.map((msg, idx) => (
              <div 
                key={idx}
                className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed shadow-sm ${
                  msg.role === 'model' 
                    ? 'bg-white text-slate-800 border-l-4 border-emerald-500 self-start rounded-tl-none' 
                    : 'bg-[#009639] text-white self-end rounded-tr-none'
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>
                <span className="block text-[8px] text-slate-400 mt-1.5 text-right font-mono">{msg.timestamp}</span>
              </div>
            ))}
            {globalLoading && (
              <div className="bg-white border rounded-xl p-3 self-start shadow-sm flex items-center gap-2 text-slate-500 text-[10px]">
                <RefreshCw className="w-3 h-3 animate-spin text-emerald-600" />
                <span>সহকারী পরামর্শ তৈরি করছে...</span>
              </div>
            )}
          </div>

          <form onSubmit={handleGlobalSend} className="p-3 border-t bg-slate-50 flex gap-2">
            <input 
              type="text" required value={globalInput}
              onChange={e => setGlobalInput(e.target.value)}
              placeholder="পাসপোর্ট পেতে কত দিন লাগে? জিজ্ঞেস করুন..."
              className="flex-1 border border-slate-200 bg-white rounded-lg px-2.5 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none placeholder:text-slate-400"
            />
            <button type="submit" className="bg-[#009639] hover:bg-emerald-700 text-white text-xs px-3.5 py-2 rounded-lg flex items-center transition-colors">
              <Send className="w-3 h-3" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
