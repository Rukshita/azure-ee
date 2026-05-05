import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET() {
  const totalDonors = store.donors.length;
  const totalUnits = store.inventory.reduce((s, i) => s + i.units, 0);
  const pendingRequests = store.requests.filter(r => r.status === 'pending').length;
  const fulfilledRequests = store.requests.filter(r => r.status === 'fulfilled').length;

  // Blood group breakdown
  const bloodGroupCounts: Record<string, number> = {};
  for (const item of store.inventory) {
    bloodGroupCounts[item.bloodGroup] = (bloodGroupCounts[item.bloodGroup] ?? 0) + item.units;
  }

  // Donor blood group breakdown
  const donorByGroup: Record<string, number> = {};
  for (const d of store.donors) {
    donorByGroup[d.bloodGroup] = (donorByGroup[d.bloodGroup] ?? 0) + 1;
  }

  // Critical requests
  const criticalRequests = store.requests.filter(r => r.urgency === 'critical').length;

  return NextResponse.json({
    totalDonors,
    totalUnits,
    pendingRequests,
    fulfilledRequests,
    criticalRequests,
    bloodGroupCounts,
    donorByGroup,
    totalRequests: store.requests.length,
  });
}
