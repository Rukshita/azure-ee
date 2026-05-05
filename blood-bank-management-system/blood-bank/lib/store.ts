// lib/store.ts
// In-memory data store — persists for the lifetime of the Node.js process.
// On Azure Free Plan this is perfectly fine for a demo/prototype.

export interface Donor {
  id: string;
  name: string;
  bloodGroup: string;
  age: number;
  phone: string;
  email: string;
  lastDonated: string;
  units: number;
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  bloodGroup: string;
  units: number;
  expiryDate: string;
  addedAt: string;
  location: string;
}

export interface BloodRequest {
  id: string;
  patientName: string;
  bloodGroup: string;
  units: number;
  hospital: string;
  urgency: 'critical' | 'urgent' | 'normal';
  status: 'pending' | 'approved' | 'rejected' | 'fulfilled';
  requestedAt: string;
  notes: string;
}

// ── Seed Data ─────────────────────────────────────────────────────────────────

const donors: Donor[] = [
  {
    id: 'd1',
    name: 'Arjun Krishnamurthy',
    bloodGroup: 'O+',
    age: 28,
    phone: '9876543210',
    email: 'arjun@example.com',
    lastDonated: '2024-10-15',
    units: 2,
    createdAt: '2024-01-10',
  },
  {
    id: 'd2',
    name: 'Priya Sundaram',
    bloodGroup: 'A+',
    age: 34,
    phone: '9123456789',
    email: 'priya@example.com',
    lastDonated: '2024-11-20',
    units: 3,
    createdAt: '2024-02-05',
  },
  {
    id: 'd3',
    name: 'Ravi Shankar',
    bloodGroup: 'B-',
    age: 45,
    phone: '9000011111',
    email: 'ravi@example.com',
    lastDonated: '2025-01-08',
    units: 1,
    createdAt: '2024-03-12',
  },
  {
    id: 'd4',
    name: 'Meena Balaji',
    bloodGroup: 'AB+',
    age: 31,
    phone: '9988776655',
    email: 'meena@example.com',
    lastDonated: '2025-02-14',
    units: 2,
    createdAt: '2024-04-20',
  },
];

const inventory: InventoryItem[] = [
  { id: 'i1', bloodGroup: 'O+',  units: 25, expiryDate: '2025-08-01', addedAt: '2025-05-01', location: 'Unit A' },
  { id: 'i2', bloodGroup: 'A+',  units: 18, expiryDate: '2025-07-15', addedAt: '2025-04-15', location: 'Unit A' },
  { id: 'i3', bloodGroup: 'B+',  units: 12, expiryDate: '2025-08-10', addedAt: '2025-05-02', location: 'Unit B' },
  { id: 'i4', bloodGroup: 'AB+', units: 8,  expiryDate: '2025-07-28', addedAt: '2025-04-28', location: 'Unit B' },
  { id: 'i5', bloodGroup: 'O-',  units: 6,  expiryDate: '2025-07-20', addedAt: '2025-04-20', location: 'Unit C' },
  { id: 'i6', bloodGroup: 'A-',  units: 4,  expiryDate: '2025-08-05', addedAt: '2025-05-03', location: 'Unit C' },
  { id: 'i7', bloodGroup: 'B-',  units: 9,  expiryDate: '2025-09-01', addedAt: '2025-05-01', location: 'Unit D' },
  { id: 'i8', bloodGroup: 'AB-', units: 3,  expiryDate: '2025-07-10', addedAt: '2025-04-10', location: 'Unit D' },
];

const requests: BloodRequest[] = [
  {
    id: 'r1',
    patientName: 'Suresh Patel',
    bloodGroup: 'O+',
    units: 2,
    hospital: 'Apollo Hospital',
    urgency: 'critical',
    status: 'approved',
    requestedAt: '2025-05-01T10:30:00',
    notes: 'Surgery scheduled tomorrow',
  },
  {
    id: 'r2',
    patientName: 'Lakshmi Devi',
    bloodGroup: 'A+',
    units: 1,
    hospital: 'MIOT Hospital',
    urgency: 'urgent',
    status: 'pending',
    requestedAt: '2025-05-03T14:15:00',
    notes: 'Post-accident care',
  },
  {
    id: 'r3',
    patientName: 'Karthik Nair',
    bloodGroup: 'B+',
    units: 3,
    hospital: 'Fortis Hospital',
    urgency: 'normal',
    status: 'fulfilled',
    requestedAt: '2025-04-28T09:00:00',
    notes: '',
  },
];

// ── Store Singleton ────────────────────────────────────────────────────────────

// Using globalThis so the same object survives Next.js hot-reloads in dev
const g = globalThis as typeof globalThis & {
  _bbDonors?: Donor[];
  _bbInventory?: InventoryItem[];
  _bbRequests?: BloodRequest[];
};

if (!g._bbDonors)    g._bbDonors    = donors;
if (!g._bbInventory) g._bbInventory = inventory;
if (!g._bbRequests)  g._bbRequests  = requests;

export const store = {
  donors:    g._bbDonors,
  inventory: g._bbInventory,
  requests:  g._bbRequests,
};

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}
