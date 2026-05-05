import { NextRequest, NextResponse } from 'next/server';
import { store, uid } from '@/lib/store';
import type { Donor } from '@/lib/store';

export async function GET() {
  return NextResponse.json(store.donors);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, bloodGroup, age, phone, email, lastDonated, units, location } = body;

    if (!name || !bloodGroup || !age || !phone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const donor: Donor = {
      id: uid(),
      name,
      bloodGroup,
      age: Number(age),
      phone,
      email: email ?? '',
      lastDonated: lastDonated ?? new Date().toISOString().split('T')[0],
      units: Number(units) || 1,
      createdAt: new Date().toISOString().split('T')[0],
    };

    store.donors.unshift(donor);
    return NextResponse.json(donor, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  }
}
