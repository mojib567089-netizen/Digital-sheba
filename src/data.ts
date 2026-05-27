export interface ServiceItem {
  id: string;
  titleBengali: string;
  titleEnglish: string;
  descriptionBengali: string;
  descriptionEnglish: string;
  iconIndex: number;
  officialUrl?: string;
  officialPortalName?: string;
  fee?: number; // Fee in BDT, 0 or undefined means free
}

export const servicesData: ServiceItem[] = [
  {
    id: "nid-search",
    titleBengali: "নাম ঠিকানা দিয়ে এন আইডি",
    titleEnglish: "NID Search by Name/Address",
    descriptionBengali: "নাম, পিতা-মাতার নাম এবং ঠিকানা দিয়ে এনআইডি কার্ড অনুসন্ধান এবং মক কপি তৈরি করুন।",
    descriptionEnglish: "Search and recover NID using name, parents' details, and address with mock PDF generation.",
    iconIndex: 1,
    officialUrl: "https://services.nidw.gov.bd/nid-pub/",
    officialPortalName: "স্মার্ট এনআইডি (services.nidw.gov.bd)",
    fee: 50
  },
  {
    id: "nid-order",
    titleBengali: "আইডি কার্ড অর্ডার",
    titleEnglish: "Duplicate ID Card Order",
    descriptionBengali: "হারানো বা নষ্ট হওয়া এনআইডি কার্ড পুনর্মুদ্রণ (Reprint) করার জন্য আবেদন ফর্ম এবং স্লিপ জেনারেটর।",
    descriptionEnglish: "Apply for a duplicate NID reprint and obtain an instantly generated print slip.",
    iconIndex: 2,
    officialUrl: "https://services.nidw.gov.bd/nid-pub/",
    officialPortalName: "স্মার্ট এনআইডি (services.nidw.gov.bd)",
    fee: 100
  },
  {
    id: "sim-check",
    titleBengali: "IMI & NID To all number",
    titleEnglish: "NID Subscriber Check & IMEI",
    descriptionBengali: "এনআইডি দিয়ে কতটি সিম নিবন্ধিত তা পরীক্ষা করুন এবং মোবাইলের IMEI ভেরিফিকেশন করুন।",
    descriptionEnglish: "Check list of registered SIM cards against your NID card or verify mobile IMEI number.",
    iconIndex: 3,
    fee: 20
  },
  {
    id: "nid-correction",
    titleBengali: "NID কার্ড সংশোধন",
    titleEnglish: "NID Correction Helper",
    descriptionBengali: "এনআইডিতে নাম, বয়স, রক্তের গ্রুপ ও ঠিকানা সংশোধনের আবেদন পোর্টালে জমা দিন এবং ডকুমেন্টস চেক করুন।",
    descriptionEnglish: "Set up NID amendment details, check mandatory documents, and preview correction slip.",
    iconIndex: 4,
    officialUrl: "https://services.nidw.gov.bd/nid-pub/claim-account",
    officialPortalName: "এনআইডি পোর্টাল (Claim Account)",
    fee: 200
  },
  {
    id: "nid-password",
    titleBengali: "এনআইডির ইউজার পাস সেট",
    titleEnglish: "NID Portal Pass Setup",
    descriptionBengali: "NID Wallet ফেস ভেরিফিকেশন এবং nidw পোর্টালে অনলাইন পাসওয়ার্ড অ্যাকাউন্ট খোলার পদ্ধতি ও সিমুলেশন।",
    descriptionEnglish: "Step-by-step face verification, barcode scan guide, and online NID password setup walkthrough.",
    iconIndex: 5,
    officialUrl: "https://services.nidw.gov.bd/nid-pub/register-account",
    officialPortalName: "এনআইডি রেজিস্ট্রেশন",
    fee: 30
  },
  {
    id: "num-location",
    titleBengali: "নাম্বার টু লোকেশন",
    titleEnglish: "Mobile Number to Operator Info",
    descriptionBengali: "যেকোনো মোবাইল নাম্বারের অপারেটর, ডিভিশন, সিগন্যাল কোয়ালিটি এবং মক ম্যাপ লোকেশন ডিটেকশন।",
    descriptionEnglish: "Identify mobile operators, lookup registration district, cellular signal, and render real-time interactive simulation map.",
    iconIndex: 6,
    fee: 10
  },
  {
    id: "call-sms",
    titleBengali: "কল/SMS লিস্ট",
    titleEnglish: "Call/SMS Log Visualizer",
    descriptionBengali: "মোবাইলের কল হিস্ট্রি এবং এসএমএস ব্যাকআপ ফাইল আপলোড করে চমৎকার গ্রাফিক্যাল রিপোর্ট ও ড্যাশবোর্ড দেখুন।",
    descriptionEnglish: "Paste or generate Call & SMS logs to construct gorgeous graphical charts and interaction analytics.",
    iconIndex: 7,
    fee: 50
  },
  {
    id: "birth-reg",
    titleBengali: "নতুন জন্ম নিবন্ধন",
    titleEnglish: "Birth Registration Tracker & Apply",
    descriptionBengali: "নতুন জন্ম নিবন্ধনের জন্য আবেদন ফর্ম সাবমিশন এবং ১৭ ডিজিটের আইডি দিয়ে অনলাইন স্ট্যাটাস যাচাই।",
    descriptionEnglish: "Submit new birth registration query guidelines or track online certificate status with PDF view.",
    iconIndex: 8,
    officialUrl: "https://bdris.gov.bd/",
    officialPortalName: "জন্ম নিবন্ধন (BDRIS)",
    fee: 30
  },
  {
    id: "bmet-service",
    titleBengali: "BMET এর সেবা",
    titleEnglish: "BMET Candidate Card Search",
    descriptionBengali: "বিদেশে গমনেচ্ছু কর্মীদের BMET স্মার্ট কার্ড, পিডিটি ট্রেনিং এবং ভিসার স্ট্যাটাস ইনস্ট্যান্ট ট্র্যাকিং।",
    descriptionEnglish: "Expatriate database check: find candidate registration, PDT certification, or visa clearance status.",
    iconIndex: 9,
    officialUrl: "http://www.bmet.gov.bd/",
    officialPortalName: "BMET পোর্টাল",
    fee: 50
  },
  {
    id: "tin-service",
    titleBengali: "টিন সেবা",
    titleEnglish: "e-TIN Registration & Verify",
    descriptionBengali: "১২ ডিজিটের নতুন টিআইএন (TIN) সার্টিফিকেট অনলাইন থেকে বের করা এবং সঠিকতা যাচাইকরণ সার্ভিস।",
    descriptionEnglish: "Verify taxpayer identification details and download printable m-TIN certificate drafts.",
    iconIndex: 10,
    officialUrl: "https://secure.incometax.gov.bd/TINHome",
    officialPortalName: "ই-টিন পোর্টাল (e-TIN)",
    fee: 100
  },
  {
    id: "sign-copy",
    titleBengali: "সাইন কপি অর্ডার",
    titleEnglish: "Signature Copy Order Slip",
    descriptionBengali: "নির্বাচন অফিস থেকে এনআইডির সাইন কপি (অফিসিয়াল সিগনেচার শিট) অর্ডারের নিখুঁত সাহায্যকারী রশিদ।",
    descriptionEnglish: "Simulate administrative request and print order slips for certified NID signature sheets.",
    iconIndex: 11,
    fee: 80
  },
  {
    id: "bkash-nagad",
    titleBengali: "নগদ/বিকাশ ইনফো",
    titleEnglish: "MFS Cashback & Cash-out Calc",
    descriptionBengali: "বিকাশ ও নগদের ক্যাশআউট চার্জ সরাসরি তুলনা করুন, লাভজনক রিটেইলার খুঁজুন এবং কোড সংকেত চেক করুন।",
    descriptionEnglish: "Instantly compare cash-out charges (App vs USSD), evaluate merchant cashbacks, and access USSD guides.",
    iconIndex: 12,
    fee: 5
  },
  {
    id: "land-tax",
    titleBengali: "ভূমি উন্নয়ন সার্ভিস",
    titleEnglish: "Land Development Tax Calculator",
    descriptionBengali: "জমির ধরণ (কৃষি/আবাসিক/বাণিজ্যিক) অনুযায়ী বার্ষিক দাখিলা (খাজনা) হিসাব করুন এবং পেমেন্ট রশিদ দেখুন।",
    descriptionEnglish: "Calculate land tax/rent bills by entering decimals or holding numbers, generating digital receipts.",
    iconIndex: 13,
    officialUrl: "https://ldtax.gov.bd/",
    officialPortalName: "ভূমি উন্নয়ন কর (ldtax.gov.bd)",
    fee: 40
  },
  {
    id: "biometrics",
    titleBengali: "বায়োমেট্রিক অর্ডার",
    titleEnglish: "Biometric Matching Status",
    descriptionBengali: "আঙুলের ছাপ ও সিম নিবন্ধনের বায়োমেট্রিক স্ট্যাটাস চেক গাইড এবং ভোটার কার্ডের ফিঙ্গারপ্রিন্ট ট্র্যাকার।",
    descriptionEnglish: "Step-by-step biometric validation guide, fingerprint match check, and sim fingerprint logs status.",
    iconIndex: 14,
    fee: 60
  },
  {
    id: "epassport-status",
    titleBengali: "ই-পাসপোর্ট স্ট্যাটাস চেক",
    titleEnglish: "e-Passport Status Check",
    descriptionBengali: "অ্যাপ্লিকেশন আইডি (OID) দিয়ে আপনার ই-পাসপোর্ট এর বর্তমান স্ট্যাটাস মক চেক করুন এবং তথ্য জানুন।",
    descriptionEnglish: "Simulate e-Passport tracking status using online application ID (OID) or enrollment ID.",
    iconIndex: 15,
    officialUrl: "https://www.epassport.gov.bd/authorization/application-status",
    officialPortalName: "ই-পাসপোর্ট पोर्टल",
    fee: 50
  },
  {
    id: "age-calc",
    titleBengali: "বয়স ক্যালকুলেটর (চাকরির)",
    titleEnglish: "Govt Job Age Calculator",
    descriptionBengali: "সরকারি চাকরির আবেদন কিংবা অন্য কাজের জন্য সঠিক বয়স (দিন, মাস, বছর) নির্নয় করুন অতি সহজে।",
    descriptionEnglish: "Calculate precise age in years, months, and days for government job applications or documents.",
    iconIndex: 16,
    fee: 10
  },
  {
    id: "edu-board",
    titleBengali: "বোর্ড রেজাল্ট (SSC/HSC)",
    titleEnglish: "Education Board Results",
    descriptionBengali: "পিএসসি, জেএসসি, এসএসসি ও এইচএসসি পরীক্ষার মার্কশিট সহ রেজাল্ট এবং স্ট্যাটাস সিমুলেশন দেখুন।",
    descriptionEnglish: "Check mock academic board results (SSC, HSC, JSC, PSC) with graded marksheets generated.",
    iconIndex: 17,
    officialUrl: "http://www.educationboardresults.gov.bd/",
    officialPortalName: "Education Board Results",
    fee: 20
  },
  {
    id: "premium-agent",
    titleBengali: "প্রিমিয়াম এজেন্ট প্যানেল",
    titleEnglish: "Premium Agent Panel",
    descriptionBengali: "আমাদের এজেন্টের সদস্য হয়ে বিশেষ টুলস এবং দ্রুত সার্ভিস সুবিধা গ্রহণ করুন।",
    descriptionEnglish: "Join our premium agent network for special tools and expedited service access.",
    iconIndex: 18,
    fee: 0
  },
  {
    id: "affiliate-shop",
    titleBengali: "ডিজিটাল শপ",
    titleEnglish: "Digital Essential Shop",
    descriptionBengali: "আপনার কাজের প্রয়োজনীয় গ্যাজেট এবং ডিভাইসসমূহ সরাসরি এখানে পার্টনার লিংক থেকে কিনুন।",
    descriptionEnglish: "Buy essential gadgets and devices through our partner links directly here.",
    iconIndex: 19,
    fee: 0
  }
];

