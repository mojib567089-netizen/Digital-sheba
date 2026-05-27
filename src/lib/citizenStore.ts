import { BANGLADESH_DISTRICTS } from '../data';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import { doc, setDoc } from 'firebase/firestore';

export interface CitizenProfile {
  fullNameBn: string;
  fullNameEn: string;
  fatherNameBn: string;
  motherNameBn: string;
  dob: string;
  bloodGroup: string;
  phone: string;
  nidNo: string;
  pinNo: string;
  passportNo: string;
  tinNo: string;
  district: string;
  upazila: string;
  postCode: string;
  holdingNo: string;
  khatianNo: string;
  signatureText: string;
  photoUrl: string; // Base64 or placeholder
  isRegistered: boolean;
}

// Default values for initial load (acting as realistic pre-filled demo but fully editable)
export const DEFAULT_PROFILE: CitizenProfile = {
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
  photoUrl: "", // Defaults to icon or SVG avatar
  isRegistered: false, // Remains false until user saves their REAL profile
};

// Interface for transaction tracking in our administrative ledger
export interface ShebaOrder {
  id: string; // Token ID / Order ID
  serviceId: string; // 'nid-order', 'sign-copy', 'birth-reg', 'nid-correction', 'land-tax'
  title: string;
  status: 'পেন্ডিং (Pending)' | 'অনুমোদিত ও ভেরিফাইড (Approved)' | 'প্রক্রিয়াকরণ (Processing)' | 'ডেলিভারি সম্পন্ন (Delivered)' | 'তদন্তাধীন (Investigating)';
  date: string;
  fees: string;
  trxId: string;
  details: Record<string, any>;
  updates: Array<{ time: string; msg: string }>;
  userId?: string;
}

export function getCitizenProfile(): CitizenProfile {
  try {
    const saved = localStorage.getItem('sheba_citizen_profile');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error("Failed to load citizen profile", e);
  }
  return { ...DEFAULT_PROFILE };
}

export function saveCitizenProfile(profile: CitizenProfile): void {
  try {
    localStorage.setItem('sheba_citizen_profile', JSON.stringify(profile));
    // Also inject/save as a searchable NID card to our local catalog
    saveLocalNIDCard({
      nidNo: profile.nidNo,
      pinNo: profile.pinNo,
      fullNameBn: profile.fullNameBn,
      fullNameEn: profile.fullNameEn,
      fatherNameBn: profile.fatherNameBn,
      motherNameBn: profile.motherNameBn,
      dob: profile.dob,
      bloodGroup: profile.bloodGroup,
      district: profile.district,
      upazila: profile.upazila,
      postCode: profile.postCode,
      photoUrl: profile.photoUrl,
      signatureText: profile.signatureText,
      phone: profile.phone
    });

    // Mirror asynchronously to Firebase Firestore users collection
    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      setDoc(doc(db, 'users', uid), profile)
        .catch(err => handleFirestoreError(err, OperationType.WRITE, `users/${uid}`));
    }
  } catch (e) {
    console.error("Failed to save citizen profile", e);
  }
}

// Catalog of NID cards stored in browser (lets children or parents look up multiple cards)
export interface NIDCardRecord {
  nidNo: string;
  pinNo: string;
  fullNameBn: string;
  fullNameEn: string;
  fatherNameBn: string;
  motherNameBn: string;
  dob: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  postCode: string;
  photoUrl: string;
  signatureText: string;
  phone: string;
}

