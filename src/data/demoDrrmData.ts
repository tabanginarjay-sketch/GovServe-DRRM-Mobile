import type {
  CitizenReport,
  DonationRecord,
  EvacuationCenterRecord,
  ReliefClaimItem,
  ReliefProgramItem,
} from '../types/drrm';

/**
 * NOTE: Aligned with https://drrm.govserve.online/citizen terminology.
 * Records tagged `isDemoData: true` are clearly marked sample records pending
 * live GovServe DRRM Citizen Portal API connection.
 */

export const CITIZEN_PROFILE = {
  fullName: 'Ar-jay Tabangin',
  initials: 'AT',
  role: 'Citizen',
  email: 'arjay.tabangin@qc.citizen.ph',
  registeredAddress: 'Mango, Commonwealth',
  registeredBarangay: 'Commonwealth',
  city: 'Quezon City',
  weatherSample: {
    city: 'Quezon City',
    condition: 'Cloudy',
    tempC: 31,
  },
};

export const QC_BARANGAYS: string[] = [
  'Commonwealth',
  'Batasan Hills',
  'Payatas',
  'Fairview',
  'Holy Spirit',
  'Bagong Silangan',
  'Novaliches Proper',
  'Tandang Sora',
  'Diliman',
  'Cubao',
];

export const DEMO_SHELTERS: EvacuationCenterRecord[] = [
  {
    id: 'evac-1',
    name: 'Commonwealth Elementary School Evacuation Center',
    barangay: 'Commonwealth',
    address: 'Commonwealth Ave., Brgy. Commonwealth, Quezon City',
    operatingStatus: 'Open (Demo)',
    facilities: ['Clean Water', 'Medical Desk', 'Child-Friendly Space', 'Charging Station'],
    capacity: null, // Honest: live occupancy not connected
    contact: null, // Honest: direct shelter phone not yet available
    accessibility: 'Ground-floor ramp access (unconfirmed for all rooms)',
    lastUpdated: 'Demo record',
    source: 'QC Social Services & DRRMO (Sample)',
    isDemoData: true,
  },
  {
    id: 'evac-2',
    name: 'Batasan Hills Covered Court Shelter',
    barangay: 'Batasan Hills',
    address: 'San Mateo–Batasan Rd., Brgy. Batasan Hills, Quezon City',
    operatingStatus: 'Standby (Demo)',
    facilities: ['Modular Family Tents', 'Relief Staging Area', 'Barangay Rescue Desk'],
    capacity: null,
    contact: null,
    accessibility: null,
    lastUpdated: 'Demo record',
    source: 'QC Social Services & DRRMO (Sample)',
    isDemoData: true,
  },
  {
    id: 'evac-3',
    name: 'Payatas B Covered Court Evacuation Hub',
    barangay: 'Payatas',
    address: 'Molave St., Brgy. Payatas, Quezon City',
    operatingStatus: 'Status Unconfirmed',
    facilities: ['Covered Court', 'Barangay Assistance Desk'],
    capacity: null,
    contact: null,
    accessibility: null,
    lastUpdated: 'Demo record',
    source: 'QC DRRMO Directory (Sample)',
    isDemoData: true,
  },
];

export const INITIAL_DEMO_REPORTS: CitizenReport[] = [];

export const DEMO_RELIEF_PROGRAMS: ReliefProgramItem[] = [
  {
    id: 'prog-1',
    title: 'QC Family Food & Hygiene Pack',
    barangayScope: 'Brgy. Commonwealth & District 2',
    status: 'Sample Program (Demo)',
    requirements: [
      'Valid Government or Quezon City Citizen ID',
      'Proof of Barangay Residency (when requested by staff)',
      'Confirmed Household Relief Claim Reference',
    ],
    distributionNote:
      'Actual eligibility rules and claim schedules are published by QC DRRMO & Barangay officials via drrm.govserve.online.',
    isDemoData: true,
  },
];

export const INITIAL_DEMO_RELIEF_CLAIMS: ReliefClaimItem[] = [];

export const INITIAL_DEMO_DONATIONS: DonationRecord[] = [];

export const ACCEPTED_DONATION_TYPES = [
  'Bottled Drinking Water',
  'Rice & Ready-to-Eat Canned Goods',
  'Hygiene Kits & Sanitary Supplies',
  'Blankets, Mats & Clean Clothing',
  'First-Aid & Over-the-Counter Medicine',
  'Baby Milk, Diapers & Senior Essentials',
];

export const EMERGENCY_CONTACTS = [
  { name: 'QC Helpline (Emergency & Rescue)', number: '122', category: 'Local Govt', badge: '24/7' },
  { name: 'National Emergency Hotline', number: '911', category: 'National', badge: 'Emergency' },
  { name: 'BFP Quezon City Fire District', number: '(02) 8924-1922', category: 'Fire & Rescue', badge: 'Fire' },
  { name: 'QCPD Police Emergency Desk', number: '(02) 8925-8417', category: 'Police', badge: 'Police' },
  { name: 'QC DRRMO Operations Center', number: '(02) 8927-5914', category: 'DRRMO', badge: 'Rescue' },
  { name: 'Philippine Red Cross QC Chapter', number: '143', category: 'Medical', badge: 'Medical' },
];
