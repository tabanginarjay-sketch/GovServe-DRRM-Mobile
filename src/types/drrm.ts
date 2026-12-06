export type AppTab = 'home' | 'report' | 'services' | 'activity' | 'profile';

export type IncidentCategory =
  | 'flood'
  | 'fire'
  | 'earthquake'
  | 'landslide'
  | 'medical'
  | 'other';

export type ReportStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Verified'
  | 'Assigned to Response Team'
  | 'In Progress'
  | 'Resolved'
  | 'Needs More Information';

export interface ReportTimelineStep {
  status: ReportStatus;
  timestamp: string;
  note: string;
  completed: boolean;
}

export interface CitizenReport {
  id: string;
  referenceCode: string;
  category: IncidentCategory;
  title: string;
  barangay: string;
  locationNote: string;
  assistanceNeeds: string[];
  attachments: Array<{ name: string; previewUrl?: string; kind: 'image' | 'video' }>;
  status: ReportStatus;
  submittedAt: string;
  description: string;
  staffComment?: string;
  timeline: ReportTimelineStep[];
  isDemoData?: boolean;
}

export interface EvacuationCenterRecord {
  id: string;
  name: string;
  barangay: string;
  address: string;
  operatingStatus: 'Open (Demo)' | 'Standby (Demo)' | 'Status Unconfirmed';
  facilities: string[];
  capacity?: { occupied: number; max: number } | null;
  contact?: string | null;
  accessibility?: string | null;
  lastUpdated: string;
  source: string;
  isDemoData: true;
}

export interface ReliefProgramItem {
  id: string;
  title: string;
  barangayScope: string;
  status: 'Sample Program (Demo)';
  requirements: string[];
  distributionNote: string;
  isDemoData: true;
}

export interface ReliefClaimItem {
  id: string;
  code: string;
  kitName: string;
  barangay: string;
  status: 'Pending Verification' | 'Ready for Pickup' | 'Claimed';
  requestedAt: string;
  pickupCenter: string;
  instructions: string;
  isDemoData: true;
}

export interface DonationRecord {
  id: string;
  code: string;
  category: string;
  itemSummary: string;
  dropoffCenter: string;
  status: 'Scheduled' | 'Received' | 'Distributed';
  date: string;
  isDemoData: true;
}

export interface FamilyEmergencyPlan {
  meetingPoint: string;
  alternateMeetingPoint: string;
  primaryContactName: string;
  primaryContactPhone: string;
  medicalNotes: string;
  updatedAt: string;
}

export type ThemePreference = 'light' | 'dark' | 'system';
export type LanguageCode = 'en' | 'fil';
export type TextSizePref = 'normal' | 'large' | 'xl';

export interface AppSettings {
  theme: ThemePreference;
  language: LanguageCode;
  privacy: {
    useRegisteredHomeAddress: boolean;
  };
  accessibility: {
    textSize: TextSizePref;
    reducedMotion: boolean;
    highContrast: boolean;
  };
  hapticsEnabled: boolean;
}