export function getLocalNIDCards(): NIDCardRecord[] {
  try {
    const saved = localStorage.getItem('sheba_nid_cards_catalog');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {}
  
  // Initially empty or contains default citizen
  const def = DEFAULT_PROFILE;
  return [{
    nidNo: def.nidNo,
    pinNo: def.pinNo,
    fullNameBn: def.fullNameBn,
    fullNameEn: def.fullNameEn,
    fatherNameBn: def.fatherNameBn,
    motherNameBn: def.motherNameBn,
    dob: def.dob,
    bloodGroup: def.bloodGroup,
    district: def.district,
    upazila: def.upazila,
    postCode: def.postCode,
    photoUrl: def.photoUrl,
    signatureText: def.signatureText,
    phone: def.phone
  }];
}

export function saveLocalNIDCard(card: NIDCardRecord): void {
  try {
    const cards = getLocalNIDCards();
    const index = cards.findIndex(c => c.nidNo === card.nidNo);
    if (index >= 0) {
      cards[index] = card; // Update existing
    } else {
      cards.push(card); // Add new
    }
    localStorage.setItem('sheba_nid_cards_catalog', JSON.stringify(cards));

    // Mirror asynchronously to Firebase Firestore nid_cards catalog collection
    if (auth.currentUser) {
      setDoc(doc(db, 'nid_cards', card.nidNo), card)
        .catch(err => handleFirestoreError(err, OperationType.WRITE, `nid_cards/${card.nidNo}`));
    }
  } catch (e) {
    console.error("Failed and omitted saving local NID card", e);
  }
}

// Retrieve active orders submitted in current browser
export function getShebaOrders(): ShebaOrder[] {
  try {
    const saved = localStorage.getItem('sheba_active_orders');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {}
  return [];
}

export function createShebaOrder(order: Omit<ShebaOrder, 'status' | 'updates'>): ShebaOrder {
  const newOrder: ShebaOrder = {
    ...order,
    status: 'পেন্ডিং (Pending)',
    updates: [
      { time: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString('bn-BD'), msg: 'আবেদনপত্র পোর্টালে গ্রহণ করা হয়েছে।' },
      { time: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString('bn-BD'), msg: 'সরকারি পেমেন্ট ফি যাচাইকরণ সম্পন্ন।' }
    ]
  };
  
  try {
    const orders = getShebaOrders();
    orders.unshift(newOrder); // Add to top
    localStorage.setItem('sheba_active_orders', JSON.stringify(orders));

    // Mirror asynchronously to Firebase Firestore orders collection
    if (auth.currentUser) {
      const orderWithUser: ShebaOrder = {
        ...newOrder,
        userId: auth.currentUser.uid
      };
      setDoc(doc(db, 'orders', newOrder.id), orderWithUser)
        .catch(err => handleFirestoreError(err, OperationType.WRITE, `orders/${newOrder.id}`));
    }
  } catch (e) {
    console.error("Failed to save sheba order", e);
  }
  return newOrder;
}

// Help query order status by Token or TrxID
export function trackShebaOrder(query: string): ShebaOrder | null {
  const clean = query.trim().toUpperCase();
  const orders = getShebaOrders();
  const match = orders.find(o => o.id.toUpperCase() === clean || o.trxId.toUpperCase() === clean || (o.details.nid && o.details.nid.toUpperCase() === clean));
  return match || null;
}

export interface GlobalConfig {
  helpline: string;
  tickerNotice: string;
  showTicker: boolean;
  feeMultiplier: number;
  maintenanceMode: boolean;
  adminPassword?: string;
  lockedServiceIds?: string[];
}

export const DEFAULT_CONFIG: GlobalConfig = {
  helpline: "১৬১২২ (16122)",
  tickerNotice: "স্মার্ট ভূমিসেবা পোর্টাল ও স্বয়ংক্রিয় এনআইডি ভেরিফিকেশন পোর্টালে আপনাকে স্বাগতম! যেকোনো তথ্যের জন্য সরাসরি যোগাযোগ করুন ১৬১২২ নাম্বারে।",
  showTicker: true,
  feeMultiplier: 1.0,
  maintenanceMode: false,
  adminPassword: "Samim0172",
  lockedServiceIds: ["premium-agent"]
};

export function getGlobalConfig(): GlobalConfig {
  try {
    const saved = localStorage.getItem('sheba_global_config');
    if (saved) {
      return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
    }
  } catch (e) {}
  return { ...DEFAULT_CONFIG };
}

export function saveGlobalConfig(config: GlobalConfig): void {
  try {
    localStorage.setItem('sheba_global_config', JSON.stringify(config));

    // Mirror asynchronously to Firebase Firestore system settings config
    if (auth.currentUser) {
      setDoc(doc(db, 'system_config', 'settings'), config)
        .catch(err => handleFirestoreError(err, OperationType.WRITE, 'system_config/settings'));
    }
  } catch (e) {
    console.error("Failed to save global config", e);
  }
}