export const BANGLADESH_DISTRICTS = [
  "কক্সবাজার (Cox's Bazar)", "কিশোরগঞ্জ (Kishoreganj)", "কুমিল্লা (Cumilla)", "কুড়িগ্রাম (Kurigram)", "কুষ্টিয়া (Kustia)",
  "খাগড়াছড়ি (Khagrachhari)", "খুলনা (Khulna)", "গাইবান্ধা (Gaibandha)", "গাজীপুর (Gazipur)", "গোপালগঞ্জ (Gopalganj)",
  "চট্টগ্রাম (Chattogram)", "চাঁদপুর (Chandpur)", "চাঁপাইনবাবগঞ্জ (Chapainawabganj)", "চুয়াডাঙ্গা (Chuadanga)",
  "জয়পুরহাট (Joypurhat)", "জামালপুর (Jamalpur)", "ঝালকাঠি (Jhalokati)", "ঝিনাইদহ (Jhenaidah)",
  "টাঙ্গাইল (Tangail)", "ঠাকুরগাঁও (Thakurgaon)", "ঢাকা (Dhaka)", "দিনাজপুর (Dinajpur)",
  "নওগাঁ (Naogaon)", "নড়াইল (Narail)", "নরসিংদী (Narsingdi)", "নাটোর (Natore)", "নারায়ণগঞ্জ (Narayanganj)",
  "নীলফামারী (Nilphamari)", "নেত্রকোণা (Netrokona)", "নোয়াখালী (Noakhali)",
  "পাবনা (Pabna)", "পঞ্চগড় (Panchagarh)", "পটুয়াখালী (Patuakhali)", "পিরোজপুর (Pirojpur)",
  "ফরিদপুর (Faridpur)", "ফেনী (Feni)", "বগুড়া (Bogura)", "বরগুনা (Barguna)", "বরিশাল (Barishal)",
  "বাগেরহাট (Bagerhat)", "বান্দরবান (Bandarban)", "ব্রাহ্মণবাড়িয়া (Brahmanbaria)", "ভোলা (Bhola)",
  "মাদারীপুর (Madaripur)", "মানিকগঞ্জ (Manikganj)", "মাগুরা (Magura)", "মুন্সিগঞ্জ (Munshiganj)", "ময়মনসিংহ (Mymensingh)",
  "মৌলভীবাজার (Moulvibazar)", "মেহেরপুর (Meherpur)", "যশোর (Jessore)", "রংপুর (Rangpur)", "রাঙ্গামাটি (Rangamati)",
  "রাজবাড়ী (Rajbari)", "রাজশাহী (Rajshahi)", "লক্ষ্মীপুর (Lakshmipur)", "লালমনিরহাট (Lalmonirhat)",
  "শরীয়তপুর (Shariatpur)", "শেরপুর (Sherpur)", "সাতক্ষীরা (Satkhira)", "সিরাজগঞ্জ (Sirajganj)", "সিলেট (Sylhet)",
  "সুনামগঞ্জ (Sunamganj)", "হবিগঞ্জ (Habiganj)"
];

