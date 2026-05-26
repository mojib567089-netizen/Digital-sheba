export interface ServiceItem {
  id: string;
  titleBengali: string;
  titleEnglish: string;
  iconIndex: number;
  description: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export interface NidSearchInput {
  fullName: string;
  fatherName: string;
  motherName: string;
  dob: string;
  district: string;
  subDistrict: string;
}

export interface BirthRegInput {
  name: string;
  dob: string;
  fatherName: string;
  motherName: string;
  birthPlace: string;
}

export interface SimLimitInput {
  nidLast4: string;
  mobileNo: string;
}

export interface NumberLocationInput {
  phoneNumber: string;
}

export interface LandTaxInput {
  district: string;
  landType: 'agricultural' | 'residential' | 'commercial';
  areaSize: number; // in decimals/shotok
  holdingNo: string;
  unpaidYears: number;
}
