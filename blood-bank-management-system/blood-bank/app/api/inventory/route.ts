import { NextRequest, NextResponse } from 'next/server';
import { store, uid } from '@/lib/store';
import type { InventoryItem } from '@/lib/store';

export async function GET() {
  return NextResponse.json(store.inventory);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bloodGroup, units, expiryDate, location } = body;

    if (!bloodGroup || !units || !expiryDate) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Check if blood group already exists → update units
    const existing = store.inventory.find(i => i.bloodGroup === bloodGroup);
    if (existing) {
      existing.units += Number(units);
      existing.expiryDate = expiryDate;
      if (location) existing.location = location;
      return NextResponse.json(existing, { status: 200 });
    }

    const item: InventoryItem = {
      id: uid(),
      bloodGroup,
      units: Number(units),
      expiryDate,
      addedAt: new Date().toISOString().split('T')[0],
      location: location ?? 'Unit A',
    };

    store.inventory.push(item);
    return NextResponse.json(item, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  }
}