export const MOCK_CELL_TOWERS = [
  { id: "T1", name: "Dhaka Central Town - DP1", lat: 23.8103, lng: 90.4125, signal: "Excellent (4G/5G)" },
  { id: "T2", name: "Chittagong High Way Tower", lat: 22.3569, lng: 91.7832, signal: "Good (4G)" },
  { id: "T3", name: "Sylhet Tea Garden Loop", lat: 24.8949, lng: 91.8687, signal: "Fair (3G/4G)" },
  { id: "T4", name: "Rajshahi Padma River-Site", lat: 24.3636, lng: 88.6241, signal: "Excellent (4G)" },
  { id: "T5", name: "Barishal Sadar Launch Terminal", lat: 22.7010, lng: 90.3565, signal: "Good (4G)" }
];

export const MFS_CHARGE_LIST = {
  bkash: {
    name: "বিকাশ (bKash)",
    appRate: 17.5, // per 1000
    ussdRate: 18.5, // per 1000
    priNoRate: 14.9, // Send-money rate (free / small flat) and cashout pri-no is 14.90
    merchantCashback: "১২% থেকে ২০% ক্যাশব্যাক অফার ক্যাটাগরি ভিত্তিক",
    ussdCode: "*247#"
  },
  nagad: {
    name: "নগদ (Nagad)",
    appRate: 12.5, // per 1000 (excluding VAT/tax is 12.50, including is 14.9)
    appRateWithVat: 14.9,
    ussdRate: 15.0,
    ussdRateWithVat: 15.0,
    priNoRate: 11.49, // special limits
    merchantCashback: "১০% থেকে ১৫% অফার (মার্চেন্ট পেমেন্ট)",
    ussdCode: "*167#"
  }
};
