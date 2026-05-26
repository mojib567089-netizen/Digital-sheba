import React, { useState, useRef, useEffect } from 'react';
import { toPng } from 'html-to-image';
import { 
  Search, CreditCard, RefreshCw, Key, Shield, User,
  FileText, Download, Printer, CheckCircle2, ChevronRight, 
  Signature, MessageSquare, Send, HelpCircle, AlertCircle, Camera 
} from 'lucide-react';
import { BANGLADESH_DISTRICTS } from '../data';
import { 
  getCitizenProfile, 
  saveCitizenProfile, 
  getLocalNIDCards, 
  saveLocalNIDCard, 
  getShebaOrders, 
  createShebaOrder, 
  trackShebaOrder, 
  CitizenProfile, 
  NIDCardRecord,
  ShebaOrder
} from '../lib/citizenStore';

interface ServiceChatProps {
  serviceId: string;
  serviceTitle: string;
}

export function ServiceChat({ serviceId, serviceTitle }: ServiceChatProps) {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'model'; text: string; timestamp: string }>>([
    {
      role: 'model',
      text: `স্বাগতম! আমি "সহজ সহকারী"। '${serviceTitle}' সেবা সংক্রান্ত যেকোনো প্রয়োজনীয় কাগজপত্র, সরকারি ফি বা নিয়মাবলী সম্পর্কে আপনার কোনো প্রশ্ন থাকলে আমাকে জিজ্ঞেস করুন।`,
      timestamp: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input;
    setInput('');
    const userMsg = {
      role: 'user' as const,
      text: userText,
      timestamp: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/sheba-gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userText,
          serviceContext: serviceTitle,
          history: messages
        })
      });

      const data = await response.json();
      const modelMsg = {
        role: 'model' as const,
        text: data.text || "দুঃখিত, কোনো উত্তর পাওয়া যায়নি।",
        timestamp: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, modelMsg]);
    } catch (err) {
      const errorMsg = {
        role: 'model' as const,
        text: "দুঃখিত, বর্তমানে এআই সার্ভারটি ব্যস্ত আছে। অনুগ্রহ করে ২ মিনিট পর চেষ্টা করুন।",
        timestamp: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mt-6">
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-200">
        <MessageSquare className="w-5 h-5 text-emerald-600 animate-pulse" />
        <h4 className="font-semibold text-slate-800 text-sm md:text-base">সহজ এআই সহকারী (প্রশ্ন করুন)</h4>
      </div>
      
      <div className="max-h-60 overflow-y-auto mb-3 space-y-2 p-2 bg-white rounded-lg border border-slate-100 flex flex-col">
        {messages.map((msg, index) => (
          <div 
            key={index} 
            className={`max-w-[85%] p-2.5 rounded-lg text-xs md:text-sm ${
              msg.role === 'model' 
                ? 'bg-emerald-50 text-slate-800 self-start border-l-4 border-emerald-500' 
                : 'bg-emerald-600 text-white self-end'
            }`}
          >
            <p className="whitespace-pre-line">{msg.text}</p>
            <span className="block text-[9px] text-slate-400 mt-1 text-right">{msg.timestamp}</span>
          </div>
        ))}
        {isLoading && (
          <div className="bg-slate-100 text-slate-500 self-start p-2 rounded-lg text-xs animate-pulse">
            সহকারী চিন্তা করছে...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="flex gap-2">
        <input 
          type="text" 
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="ফি কত?, কি কি প্রয়োজন? ইত্যাদি জিজ্ঞেস করুন..."
          className="flex-1 border border-slate-300 rounded-lg px-3 py-1.5 text-xs md:text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
        />
        <button 
          type="submit" 
          className="bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs hover:bg-emerald-700 transition flex items-center gap-1 font-medium"
        >
          <Send className="w-3 md:w-3.5 h-3 md:h-3.5" />
          পাঠান
        </button>
      </form>
    </div>
  );
}

// 1. NID SEARCH BY NAME/ADDRESS
export function NidSearch() {
  const [searchData, setSearchData] = useState({ fullName: '', dob: '', district: '' });
  const [searching, setSearching] = useState(false);
  const [matchedCards, setMatchedCards] = useState<NIDCardRecord[]>([]);
  const [selectedCard, setSelectedCard] = useState<NIDCardRecord | null>(null);
  const [showCreator, setShowCreator] = useState(false);
  const [createMsg, setCreateMsg] = useState('');
  
  // NID Template Studio Premium state engines
  const [editedCard, setEditedCard] = useState<NIDCardRecord | null>(null);
  const [downloadEng, setDownloadEng] = useState<'html-to-image'>('html-to-image');
  const [targetScale, setTargetScale] = useState<number>(3.0); // 3x High Resolution (Print standard)
  const [watermarkOpa, setWatermarkOpa] = useState<number>(0.07); // Editable watermark crest opacity
  const [showVerificationGold, setShowVerificationGold] = useState<boolean>(true); // Verification emblem overlay
  const [useOuterGuides, setUseOuterGuides] = useState<boolean>(true); // Printable bleed crop guidelines
  const [backIssueDate, setBackIssueDate] = useState<string>('13/11/2019'); // Custom printed issue date field
  
  // Keep edited card and selected card synchronized
  useEffect(() => {
    if (selectedCard) {
      setEditedCard({ ...selectedCard });
    } else {
      setEditedCard(null);
    }
  }, [selectedCard]);

  const nidCardRef = useRef<HTMLDivElement>(null);
  const frontCardRef = useRef<HTMLDivElement>(null);
  const backCardRef = useRef<HTMLDivElement>(null);
  const [downloadingImg, setDownloadingImg] = useState(false);

  const handleDownloadSide = async (side: 'front' | 'back' | 'both') => {
    let targetElement: HTMLDivElement | null = null;
    let namePrefix = 'Smart_NID';
    
    if (side === 'front') {
      targetElement = frontCardRef.current;
      namePrefix = 'Smart_NID_Front_HD';
    } else if (side === 'back') {
      targetElement = backCardRef.current;
      namePrefix = 'Smart_NID_Back_HD';
    } else {
      targetElement = nidCardRef.current;
      namePrefix = 'Smart_NID_Combined_HQ';
    }

    if (!targetElement || !editedCard) {
      alert("উৎস নোড পাওয়া যায়নি! অনুগ্রহ করে পৃষ্ঠাটি রিফ্রেশ করুন।");
      return;
    }
    setDownloadingImg(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 200));
      let dataUrl = await toPng(targetElement, {
        quality: 1,
        backgroundColor: '#ffffff',
        pixelRatio: targetScale,
      });

      const link = document.createElement('a');
      link.download = `${namePrefix}_${editedCard.nidNo || 'template'}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error("High-resolution rendering failed", error);
      alert("স্মার্ট কার্ড ইমেজ ডাউনলোড করতে ব্যর্থ হয়েছে। অনুগ্রহ করে অন্য রেন্ডারিং ইঞ্জিন বেছে নিয়ে আবার চেষ্টা করুন।");
    } finally {
      setDownloadingImg(false);
    }
  };

  const handleDownloadImage = () => handleDownloadSide('both');

  // Form state for creating a new card in the local database
  const [creatorForm, setCreatorForm] = useState({
    fullNameBn: '',
    fullNameEn: '',
    fatherNameBn: '',
    motherNameBn: '',
    dob: '',
    bloodGroup: 'O+',
    district: '',
    upazila: '',
    postCode: '',
    signatureText: '',
    photoUrl: ''
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearching(true);
    setMatchedCards([]);
    setSelectedCard(null);

    setTimeout(() => {
      const allCards = getLocalNIDCards();
      // Perform case-insensitive, fuzzy or exact name lookup and birthday match
      const results = allCards.filter(c => {
        const nameMatches = !searchData.fullName || 
          c.fullNameBn.includes(searchData.fullName) || 
          c.fullNameEn.toLowerCase().includes(searchData.fullName.toLowerCase());
        const dobMatches = !searchData.dob || c.dob === searchData.dob;
        const distMatches = !searchData.district || c.district.includes(searchData.district);
        return nameMatches && dobMatches && distMatches;
      });

      setMatchedCards(results);
      if (results.length === 1) {
        setSelectedCard(results[0]);
      }
      setSearching(false);
    }, 1200);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("ফাইল সাইজ খুব বড়! অনুগ্রহ করে ২ মেগাবাইটের কম সাইজের ছবি দিন।");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setCreatorForm(prev => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!creatorForm.fullNameBn || !creatorForm.fullNameEn || !creatorForm.dob || !creatorForm.district) {
      alert("অনুগ্রহ করে সব তারকা চিহ্নিত (*) তথ্য পূরণ করুন।");
      return;
    }

    const randomNid = '91' + Math.floor(10000000 + Math.random() * 90000000).toString();
    const randomPin = '199' + Math.floor(1000000 + Math.random() * 9050000).toString();
    
    const newCard: NIDCardRecord = {
      ...creatorForm,
      nidNo: randomNid,
      pinNo: randomPin,
    };

    saveLocalNIDCard(newCard);
    setCreateMsg("নতুন স্মার্ট এনআইডি কার্ড সফলভাবে ডাটাবেজে নথিবদ্ধ ও জেনারেট করা হয়েছে!");
    setSelectedCard(newCard);
    setShowCreator(false);
    
    // Clear form
    setCreatorForm({
      fullNameBn: '', fullNameEn: '', fatherNameBn: '', motherNameBn: '',
      dob: '', bloodGroup: 'O+', district: '', upazila: '', postCode: '',
      signatureText: '', photoUrl: ''
    });

    setTimeout(() => setCreateMsg(''), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg text-left">
        <h3 className="font-bold text-red-900 flex items-center gap-2">
          <Search className="w-5 h-5 text-red-600 animate-pulse" />
          রিয়েল-টাইম স্মার্ট এনআইডি কার্ড ডাটাবেজ অনুসন্ধান ও জেনারেটর
        </h3>
        <p className="text-xs text-red-700 mt-1">
          ১. নিচে নাম বা জন্মতারিখ দিয়ে ব্রাউজার নথিবদ্ধ এনআইডি কার্ডসমূহ খুঁজুন। <br/>
          ২. যদি কোনো তথ্য খুঁজে না পান, তবে <b>"স্মার্ট কার্ড জেনারেটর"</b> দিয়ে আপনার ছবি, নাম এবং স্বাক্ষর এন্টার করে একটি সম্পূর্ণ নতুন ডুপ্লেক্স এনআইডি স্মার্ট কার্ড কার্ড ইস্যু করতে পারেন।
        </p>
      </div>

      {createMsg && (
        <div className="bg-emerald-100 border border-emerald-400 text-emerald-800 p-3.5 rounded-xl text-xs font-bold text-left flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 animate-bounce" />
          <span>{createMsg}</span>
        </div>
      )}

      {!selectedCard && !showCreator && (
        <div className="space-y-5">
          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-5 rounded-xl border border-slate-150 shadow-sm text-left">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">পূর্ণ নাম (বাংলা / ইংরেজী)</label>
              <input 
                type="text" 
                value={searchData.fullName}
                onChange={e => setSearchData({...searchData, fullName: e.target.value})}
                placeholder="নাম দিয়ে খুঁজুন (যেমন: তাওহিদুল)" 
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-red-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">জন্ম তারিখ</label>
              <input 
                type="date" 
                value={searchData.dob}
                onChange={e => setSearchData({...searchData, dob: e.target.value})}
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-red-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">জেলা</label>
              <select 
                value={searchData.district}
                onChange={e => setSearchData({...searchData, district: e.target.value})}
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-red-500 focus:outline-none"
              >
                <option value="">-- সকল জেলা --</option>
                {BANGLADESH_DISTRICTS.map((d, i) => <option key={i} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="md:col-span-3 flex justify-between items-center pt-2">
              <button 
                type="button"
                onClick={() => setShowCreator(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg text-xs shadow flex items-center gap-1.5"
              >
                <CreditCard className="w-4 h-4" /> নতুন কার্ড ইস্যু/জেনারেট করুন
              </button>

              <button 
                type="submit" disabled={searching}
                className="bg-red-600 hover:bg-red-700 text-white font-black py-2 px-6 rounded-lg text-xs md:text-sm shadow-md transition flex items-center gap-2"
              >
                {searching ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    ডাটাবেজ খোঁজা হচ্ছে...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    এনআইডি কার্ড অনুসন্ধান করুন
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Searched item results roster list */}
          {!searching && matchedCards.length > 0 && (
            <div className="bg-white border rounded-xl p-4 text-left">
              <h4 className="text-xs font-extrabold text-slate-800 mb-3 uppercase tracking-wider">অনুসন্ধান ফলাফল ({matchedCards.length}):</h4>
              <div className="divide-y">
                {matchedCards.map((card, idx) => (
                  <div key={idx} className="flex justify-between items-center py-2.5 hover:bg-slate-50 px-2 rounded-lg transition">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden flex items-center justify-center border">
                        {card.photoUrl ? (
                          <img src={card.photoUrl} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-6 h-6 text-slate-400" />
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">{card.fullNameBn} ({card.fullNameEn})</p>
                        <p className="text-[10px] text-slate-500">NID: <span className="font-mono text-xs font-bold text-red-650">{card.nidNo}</span> • জন্মতারিখ: {card.dob} • জেলা: {card.district}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setSelectedCard(card)}
                      className="bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 font-bold px-3 py-1 rounded text-xs transition"
                    >
                      স্মার্ট কপি দেখুন 💳
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!searching && searchData.fullName && matchedCards.length === 0 && (
            <div className="bg-slate-50 border border-dashed rounded-xl p-8 text-center text-slate-500">
              <AlertCircle className="w-10 h-10 mx-auto text-slate-400 mb-2 animate-bounce" />
              <p className="text-sm font-bold">নির্বাচন ডাটাবেজে এই নামে কোনো কার্ড পাওয়া যায়নি!</p>
              <p className="text-xs text-slate-400 mt-1">আপনি সরাসরি ১ মিনিটে নিজের আসল তথ্য দিয়ে একটি রিয়াল স্মার্ট কার্ড তৈরি করে ডাটাবেজ ইনজেক্ট করতে পারেন।</p>
              <button 
                onClick={() => setShowCreator(true)}
                className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-4 rounded-lg text-xs"
              >
                সরাসরি স্মার্ট কার্ড তৈরি করুন
              </button>
            </div>
          )}
        </div>
      )}

      {/* QUICK SMART CARD CREATOR FORM */}
      {showCreator && (
        <form onSubmit={handleCreateCard} className="bg-white p-5 rounded-xl border border-slate-150 shadow-sm text-left space-y-4">
          <div className="flex justify-between items-center border-b pb-2">
            <h4 className="text-sm font-black text-slate-850 flex items-center gap-1.5">
              <CreditCard className="w-4.5 h-4.5 text-blue-600" />
              ডিজিটাল ভোটার লিস্ট স্মার্ট এনআইডি কার্ড জেনারেটর
            </h4>
            <button 
              type="button" 
              onClick={() => setShowCreator(false)}
              className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-705 px-3 py-1 rounded"
            >
              পিছনে যান
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">পূর্ণ নাম (বাংলায়- এনআইডি স্লিপ অনুযায়ী) *</label>
              <input 
                type="text" required value={creatorForm.fullNameBn}
                onChange={e => setCreatorForm({...creatorForm, fullNameBn: e.target.value})}
                placeholder="উদা: মোঃ তাওহিদুল ইসলাম" 
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">Full Name (English block letters) *</label>
              <input 
                type="text" required value={creatorForm.fullNameEn}
                onChange={e => setCreatorForm({...creatorForm, fullNameEn: e.target.value.toUpperCase()})}
                placeholder="উদা: MD. TAWHIDUL ISLAM" 
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">জন্ম তারিখ *</label>
              <input 
                type="date" required value={creatorForm.dob}
                onChange={e => setCreatorForm({...creatorForm, dob: e.target.value})}
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">রক্তের গ্রুপ *</label>
              <select 
                value={creatorForm.bloodGroup}
                onChange={e => setCreatorForm({...creatorForm, bloodGroup: e.target.value})}
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500"
              >
                {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-850 mb-1">পিতার নাম (বাংলায়) *</label>
              <input 
                type="text" required value={creatorForm.fatherNameBn}
                onChange={e => setCreatorForm({...creatorForm, fatherNameBn: e.target.value})}
                placeholder="উদা: আবু সাইদ" 
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-850 mb-1">মাতার নাম (বাংলায়) *</label>
              <input 
                type="text" required value={creatorForm.motherNameBn}
                onChange={e => setCreatorForm({...creatorForm, motherNameBn: e.target.value})}
                placeholder="উদা: তাহমিনা বেগম" 
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">জেলা নির্বাচন করুন *</label>
              <select 
                required value={creatorForm.district}
                onChange={e => setCreatorForm({...creatorForm, district: e.target.value})}
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500"
              >
                <option value="">-- জেলা সিলেক্ট করুন --</option>
                {BANGLADESH_DISTRICTS.map((d, i) => <option key={i} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">উপজেলা / থানা</label>
              <input 
                type="text" value={creatorForm.upazila}
                onChange={e => setCreatorForm({...creatorForm, upazila: e.target.value})}
                placeholder="উদা: মিরপুর" 
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">পোস্ট কোড</label>
              <input 
                type="text" value={creatorForm.postCode}
                onChange={e => setCreatorForm({...creatorForm, postCode: e.target.value})}
                placeholder="উদা: ১২১৬" 
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-850 mb-1">ডিজিটাল সিগনেচার (ইংলিশে সংক্ষিপ্ত নাম) *</label>
              <input 
                type="text" required value={creatorForm.signatureText}
                onChange={e => setCreatorForm({...creatorForm, signatureText: e.target.value})}
                placeholder="যেমন: K. Rahman" 
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none font-serif italic font-bold"
              />
            </div>
          </div>

          {/* Photo upload block */}
          <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center bg-slate-50">
            <span className="block text-xs font-bold text-slate-800 mb-2 flex items-center justify-center gap-1">
              <Camera className="w-4 h-4 text-emerald-600" />
              আপনার স্মার্ট পাসপোর্ট সাইজ ছবি আপলোড করুন
            </span>
            <input 
              type="file" accept="image/*" id="card-creator-photo" className="hidden"
              onChange={handlePhotoUpload}
            />
            <div className="flex items-center justify-center gap-4">
              <label 
                htmlFor="card-creator-photo"
                className="cursor-pointer bg-emerald-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-emerald-700 transition"
              >
                ছবি নির্বাচন করুন (JPEG/PNG)
              </label>
              {creatorForm.photoUrl && (
                <div className="w-12 h-14 border rounded overflow-hidden shadow">
                  <img src={creatorForm.photoUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button 
              type="button" 
              onClick={() => setShowCreator(false)}
              className="bg-slate-200 text-slate-800 px-4 py-2 rounded-lg text-xs font-semibold"
            >
              বাতিল
            </button>
            <button 
              type="submit"
              className="bg-emerald-600 hover:bg-[#009639] text-white font-bold py-2 px-6 rounded-lg text-xs md:text-sm"
            >
              স্মার্ট এনআইডি কার্ড জেনারেট করুন
            </button>
          </div>
        </form>
      )}

      {/* DUAL BOARD SMART NID CARD VIEW VISUAL */}
      {selectedCard && editedCard && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-red-650 to-amber-700 text-white p-4 rounded-2xl shadow-md text-left flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <div>
              <h3 className="font-extrabold text-sm md:text-base flex items-center gap-1.5">
                <CreditCard className="w-5 h-5 animate-pulse" />
                স্মার্ট এনআইডি কার্ড টেমপ্লেট স্টুডিও ও প্রিন্ট এডিটর (HD Studio)
              </h3>
              <p className="text-[11px] text-red-100 mt-1">
                আপনার কার্ডের তথ্য পরিবর্তন করুন, ফটো আপলোড করুন এবং যেকোনো রেজোলিউশনে (DPI) সরাসরি প্রিন্ট বা ইমেজ ডাউনলোড করুন।
              </p>
            </div>
            <button 
              onClick={() => setSelectedCard(null)}
              className="bg-white/15 hover:bg-white/20 border border-white/20 text-white font-bold py-1.5 px-4 rounded-xl text-xs transition"
            >
              ← অনুসন্ধান প্যানেলে ফিরুন
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* LEFT COLUMN: INTERACTIVE TWEAK PANEL */}
            <div className="lg:col-span-5 space-y-5">
              
              {/* Profile Inputs Config */}
              <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm text-left space-y-4">
                <div className="border-b pb-2 flex items-center justify-between">
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1">
                    <User className="w-4 h-4 text-[#009639]" /> ১. তথ্য পরিবর্তন ও পরিমার্জন
                  </h4>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">লাইভ ভিউ</span>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-0.5">পূর্ণ নাম (বাংলায়) *</label>
                    <input 
                      type="text"
                      className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                      value={editedCard.fullNameBn}
                      onChange={e => setEditedCard({ ...editedCard, fullNameBn: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-0.5">Full Name (English block letters) *</label>
                    <input 
                      type="text"
                      className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono font-bold"
                      value={editedCard.fullNameEn}
                      onChange={e => setEditedCard({ ...editedCard, fullNameEn: e.target.value.toUpperCase() })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-0.5">পিতার নাম (বাংলায়)</label>
                      <input 
                        type="text"
                        className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                        value={editedCard.fatherNameBn}
                        onChange={e => setEditedCard({ ...editedCard, fatherNameBn: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-0.5">মাতার নাম (বাংলায়)</label>
                      <input 
                        type="text"
                        className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                        value={editedCard.motherNameBn}
                        onChange={e => setEditedCard({ ...editedCard, motherNameBn: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-0.5">জন্ম তারিখ (DOB)</label>
                      <input 
                        type="text"
                        placeholder="উদা: 01 Jan 1995"
                        className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono"
                        value={editedCard.dob}
                        onChange={e => setEditedCard({ ...editedCard, dob: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-0.5">রক্তের গ্রুপ</label>
                      <select 
                        className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                        value={editedCard.bloodGroup}
                        onChange={e => setEditedCard({ ...editedCard, bloodGroup: e.target.value })}
                      >
                        {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(b => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-0.5">এনআইডি নম্বর (NID No)</label>
                      <input 
                        type="text"
                        className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono font-bold text-red-650"
                        value={editedCard.nidNo}
                        onChange={e => setEditedCard({ ...editedCard, nidNo: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-0.5">নিবন্ধন পিন (PIN/Slip)</label>
                      <input 
                        type="text"
                        className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono"
                        value={editedCard.pinNo}
                        onChange={e => setEditedCard({ ...editedCard, pinNo: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-1">
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">পোস্ট কোড</label>
                      <input 
                        type="text"
                        className="w-full border border-slate-200 rounded-lg p-2 text-xs font-mono"
                        value={editedCard.postCode}
                        onChange={e => setEditedCard({ ...editedCard, postCode: e.target.value })}
                      />
                    </div>
                    <div className="col-span-1">
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">উপজেলা / থানা</label>
                      <input 
                        type="text"
                        className="w-full border border-slate-200 rounded-lg p-2 text-xs"
                        value={editedCard.upazila}
                        onChange={e => setEditedCard({ ...editedCard, upazila: e.target.value })}
                      />
                    </div>
                    <div className="col-span-1">
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">জেলা</label>
                      <input 
                        type="text"
                        className="w-full border border-slate-200 rounded-lg p-2 text-xs"
                        value={editedCard.district}
                        onChange={e => setEditedCard({ ...editedCard, district: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-0.5">ইস্যু করার তারিখ</label>
                      <input 
                        type="text"
                        className="w-full border border-slate-200 rounded-lg p-2 text-xs font-mono font-bold"
                        value={backIssueDate}
                        onChange={e => setBackIssueDate(e.target.value)}
                        placeholder="উদা: 13/11/2019"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-0.5">ভোটার স্বাক্ষর (Short Name)</label>
                      <input 
                        type="text"
                        className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none font-serif italic font-bold"
                        value={editedCard.signatureText}
                        onChange={e => setEditedCard({ ...editedCard, signatureText: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Dynamic Photo Replacement */}
                  <div className="bg-slate-50 p-3 rounded-xl border border-dashed border-slate-300">
                    <label className="block text-[11.5px] font-black text-slate-800 mb-1">
                      স্মার্ট কাটিং ছবি পরিবর্তন করুন (Upload Photo)
                    </label>
                    <input 
                      type="file" 
                      accept="image/*" 
                      id="studio-photo-replace" 
                      className="hidden" 
                      onChange={e => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setEditedCard({ ...editedCard, photoUrl: reader.result as string });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                    <div className="flex items-center gap-3">
                      <label 
                        htmlFor="studio-photo-replace"
                        className="cursor-pointer bg-slate-800 hover:bg-slate-900 text-white text-[11px] font-bold py-1.5 px-3 rounded-lg transition"
                      >
                        কম্পিউটার/মোবাইল গ্যালারি
                      </label>
                      {editedCard.photoUrl && (
                        <span className="text-[10px] text-slate-500 font-medium">কাস্টম ছবি লোড করা হয়েছে</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Advanced Print Parameters */}
              <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm text-left space-y-4">
                <div className="border-b pb-2 flex items-center justify-between">
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1">
                    <Shield className="w-4 h-4 text-emerald-600" /> ২. প্রিন্ট ও ডাউনলোড অপশনস (HQ settings)
                  </h4>
                </div>

                <div className="space-y-4 text-xs text-slate-700">
                  
                  {/* Watermark opacity */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="font-bold text-slate-700">জলছাপ লোগো তীব্রতা (Watermark Opacity)</label>
                      <span className="font-mono bg-emerald-50 text-emerald-800 font-extrabold px-2 py-0.5 rounded text-[10px]">
                        {(watermarkOpa * 100).toFixed(0)}%
                      </span>
                    </div>
                    <input 
                      type="range" 
                      min="0.01" 
                      max="0.45" 
                      step="0.01"
                      className="w-full accent-emerald-600 cursor-pointer"
                      value={watermarkOpa}
                      onChange={e => setWatermarkOpa(parseFloat(e.target.value))}
                    />
                  </div>

                  {/* Digital seal checkboxes */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <label className="flex items-center gap-2 cursor-pointer bg-slate-50 p-2 rounded-lg border border-slate-100 hover:bg-slate-100 transition select-none">
                      <input 
                        type="checkbox" 
                        checked={showVerificationGold}
                        onChange={e => setShowVerificationGold(e.target.checked)}
                        className="accent-emerald-600 w-4 h-4"
                      />
                      <span className="text-[11px] font-bold text-slate-700">ভেরিফাইড ব্যাজ (EC Verified)</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer bg-slate-50 p-2 rounded-lg border border-slate-100 hover:bg-slate-100 transition select-none">
                      <input 
                        type="checkbox" 
                        checked={useOuterGuides}
                        onChange={e => setUseOuterGuides(e.target.checked)}
                        className="accent-emerald-600 w-4 h-4"
                      />
                      <span className="text-[11px] font-bold text-slate-700">কাটিং ও ব্লিড বর্ডার লাইন</span>
                    </label>
                  </div>

                  {/* Format scaling */}
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">রেজোলিউশন গুণক (Output Scale)</label>
                      <select 
                        value={targetScale}
                        onChange={e => setTargetScale(parseFloat(e.target.value))}
                        className="w-full border border-slate-200 rounded-lg p-2 font-mono text-xs focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                      >
                        <option value="2.0">2x HD Quality (Standard)</option>
                        <option value="3.0">3x HQ Quality (Official Print)</option>
                        <option value="4.0">4x Ultra ISO Retina (HQ Clean)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: REAL-TIME RENDER SCREEN WITH HIGH-FIDELITY ALIGNMENT PREVIEW */}
            <div className="lg:col-span-7 space-y-4">
              
              <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm text-left">
                <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-5">
                  <span className="text-xs font-black text-slate-800 flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#009639] animate-pulse" />
                    রিয়েল-টাইম প্রিন্ট টেমপ্লেট প্রিভিউ (Front & Back Side)
                  </span>

                  <div className="flex flex-wrap gap-2 items-center">
                    <button 
                      onClick={() => window.print()}
                      className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-1.5 px-2.5 rounded-lg flex items-center gap-1 transition"
                    >
                      <Printer className="w-3.5 h-3.5" /> প্রিন্ট ক্রপ কপি
                    </button>
                    
                    <button 
                      onClick={() => handleDownloadSide('front')}
                      disabled={downloadingImg}
                      className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-2.5 rounded-lg flex items-center gap-1 transition shadow-sm disabled:opacity-50"
                      id="nid-studio-front-download-btn"
                    >
                      <Download className="w-3.5 h-3.5" /> সামনের পার্ট ডাউনলোড
                    </button>

                    <button 
                      onClick={() => handleDownloadSide('back')}
                      disabled={downloadingImg}
                      className="text-xs bg-teal-600 hover:bg-teal-700 text-white font-bold py-1.5 px-2.5 rounded-lg flex items-center gap-1 transition shadow-sm disabled:opacity-50"
                      id="nid-studio-back-download-btn"
                    >
                      <Download className="w-3.5 h-3.5" /> পেছনের পার্ট ডাউনলোড
                    </button>

                    <button 
                      onClick={() => handleDownloadSide('both')}
                      disabled={downloadingImg}
                      className="text-xs bg-[#009639] hover:bg-emerald-800 text-white font-black py-1.5 px-3 rounded-lg flex items-center gap-1 transition shadow-sm disabled:opacity-50"
                      id="nid-template-studio-hq-btn"
                    >
                      {downloadingImg ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" /> জেনারেট হচ্ছে...
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-3.5 h-3.5" /> উভয় পিঠ ডাউনলোড (PNG)
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* THE EXPORTABLE ELEMENT - STYLED ENTIRELY WITH COMPATIBLE INLINE HEX AND STANDARD CSS */}
                <div 
                  ref={nidCardRef} 
                  id="nid-card-capture-region-premium" 
                  className={`bg-white flex flex-col items-center justify-center p-6 space-y-8 select-none border border-slate-100 rounded-xl ${useOuterGuides ? 'border-dashed border-2 border-slate-300' : ''}`}
                  style={{ backgroundColor: '#ffffff', fontFamily: 'system-ui, -apple-system, sans-serif' }}
                >
                  
                  {/* FRONT SIDE CARD OVERLAY */}
                  <div 
                    ref={frontCardRef}
                    className="relative overflow-hidden w-full max-w-[390px] h-[230px]"
                    style={{
                      border: '3px solid #006a4e',
                      borderTop: '5px solid #005a3e',
                      borderRadius: '16px',
                      background: 'linear-gradient(135deg, #f0fdf4 0%, #ffffff 50%, #f0fdf4 100%)',
                      boxShadow: '0 4px 15px rgba(0,0,0,0.08)'
                    }}
                  >
                    
                    {/* Header bar styled via Hex codes */}
                    <div 
                      className="text-white p-2 text-center flex items-center justify-between px-4"
                      style={{
                        background: 'linear-gradient(90deg, #005a3e 0%, #006a4e 50%, #005a3e 100%)',
                      }}
                    >
                      <div className="flex items-center gap-1.5">
                        <div 
                          className="w-5 h-5 rounded-full flex items-center justify-center p-0.5"
                          style={{ backgroundColor: '#ffffff' }}
                        >
                          {/* Inner Red seal core representation */}
                          <div 
                            className="w-full h-full rounded-full"
                            style={{ 
                              backgroundColor: '#d2161f', 
                              border: '1px solid #ca8a04' 
                            }}
                          />
                        </div>
                        <span className="text-[10px] font-black tracking-tight" style={{ color: '#ffffff' }}>
                          গণপ্রজাতন্ত্রী বাংলাদেশ সরকার
                        </span>
                      </div>
                      <span className="text-[10.5px] tracking-widest font-black uppercase" style={{ color: '#fde047' }}>
                        National ID Card
                      </span>
                    </div>

                    <div className="p-3 flex gap-3 h-full relative">
                      
                      {/* Interactive Custom opacity circular Crest Seal Watermark */}
                      <div 
                        className="absolute inset-0 flex items-center justify-center pointer-events-none"
                        style={{ 
                          opacity: watermarkOpa, 
                          color: '#006a4e',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        {/* Bangladesh Flag Crest Symbol placeholder for canvas drawing compatibility */}
                        <div 
                          className="w-32 h-32 rounded-full border-[8px] border-solid flex items-center justify-center"
                          style={{ borderColor: '#006a4e' }}
                        >
                          <div 
                            className="w-16 h-16 rounded-full"
                            style={{ backgroundColor: '#d2161f' }}
                          />
                        </div>
                      </div>

                      {/* Left Column: Avatar Photo + holographic smart chip */}
                      <div className="w-24 flex flex-col items-center flex-shrink-0 pt-0.5 z-10">
                        <div 
                          className="w-full h-28 rounded-lg overflow-hidden flex flex-col items-center justify-center relative shadow-inner"
                          style={{
                            border: '2px solid #94a3b8',
                            backgroundColor: '#e2e8f0'
                          }}
                        >
                          {editedCard.photoUrl ? (
                            <img src={editedCard.photoUrl} alt="Hologram card user" className="w-full h-full object-cover animate-fade-in" />
                          ) : (
                            <div className="flex flex-col items-center" style={{ color: '#94a3b8' }}>
                              <User className="w-10 h-10" />
                              <span className="text-[7px] mt-0.5 font-bold">PHOTO</span>
                            </div>
                          )}
                          
                          {/* Top-aligned verification stamp overlay */}
                          {showVerificationGold && (
                            <div 
                              className="absolute bottom-1 right-1 text-white text-[7px] font-bold px-1 rounded uppercase tracking-tighter"
                              style={{ backgroundColor: '#15803d' }}
                            >
                              EC Verified
                            </div>
                          )}
                        </div>
                        
                        {/* Metallic Hologram Core Graphic with strict inline linear-gradient */}
                        <div 
                          className="w-9 h-7 rounded shadow-sm mt-2 flex flex-col justify-around p-0.5"
                          style={{ 
                            background: 'linear-gradient(135deg, #fef08a 0%, #facc15 50%, #ca8a04 100%)',
                            border: '1px solid #b45309'
                          }}
                        >
                          <div className="h-[2px] opacity-25" style={{ backgroundColor: '#78350f' }} />
                          <div className="h-[2px] opacity-25" style={{ backgroundColor: '#78350f' }} />
                          <div className="h-[2px] opacity-25" style={{ backgroundColor: '#78350f' }} />
                          <div className="h-[2px] opacity-25" style={{ backgroundColor: '#78350f' }} />
                        </div>
                      </div>

                      {/* Right Column: Dynamic Profile Fields */}
                      <div className="flex-1 space-y-1 text-left z-10" style={{ color: '#1e293b' }}>
                        
                        <div className="leading-tight">
                          <span className="font-extrabold text-[8px] block text-slate-500 leading-none">নাম (Name):</span>
                          <span className="font-semibold text-[11px] block text-slate-900 leading-tight">
                            {editedCard.fullNameBn}
                          </span>
                        </div>

                        <div className="leading-tight pt-[1px]">
                          <span className="font-bold text-[7.5px] uppercase tracking-wider block text-slate-500 leading-none">Name:</span>
                          <span className="font-extrabold tracking-tight text-[10px] block text-slate-800 font-mono leading-none pt-[1px]">
                            {editedCard.fullNameEn}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-1 leading-snug pt-[1px]">
                          <div>
                            <span className="font-bold text-[8px] text-slate-500 mr-1">পিতা:</span>
                            <span className="font-semibold text-[10px] text-slate-800">{editedCard.fatherNameBn}</span>
                          </div>
                          <div>
                            <span className="font-bold text-[8px] text-slate-500 mr-1">মাতা:</span>
                            <span className="font-semibold text-[10px] text-slate-800">{editedCard.motherNameBn}</span>
                          </div>
                        </div>
                        
                        <div className="leading-none flex gap-4 pt-[1px]">
                          <div>
                            <span className="font-bold text-[7.5px] text-slate-400 block">জন্ম তারিখ:</span>
                            <span className="font-mono text-[10px] font-extrabold text-slate-800 leading-none block pt-[1px]">
                              {editedCard.dob}
                            </span>
                          </div>
                          <div>
                            <span className="font-bold text-[7.5px] text-slate-400 block">রক্তের গ্রুপ:</span>
                            <span className="font-mono text-[10px] font-extrabold text-rose-600 leading-none block pt-[1px]">
                              {editedCard.bloodGroup}
                            </span>
                          </div>
                        </div>

                        <div className="pt-1.5 mt-1 border-t border-slate-100">
                          <span className="font-bold text-[8px] block text-slate-500 leading-none">এনআইডি নম্বর (NID No):</span> 
                          <span className="font-mono font-black text-sm tracking-widest block pt-[2px]" style={{ color: '#b91c1c' }}>
                            {editedCard.nidNo}
                          </span>
                        </div>

                      </div>
                    </div>

                    {/* Bottom seal credentials */}
                    <div 
                      className="absolute bottom-0 left-0 right-0 px-3 py-1 flex justify-between items-center text-[8.5px] font-bold"
                      style={{ 
                        backgroundColor: '#f0fdf4', 
                        borderTop: '1px solid #cbd5e1',
                        color: '#15803d' 
                      }}
                    >
                      <span>বাংলাদেশ নির্বাচন কমিশন</span>
                      {editedCard.signatureText && (
                        <div className="text-right">
                          <span className="text-[6.5px] text-slate-400 block leading-none -mb-1">ভোটারের স্বাক্ষর</span>
                          <span className="font-serif italic font-black text-[10.5px] select-none text-slate-900" style={{ color: '#0f172a' }}>
                            {editedCard.signatureText}
                          </span>
                        </div>
                      )}
                    </div>

                  </div>

                  {/* BACK SIDE CARD OVERLAY */}
                  <div 
                    ref={backCardRef}
                    className="relative overflow-hidden w-full max-w-[390px] h-[230px] flex flex-col justify-between"
                    style={{
                      border: '3px solid #006a4e',
                      borderBottom: '5px solid #005a3e',
                      borderRadius: '16px',
                      background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #f8fafc 100%)',
                      boxShadow: '0 4px 15px rgba(0,0,0,0.08)'
                    }}
                  >
                    
                    {/* Upper alignment grid */}
                    <div className="p-3 space-y-2 text-left z-10 flex-grow" style={{ color: '#1e293b' }}>
                      <div className="pb-1.5 flex justify-between items-center" style={{ borderBottom: '1.5px solid #e2e8f0' }}>
                        <span className="text-[9.5px] font-black text-slate-500">নির্বাচনী এলাকা ও ঠিকানা তথ্য</span>
                        <span 
                          className="text-[8.5px] font-black px-2 py-0.5 rounded-full flex items-center gap-1"
                          style={{ backgroundColor: '#fee2e2', color: '#991b1b' }}
                        >
                          রক্তের গ্রুপ: {editedCard.bloodGroup}
                        </span>
                      </div>

                      <p className="leading-relaxed text-[10px]" style={{ color: '#334155' }}>
                        <span className="font-extrabold text-[8px] block text-slate-400">ঠিকানা (Address):</span>
                        গ্রাম/রাস্তা: {editedCard.upazila || '--'}, পোস্ট কোড: {editedCard.postCode || '---'} <br />
                        থানা/উপজেলা: {editedCard.upazila || '--'}, জেলা: {editedCard.district}
                      </p>
                      
                      <div className="grid grid-cols-2 gap-2 pt-2 text-[9px] text-slate-400 leading-snug" style={{ borderTop: '1px solid #e2e8f0' }}>
                        <p>মুদ্রণ স্থান: <span className="font-bold text-slate-600">{editedCard.district.split(' ')[0]}</span></p>
                        <p>ইস্যুর তারিখ (Issue Date): <span className="font-bold font-mono text-slate-700">{backIssueDate}</span></p>
                      </div>
                    </div>

                    {/* Industrial Barcode representation for scanners styled cleanly */}
                    <div 
                      className="p-3 flex flex-col items-center justify-center relative font-mono"
                      style={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.9)', 
                        borderTop: '1px solid #cbd5e1' 
                      }}
                    >
                      {/* Generates standard barcode blocks without external network needs */}
                      <div 
                        className="w-full max-w-[310px] h-9 flex justify-between px-1 overflow-hidden relative"
                        style={{ borderBottom: '1px solid #1e293b' }}
                      >
                        {Array.from({ length: 50 }).map((_, i) => (
                          <div 
                            key={i} 
                            style={{ 
                              width: `${(i % 3 === 0 ? 3 : i % 2 === 0 ? 1 : 2.5)}px`, 
                              opacity: i % 8 === 2 ? 0 : 1,
                              backgroundColor: '#0f172a',
                              height: '100%'
                            }}
                          />
                        ))}
                      </div>
                      
                      <div className="flex justify-between w-full max-w-[310px] text-[8px] text-slate-400 mt-1 leading-none">
                        <span>PIN ID: {editedCard.pinNo}</span>
                        <span className="font-bold tracking-tight text-slate-500">
                          REGISTERED BY BANGLADESH ELECTION COMMISSION V.C.
                        </span>
                      </div>
                    </div>

                  </div>

                </div>

                <div className="flex flex-col md:flex-row md:justify-between items-center gap-3 mt-6 pt-4 border-t border-slate-100">
                  <button 
                    onClick={() => setSelectedCard(null)}
                    className="w-full md:w-auto bg-slate-200 hover:bg-slate-300 text-slate-700 px-5 py-2.5 rounded-xl text-xs font-bold transition text-center"
                  >
                    ← নতুন কার্ড খুঁজুন বা তৈরি করুন
                  </button>
                  
                  <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                    <button 
                      onClick={() => handleDownloadSide('front')}
                      disabled={downloadingImg}
                      className="justify-center bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition disabled:opacity-50"
                      id="btn-download-bottom-front"
                    >
                      <Download className="w-3.5 h-3.5" /> সামনের দিক ডাউনলোড
                    </button>
                    
                    <button 
                      onClick={() => handleDownloadSide('back')}
                      disabled={downloadingImg}
                      className="justify-center bg-teal-600 hover:bg-teal-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition disabled:opacity-50"
                      id="btn-download-bottom-back"
                    >
                      <Download className="w-3.5 h-3.5" /> পেছনের দিক ডাউনলোড
                    </button>

                    <button 
                      onClick={() => handleDownloadSide('both')}
                      disabled={downloadingImg}
                      className="justify-center bg-[#009639] hover:bg-emerald-850 text-white font-black px-5 py-2 rounded-xl text-xs flex items-center gap-1.5 transition shadow-md disabled:opacity-50"
                      id="btn-download-bottom-combined"
                    >
                      {downloadingImg ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CreditCard className="w-3.5 h-3.5" strokeWidth={2.5} />
                      )}
                      সম্পূর্ণ ডুপ্লেক্স পিএনজি (HQ 300 DPI)
                    </button>
                  </div>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}

      <ServiceChat serviceId="nid-search" serviceTitle="নাম/ঠিকানা দিয়ে অনুসন্ধান" />
    </div>
  );
}

// 2. ID CARD REPRINT ORDER
export function NidOrder() {
  const profile = getCitizenProfile();
  const [form, setForm] = useState({
    nidNo: profile?.nidNo || '',
    dob: profile?.dob || '',
    reason: 'Lost',
    bKashTrx: '',
    deliveryType: 'Regular'
  });
  const [loading, setLoading] = useState(false);
  const [slip, setSlip] = useState<any>(null);
  const [myOrders, setMyOrders] = useState<ShebaOrder[]>([]);

  // Load active reprint orders from store
  useEffect(() => {
    const orders = getShebaOrders().filter(o => o.serviceId === 'nid-order');
    setMyOrders(orders);
  }, [slip]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nidNo || !form.bKashTrx) {
      alert("অনুগ্রহ করে এনআইডি নম্বর এবং পেমেন্ট TrxID প্রদান করুন।");
      return;
    }
    setLoading(true);

    setTimeout(() => {
      const generatedToken = 'NID-REP-' + Math.floor(100000 + Math.random() * 900000);
      const deliveryLabel = form.deliveryType === 'Urgent' ? 'জরুরি স্মার্ট কার্ড চালানি ডেলিভারী' : 'সাধারণ ডেলিভারী';
      const feeLabel = form.deliveryType === 'Urgent' ? '৫৭৫/- টাকা' : '৩৪৫/- টাকা';
      const reasonLabel = form.reason === 'Lost' ? 'হারানো আইডি কপি' : 'নষ্ট কার্ড প্রতিস্থাপন';

      // Create a persistent transaction in the store
      const order = createShebaOrder({
        id: generatedToken,
        serviceId: 'nid-order',
        title: 'স্মার্ট এনআইডি কার্ড পুনর্মুদ্রণ (Reprint)',
        date: new Date().toLocaleDateString('bn-BD') + ' ' + new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }),
        fees: feeLabel,
        trxId: form.bKashTrx,
        details: {
          nid: form.nidNo,
          dob: form.dob,
          reason: reasonLabel,
          deliveryType: deliveryLabel
        }
      });

      setSlip(order);
      setLoading(false);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-r-lg text-left">
        <h3 className="font-bold text-orange-900 flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-orange-600 animate-pulse" />
          হারানো আইডি কার্ড কপি পুনঃমুদ্রণ (Reprint) স্লিপ ও ট্র্যাকার
        </h3>
        <p className="text-xs text-orange-700 mt-1">
          যদি আপনার অরিজিনাল স্মার্ট এনআইডি কার্ড হারিয়ে যায় বা ফেটে যায়, তবে এই পোর্টালে সরকারি ফি ও চালান TrxID সাবমিট করে নির্বাচন অফিসের অফিসিয়াল ডেলিভারি রিসিভ স্লিপ ডাউনলোড করুন।
        </p>
      </div>

      {!slip ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main order reprint form */}
          <form onSubmit={handleSubmit} className="lg:col-span-2 bg-white p-5 border border-slate-100 shadow-sm rounded-xl space-y-4 text-left">
            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">পুনঃমুদ্রণ চার্জ শীট আবেদন ফর্ম</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">জাতীয় পরিচয়পত্র নম্বর (NID Number) *</label>
                <input 
                  type="text" required maxLength={17} value={form.nidNo}
                  onChange={e => setForm({...form, nidNo: e.target.value.replace(/\D/g, '')})}
                  placeholder="১০ বা ১৭ সংখ্যার এনআইডি লিখুন" 
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">জন্ম তারিখ *</label>
                <input 
                  type="date" required value={form.dob}
                  onChange={e => setForm({...form, dob: e.target.value})}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">আবেদনের ধরণ *</label>
                <select 
                  value={form.reason}
                  onChange={e => setForm({...form, reason: e.target.value})}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="Lost">হারিয়ে গেছে (থানা জিডি বা রশিদ সহ)</option>
                  <option value="Damaged">কার্ড নষ্ট / ক্ষতিগ্রস্থ বা অস্পষ্ট হয়েছে</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ডেলিভারির ধরন ও আবেদন ফি *</label>
                <select 
                  value={form.deliveryType}
                  onChange={e => setForm({...form, deliveryType: e.target.value})}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="Regular">সাধারণ (৩ কার্যদিবস - সরকারি ফি ৩৪৫/- টাকা)</option>
                  <option value="Urgent">জরুরি স্মার্ট কার্ড চালানি ডেলিভারী ( সরকারি ফি ৫৭৫/- টাকা)</option>
                </select>
              </div>
            </div>

            <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg">
              <h4 className="text-xs font-bold text-slate-800 mb-2">চালান পেমেন্ট নির্দেশিকা (বিকাশ/নগদ):</h4>
              <p className="text-[11px] text-slate-600">
                বিকাশ বা নগদ অ্যাপের "সরকারি ফি" মেনুতে গিয়ে <span className="font-bold text-slate-850">NID Service</span> সিলেক্ট করে আপনার এনআইডি ও জন্ম তারিখ দিয়ে সংশ্লিষ্ট ফি পে করুন। সফল পেমেন্টের পর প্রাপ্ত <span className="font-bold text-slate-850">TrxID</span> নিচে এন্টার করুন।
              </p>
              <div className="mt-3">
                <label className="block text-xs font-bold text-red-650 mb-1">কনফার্মেশন পেমেন্ট TrxID *</label>
                <input 
                  type="text" required value={form.bKashTrx}
                  onChange={e => setForm({...form, bKashTrx: e.target.value.toUpperCase()})}
                  placeholder="উদা: 8N29MKS92A" 
                  className="w-full max-w-sm border border-red-300 bg-red-50/50 rounded-lg p-2 text-xs focus:ring-1 focus:ring-rose-500 focus:outline-none font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button 
                type="submit" disabled={loading}
                className="bg-emerald-600 hover:bg-[#009639] text-white font-bold py-2 px-6 rounded-lg text-xs md:text-sm shadow transition flex items-center gap-1.5"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    আবেদন স্লিপ প্রস্তুত হচ্ছে...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    পুনঃমুদ্রণ অর্ডার জমা দিন
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Sided Application ledger */}
          <div className="bg-white p-5 border border-slate-100 shadow-sm rounded-xl space-y-4 text-left">
            <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-wider">আপনার পূর্ববর্তী আবেদনসমূহ ({myOrders.length})</h4>
            {myOrders.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <AlertCircle className="w-8 h-8 mx-auto text-slate-200 mb-1" />
                <p className="text-[11px]">কোনো পুনঃমুদ্রণ আবেদন পাওয়া যায়নি।</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {myOrders.map((ord, idx) => (
                  <div key={idx} className="border rounded-xl p-3 bg-slate-50 relative space-y-1 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="font-mono text-[10px] text-indigo-650 font-bold">{ord.id}</span>
                      <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded-full">{ord.status}</span>
                    </div>
                    <p className="font-bold text-slate-800">NID: {ord.details?.nid}</p>
                    <p className="text-slate-500">কারণ: {ord.details?.reason} ({ord.fees})</p>
                    <button 
                      onClick={() => setSlip(ord)}
                      className="text-[9.5px] text-emerald-700 font-extrabold hover:underline block pt-1 flex items-center gap-0.5"
                    >
                      💳 রিসিভ স্লিপ ও ট্র্যাকার দেখুন →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white p-6 border border-slate-200 rounded-3xl shadow-xl max-w-lg mx-auto space-y-5 text-left animate-fade-in font-sans">
          <div className="text-center border-b pb-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" strokeWidth={3} />
            <h3 className="text-base font-black text-slate-800 mt-2">আবেদন স্লিপ জেনারেট সম্পন্ন</h3>
            <p className="text-xs text-slate-500 font-medium">আপনার পুনঃমুদ্রণের রিসিভ স্লিপটি সংগ্রহ করে রাখুন।</p>
          </div>

          {/* Stepper tracker */}
          <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl">
            <span className="text-[9.5px] font-bold text-emerald-800 uppercase block mb-3 text-center tracking-widest">ডেলিভারি ট্র্যাকিং স্ট্যাটাস</span>
            
            <div className="flex items-center justify-between relative px-2">
              <div className="absolute top-3 left-6 right-6 h-1 bg-slate-200 -z-10" />
              <div className="absolute top-3 left-6 w-1/3 h-1 bg-emerald-500 -z-10" />
              
              <div className="flex flex-col items-center">
                <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs font-mono">✓</div>
                <span className="text-[9px] mt-1 font-bold text-slate-850">পেমেন্ট ভেরিফাইড</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xs font-mono animate-pulse">২</div>
                <span className="text-[9px] mt-1 font-bold text-emerald-800 font-sans">অফিসিয়াল চালানি ডেস্ক</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center font-bold text-xs font-mono">৩</div>
                <span className="text-[9px] mt-1 text-slate-400 font-sans">মুদ্রণ শাখা</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center font-bold text-xs font-mono">৪</div>
                <span className="text-[9px] mt-1 text-slate-400 font-sans">ডেলিভারি</span>
              </div>
            </div>
          </div>

          <div className="border border-dashed border-slate-300 rounded-2xl p-5 bg-slate-50 font-mono text-[11px] leading-relaxed text-slate-700 space-y-2 print-section bg-white">
            <div className="text-center font-sans font-black text-xs pb-3 border-b border-dashed border-slate-200 flex flex-col items-center gap-1">
              <span className="text-emerald-700">গণপ্রজাতন্ত্রী বাংলাদেশ সরকার</span>
              <span className="text-[10px] text-slate-500 font-normal">বাংলাদেশ নির্বাচন কমিশন সচিবালয় - মুদ্রণ শাখা</span>
            </div>
            
            <div className="flex justify-between pt-1"><span>টোকেন ট্র্যাকিং আইডি:</span> <span className="font-extrabold text-emerald-800">{slip.id}</span></div>
            <div className="flex justify-between"><span>আবেদনকারীর এনআইডি:</span> <span className="font-extrabold text-slate-900">{slip.details?.nid}</span></div>
            <div className="flex justify-between"><span>জন্ম তারিখ:</span> <span className="font-semibold">{slip.details?.dob}</span></div>
            <div className="flex justify-between"><span>আবেদনের কারণ:</span> <span>{slip.details?.reason}</span></div>
            <div className="flex justify-between"><span>সরকারি চালান ফি:</span> <span className="font-extrabold text-slate-755">{slip.fees}</span></div>
            <div className="flex justify-between"><span>TrxID নম্বর:</span> <span className="font-extrabold text-[#b12224]">{slip.trxId}</span></div>
            <div className="flex justify-between"><span>ডেলিভারির ধরন:</span> <span className="font-extrabold text-slate-900 font-sans text-[10px]">{slip.details?.deliveryType}</span></div>
            <div className="flex justify-between"><span>অর্ডার জমা সময়:</span> <span>{slip.date}</span></div>
            
            <div className="pt-3 border-t border-dashed text-[9.5px] font-sans text-slate-500 text-center leading-normal">
              রিসিপ্ট কপিটি প্রিন্ট করে আপনার নিকটস্থ নির্বাচন থানা কার্যলয়ে যোগাযোগ করুন।
            </div>
          </div>

          <div className="flex justify-center gap-3">
            <button 
              onClick={() => window.print()}
              className="bg-emerald-600 text-white px-5 py-2 rounded-lg text-xs font-bold hover:bg-emerald-700 transition flex items-center gap-1.5 shadow"
            >
              <Printer className="w-4 h-4" /> স্লিপ প্রিন্ট করুন
            </button>
            <button 
              onClick={() => setSlip(null)}
              className="bg-slate-200 text-slate-800 px-5 py-2 rounded-lg text-xs font-bold hover:bg-slate-300 transition"
            >
              নতুন আবেদন করুন
            </button>
          </div>
        </div>
      )}
      <ServiceChat serviceId="nid-order" serviceTitle="আইডি কার্ড অর্ডার" />
    </div>
  );
}


// 4. NID CARD CORRECTION HELPER
export function NidCorrection() {
  const [corField, setCorField] = useState('nameBn');
  const [docList, setDocList] = useState<string[]>([]);
  const [form, setForm] = useState({ nid: '', proposedChange: '', attachmentName: '' });
  const [step, setStep] = useState(1);

  const handleFieldChange = (field: string) => {
    setCorField(field);
    const docs: Record<string, string[]> = {
      nameBn: ['বিজেএসসি/এসএসসি পরীক্ষার সনদ', 'অনলাইন ডিজিটাল জন্ম নিবন্ধন', 'পাসপোর্ট কপি', 'পিতা/মাতার রেজিস্টার্ড এনআইডি কার্ড'],
      dob: ['মেডিকেল বোর্ড রিপোর্ট', 'মাধ্যমিক সার্টিফিকেট বা সমমান পরীক্ষার বোর্ড এডমিট/মার্কশিট', 'অনলাইন ভেরিফাইড জন্ম সনদ', 'পাসপোর্ট অব বাংলাদেশ'],
      blood: ['অনুমোদিত মেডিকেল সাইন ল্যাব রক্ত পরীক্ষার ইমিউনোলজি রিপোর্ট', 'সরকারি বা রেজিস্টার্ড বেসরকারি ক্লিনিকের ব্লাড টেস্ট স্লিপ'],
      parentName: ['পিতা বা মাতার মূল এনআইডি কপি', 'ভাই বা বোনের এনআইডি কার্ড', 'পিতা-মাতার বিয়ের নিকাহনামা/কাবিননামা', 'আবেদনকারীর শিক্ষাগত যোগ্যতা সার্টিফিকেট'],
      address: ['জমির খতিয়ান বা ক্রয় দলিল', 'বিদ্যুৎ/গ্যাস/পানি বিলের রিসিভ কপি', 'চেয়ারম্যান/কাউন্সিলর নাগরিকত্ব সনদপত্র (ইউপি)']
    };
    setDocList(docs[field] || []);
  };

  React.useEffect(() => {
    handleFieldChange('nameBn');
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-sky-50 border-l-4 border-sky-500 p-4 rounded-r-lg">
        <h3 className="font-bold text-sky-900 flex items-center gap-2">
          <RefreshCw className="w-5 h-5 text-sky-600" />
          এনআইডি কার্ড সংশোধন ও সংশোধনী ডকুমেন্টস হেল্পার
        </h3>
        <p className="text-xs text-sky-700 mt-1">
          সংশোধন ক্যাটাগরি সিলেক্ট করুন। নির্বাচন কমিশন অনুমোদিত সঠিক প্রয়োজনীয় দলিলের তালিকা দেখে আপনার আবেদন জমা ও অগ্রগতি রিসিভ করুন।
        </p>
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4">
        {step === 1 ? (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">কোন তথ্যটি সংশোধন করতে চান? *</label>
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
                {[
                  { id: 'nameBn', label: 'নাম (বাংলা/ইংরেজী)' },
                  { id: 'dob', label: 'জন্ম তারিখ' },
                  { id: 'blood', label: 'রক্তের গ্রুপ' },
                  { id: 'parentName', label: 'পিতা বা মাতার নাম' },
                  { id: 'address', label: 'ঠিকানা পরিবর্তন' }
                ].map(item => (
                  <button
                    key={item.id} type="button"
                    onClick={() => handleFieldChange(item.id)}
                    className={`p-2 rounded-lg text-xs font-semibold text-center border transition ${
                      corField === item.id 
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800' 
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
              <h4 className="text-xs font-bold text-indigo-900 mb-2 flex items-center gap-1">
                <FileText className="w-4 h-4 text-indigo-700" />
                সংশোধনের জন্য অবশ্যই আপলোডযোগ্য দলিলের তালিকা (১টি নিশ্চিত করুন):
              </h4>
              <ul className="list-disc list-inside space-y-1 text-xs text-indigo-800">
                {docList.map((doc, idx) => (
                  <li key={idx}>{doc}</li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">আপনার এনআইডি নাম্বার *</label>
                <input 
                  type="text" required value={form.nid}
                  onChange={e => setForm({...form, nid: e.target.value})}
                  placeholder="১০/১৭ সংখ্যার আইডি" 
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">চাহিত প্রস্তাবিত সংশোধিত তথ্যটি লিখুন *</label>
                <input 
                  type="text" required value={form.proposedChange}
                  onChange={e => setForm({...form, proposedChange: e.target.value})}
                  placeholder="যেমন: মোঃ আব্দুর রহমান (আগে ছিলো আব্দুর রহমান)" 
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center">
              <span className="block text-xs text-slate-600 mb-2">প্রমাণ দলিল সংযুক্তি (SSC/Birth Certificate/Passport PDF/JPEG)</span>
              <input 
                type="file" id="correction-att" className="hidden"
                onChange={e => setForm({...form, attachmentName: e.target.files?.[0]?.name || ''})}
              />
              <label 
                htmlFor="correction-att"
                className="inline-flex cursor-pointer bg-slate-100 text-slate-700 px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-slate-200 transition"
              >
                ফাইল নির্বাচন করুন
              </label>
              {form.attachmentName && (
                <span className="block text-xs text-emerald-600 font-semibold mt-2">নির্বাচিত: {form.attachmentName}</span>
              )}
            </div>

            <div className="flex justify-end font-semibold">
              <button 
                onClick={() => setStep(2)}
                disabled={!form.nid || !form.proposedChange}
                className="bg-emerald-600 text-white px-5 py-2 rounded-lg text-xs md:text-sm hover:bg-emerald-700 transition"
              >
                পরবর্তী ধাপে যান
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 max-w-md mx-auto text-center py-6">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">সংশোধনের চূড়ান্ত রিসিভ ফর্ম</h3>
            <p className="text-xs text-slate-500">
              আপনার প্রস্তাবিত সংশোধনটি নির্বাচন কমিশনের ডেটাবেসে আপলোড করার জন্য পেন্ডিং অবস্থায় আছে। আপনার টোকেন আইডি ব্যবহার করে পরবর্তীতে চেক করুন।
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-left space-y-1.5 font-mono text-[11px] text-slate-700">
              <p>আবেদন রেফারেন্স ID: <span className="font-bold text-emerald-700">COR-928-{Math.floor(1000 + Math.random() * 9000)}</span></p>
              <p>আইডি নম্বর: <span>{form.nid}</span></p>
              <p>সংশোধিত ক্ষেত্র: <span className="font-bold">{corField.toUpperCase()}</span></p>
              <p>নতুন তথ্য প্রস্তাবিত: <span>{form.proposedChange}</span></p>
              <p>যুক্ত কপির স্ট্যাটাস: <span className="text-indigo-600 font-bold">{form.attachmentName ? 'আপলোড সফল' : 'অফলাইন নোটিশ জমা'}</span></p>
            </div>
            <div className="flex gap-2 justify-center">
              <button 
                onClick={() => setStep(1)}
                className="bg-slate-200 text-slate-800 px-4 py-1.5 rounded-lg text-xs font-semibold hover:bg-slate-300"
              >
                এডিট করুন
              </button>
              <button 
                onClick={() => { setForm({ nid: '', proposedChange: '', attachmentName: '' }); setStep(1); }}
                className="bg-emerald-600 text-white px-4 py-1.5 rounded-lg text-xs font-semibold hover:bg-emerald-700"
              >
                নতুন আবেদন
              </button>
            </div>
          </div>
        )}
      </div>

      <ServiceChat serviceId="nid-correction" serviceTitle="NID কার্ড সংশোধন" />
    </div>
  );
}

// 5. NID PORTAL PASS SETUP (ONLINE REGISTRATION WALLET WALKTHROUGH)
export function NidPassword() {
  const [activeStep, setActiveStep] = useState(1);
  const [nidInput, setNidInput] = useState('');
  const [dob, setDob] = useState('');
  const [hasOtp, setHasOtp] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [faceVerified, setFaceVerified] = useState(false);
  const [secDone, setSecDone] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const startCamera = async () => {
    try {
      setCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.warn("Camera standard fetch failed or not accepted. Using gorgeous scanner placeholder.");
    }
  };

  const handleFaceScan = () => {
    // Simulate Face Scanning 
    setTimeout(() => {
      setFaceVerified(true);
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
      setCameraActive(false);
    }, 2500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-purple-50 border-l-4 border-purple-500 p-4 rounded-r-lg">
        <h3 className="font-bold text-purple-900 flex items-center gap-2">
          <Key className="w-5 h-5 text-purple-600" />
          এনআইডি পোর্টাল অ্যাকাউন্ট ও পাসওয়ার্ড সেটআপ
        </h3>
        <p className="text-xs text-purple-700 mt-1">
          NID Wallet ফেস ভেরিফিকেশন এবং nidw পোর্টালে অনলাইন পাসওয়ার্ড অ্যাকাউন্ট রেজিস্টার করতে নিচের ৪টি ধাপ সম্পন্ন করুন।
        </p>
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4">
        {/* Step Indicators */}
        <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg">
          {[
            { step: 1, label: '১. তথ্য সাবমিট' },
            { step: 2, label: '২. ওটিপি ও মোবাইল' },
            { step: 3, label: '৩. ফেস স্ক্যান' },
            { step: 4, label: '৪. পাসওয়ার্ড সেট' }
          ].map((item) => (
            <div 
              key={item.step}
              className={`text-[9px] md:text-xs font-bold px-1.5 md:px-2.5 py-1 rounded transition-colors ${
                activeStep === item.step 
                  ? 'bg-purple-600 text-white' 
                  : activeStep > item.step 
                    ? 'bg-purple-100 text-purple-800' 
                    : 'text-slate-400 bg-transparent'
              }`}
            >
              {item.label}
            </div>
          ))}
        </div>

        {/* STEP 1: Form NID Info */}
        {activeStep === 1 && (
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-800">ধাপ ১: স্লিপ বা এনআইডি তথ্য ভেরিফাই করুন</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">জাতীয় পরিচয়পত্র / স্লিপ নম্বর *</label>
                <input 
                  type="text" required value={nidInput}
                  onChange={e => setNidInput(e.target.value)}
                  placeholder="১০/১৭ সংখ্যার আইডি বা স্লিপ নং"
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-purple-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">জন্ম তারিখ *</label>
                <input 
                  type="date" required value={dob}
                  onChange={e => setDob(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-purple-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button 
                onClick={() => setActiveStep(2)}
                disabled={!nidInput || !dob}
                className="bg-purple-600 text-white text-xs font-semibold px-4 py-2 rounded-lg hover:bg-purple-700 transition"
              >
                দাখিল করুন
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Mobile OTP */}
        {activeStep === 2 && (
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-800">ধাপ ২: ভোটার তালিকায় নিবন্ধিত নাম্বারে ওটিপি লিখুন</h4>
            <p className="text-[11px] text-slate-600">
              আপনার তথ্যের সাথে নিবন্ধিত মোবাইল ৪১*-*-*-২৯ নম্বরে ৬ সংখ্যার ওটিপি (OTP) পাঠানো হয়েছে।
            </p>
            <div className="max-w-xs space-y-2">
              <label className="block text-xs font-semibold text-slate-700">সিকিউরিটি পিন কোড (ওটিপি) *</label>
              <div className="flex gap-2">
                <input 
                  type="text" maxLength={6} value={otpCode}
                  onChange={e => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="৬ ডিজিটের ওটিপি লিখুন" 
                  className="flex-1 border border-slate-300 rounded-lg p-2 text-xs text-center font-bold tracking-widest focus:ring-1 focus:ring-purple-500 bg-slate-50"
                />
                <button 
                  onClick={() => setOtpCode('829103')}
                  className="bg-slate-100 text-slate-700 px-2 rounded-lg text-[10px] font-semibold border hover:bg-slate-200"
                >
                  কোড দেখান
                </button>
              </div>
            </div>
            <div className="flex justify-between pt-2">
              <button onClick={() => setActiveStep(1)} className="bg-slate-200 text-slate-800 text-xs px-3 py-1.5 rounded-lg">পূর্ববর্তী</button>
              <button 
                onClick={() => { setActiveStep(3); startCamera(); }}
                disabled={otpCode.length < 5}
                className="bg-purple-600 text-white text-xs font-semibold px-4 py-1.5 rounded-lg hover:bg-purple-700 transition"
              >
                ওটিপি নিশ্চিত করুন
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Face scan */}
        {activeStep === 3 && (
          <div className="space-y-4 text-center py-2">
            <h4 className="text-xs font-bold text-slate-800 text-left">ধাপ ৩: NID Wallet ফেস ভেরিফিকেশন (বায়োমেট্রিক স্ক্যান)</h4>
            
            {/* Camera Feed Simulator */}
            <div className="w-52 h-52 mx-auto rounded-full border-4 border-purple-500 overflow-hidden bg-black relative flex items-center justify-center">
              {faceVerified ? (
                <div className="bg-green-600 text-white w-full h-full flex flex-col items-center justify-center p-4">
                  <CheckCircle2 className="w-12 h-12 mb-2" />
                  <span className="text-xs font-bold">ফেস ম্যাচ সম্পন্ন!</span>
                </div>
              ) : cameraActive ? (
                <>
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover scale-x-[-1]" />
                  <div className="absolute top-0 bottom-0 left-0 right-0 border-2 border-red-500 rounded-full animate-ping pointer-events-none" />
                  <button 
                    onClick={handleFaceScan}
                    className="absolute bottom-2 bg-purple-600 text-white text-[10px] uppercase font-bold py-1 px-3 rounded shadow hover:bg-purple-700"
                  >
                    স্ক্যান করুন
                  </button>
                </>
              ) : (
                <div className="p-4 text-center text-slate-400">
                  <Camera className="w-10 h-10 mx-auto mb-2 text-slate-600 animate-pulse" />
                  <span className="text-[10px] block">ক্যামেরা ফিড লোড হচ্ছে অথবা ডেমো স্ক্যান করুন।</span>
                  <button 
                    onClick={() => { setFaceVerified(true); }}
                    className="mt-3 bg-purple-600 text-white text-[9px] font-bold py-1 px-2.5 rounded"
                  >
                    ডেমো ফেস স্ক্যান করুন
                  </button>
                </div>
              )}
            </div>

            <p className="text-[11px] text-slate-500">
              {faceVerified 
                ? 'আইডেন্টিটি যাচাই সফল হয়েছে। অনুগ্রহ করে শেষ ধাপে পাসওয়ার্ড সেট করুন।' 
                : 'আপনার চোখের পলক ফেলুন এবং ক্যামেরা ওভালের মাঝে আপনার মুখমণ্ডল সোজা রাখুন।'}
            </p>

            <div className="flex justify-between pt-2">
              <button onClick={() => setActiveStep(2)} className="bg-slate-200 text-slate-800 text-xs px-3 py-1.5 rounded-lg">পূর্ববর্তী</button>
              <button 
                onClick={() => setActiveStep(4)}
                disabled={!faceVerified}
                className="bg-purple-600 text-white text-xs font-semibold px-4 py-1.5 rounded-lg hover:bg-purple-700 transition"
              >
                পরবর্তী ধাপে যান
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Password set */}
        {activeStep === 4 && (
          <div className="space-y-4 max-w-sm mx-auto">
            <h4 className="text-xs font-bold text-slate-800">ধাপ ৪: নতুন পোর্টাল পাসওয়ার্ড সেট করুন</h4>
            <div className="space-y-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">অনলাইন ইউজারনেম</label>
                <input type="text" disabled value={nidInput} className="w-full bg-slate-100 border rounded-lg p-2 text-xs font-bold text-slate-700" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-650 mb-1">পাসওয়ার্ড এন্টার করুন *</label>
                <input type="password" placeholder="গোপন পাসওয়ার্ড লিখুন" className="w-full border rounded-lg p-2 text-xs focus:ring-1 focus:ring-purple-500" />
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button onClick={() => setActiveStep(3)} className="bg-slate-200 text-slate-800 text-xs px-3 py-1.5 rounded-lg">পূর্ববর্তী</button>
              <button 
                onClick={() => setSecDone(true)}
                className="bg-emerald-600 text-white text-xs font-semibold px-4 py-1.5 rounded-lg hover:bg-emerald-700 transition"
              >
                পাসওয়ার্ড নিশ্চিত করুন
              </button>
            </div>

            {secDone && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-center space-y-1 mt-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <h5 className="text-xs font-bold text-emerald-800">রজিস্ট্রেশন সফলভাবে সম্পন্ন!</h5>
                <p className="text-[10px] text-emerald-600">আপনার NID অনলাইন পোর্টাল অ্যাকাউন্ট এখন সুরক্ষিত এবং সচল করা হয়েছে।</p>
              </div>
            )}
          </div>
        )}
      </div>

      <ServiceChat serviceId="nid-password" serviceTitle="এনআইডির ইউজার পাস সেট" />
    </div>
  );
}

// 11. Certified Signature Copy Order slip
export function SignCopy() {
  const [form, setForm] = useState({ fullName: '', nid: '', purpose: 'bankLoan', urgency: 'Regular' });
  const [ordered, setOrdered] = useState<any>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName || !form.nid) return;
    setOrdered({
      orderNo: 'SIG-' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleDateString('bn-BD'),
      fullName: form.fullName,
      nid: form.nid,
      fee: form.urgency === 'Urgent' ? '১৫০/- টাকা' : '৫০/- টাকা',
      purpose: form.purpose === 'bankLoan' ? 'ব্যাংক লোন ফাইল মঞ্জুরী' : form.purpose === 'passport' ? 'পাসপোর্ট সংক্রান্ত জটিলতা সংশোধন' : 'ভূমি খতিয়ান প্রমাণিকরণ',
      urgency: form.urgency === 'Urgent' ? 'জরুরি (২৪ ঘণ্টা)' : 'সাধারণ (৩ কার্যদিবস)'
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 rounded-r-lg">
        <h3 className="font-bold text-indigo-900 flex items-center gap-2">
          <Signature className="w-5 h-5 text-indigo-600" />
          এনআইডি অরিজিনাল সাইন কপি অর্ডার স্লিপ
        </h3>
        <p className="text-xs text-indigo-700 mt-1">
          দলিল যাচাইপত্র বা পাসপোর্ট সংক্রান্ত যেকোনো কাজে নির্বাচন অফিসের এনআইডি উইং কর্তৃক রেজিস্টারকৃত ভোটার মূল সিগনেচার শিট (সাইন কপি) অর্ডার করার স্লিপ জেনারেটর।
        </p>
      </div>

      {!ordered ? (
        <form onSubmit={handleSubmit} className="bg-white p-5 border border-slate-100 rounded-xl space-y-4 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">ভোটারের পূর্ণ নাম *</label>
              <input 
                type="text" required value={form.fullName}
                onChange={e => setForm({...form, fullName: e.target.value})}
                placeholder="নাম লিখুন"
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">ভোটারের আইডি নম্বর (NID) *</label>
              <input 
                type="text" required value={form.nid}
                onChange={e => setForm({...form, nid: e.target.value})}
                placeholder="১০/১৭ সংখ্যার আইডি লিখুন"
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">সাইন কপির ব্যবহারের উদ্দেশ্য *</label>
              <select 
                value={form.purpose}
                onChange={e => setForm({...form, purpose: e.target.value})}
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="bankLoan">ব্যাংক লোন অনুমোদন</option>
                <option value="passport">পাসপোর্ট সংশোধন বা অমিল নিরূপণ</option>
                <option value="landVerification">ভূমি ও দলিল রেজিস্ট্রি যাচাই</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">ডেলিভারির ধরন ও আবেদন ফি *</label>
              <select 
                value={form.urgency}
                onChange={e => setForm({...form, urgency: e.target.value})}
                className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="Regular">সাধারণ (৩ কার্যদিবস - আবেদন ফি ৫০ টাকা)</option>
                <option value="Urgent">জরুরি (২৪ ঘণ্টা - আবেদন ফি ১৫০ টাকা)</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" className="bg-emerald-600 text-white font-semibold py-2 px-6 rounded-lg text-xs hover:bg-emerald-700 transition">
              অর্ডার সাবমিট করুন
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-xl max-w-sm mx-auto space-y-4 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
          <h4 className="text-sm font-bold text-slate-800">সাইন কপি পেমেন্ট রশিদ ও চালান স্লিপ</h4>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-left font-mono text-[11px] leading-relaxed text-slate-700 space-y-1 print-section bg-white">
            <p className="border-b pb-1 font-bold text-center">বাংলাদেশ নির্বাচন কমিশন শাখা কার্যালয়</p>
            <p>অর্ডার নম্বর: <span className="font-bold text-emerald-700">{ordered.orderNo}</span></p>
            <p>স্বাক্ষরকারীর নাম: <span className="font-bold">{ordered.fullName}</span></p>
            <p>এনআইডি নম্বর: <span>{ordered.nid}</span></p>
            <p>ব্যবহারের উদ্দেশ্য: <span>{ordered.purpose}</span></p>
            <p>প্রক্রিয়াকরণ স্পীড: <span>{ordered.urgency}</span></p>
            <p>চালান ফি: <span className="font-bold text-slate-900">{ordered.fee}</span></p>
            <p>তারিখ: <span>{ordered.date}</span></p>
          </div>
          <div className="flex gap-2 justify-center">
            <button onClick={() => window.print()} className="bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs hover:bg-emerald-700 flex items-center gap-1">
              <Printer className="w-3.5 h-3.5" /> প্রিন্ট স্লিপ
            </button>
            <button onClick={() => setOrdered(null)} className="bg-slate-200 text-slate-800 px-3 py-1.5 rounded-lg text-xs">নতুন রিকোয়েস্ট</button>
          </div>
        </div>
      )}

      <ServiceChat serviceId="sign-copy" serviceTitle="সাইন কপি অর্ডার" />
    </div>
  );
}
