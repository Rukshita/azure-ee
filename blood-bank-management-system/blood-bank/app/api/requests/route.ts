import { NextRequest, NextResponse } from 'next/server';
import { store, uid } from '@/lib/store';
import type { BloodRequest } from '@/lib/store';

export async function GET() {
  return NextResponse.json(store.requests);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { patientName, bloodGroup, units, hospital, urgency, notes } = body;

    if (!patientName || !bloodGroup || !units || !hospital) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const request: BloodRequest = {
      id: uid(),
      patientName,
      bloodGroup,
      units: Number(units),
      hospital,
      urgency: urgency ?? 'normal',
      status: 'pending',
      requestedAt: new Date().toISOString(),
      notes: notes ?? '',
    };

    store.requests.unshift(request);
    return NextResponse.json(request, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  }
}
