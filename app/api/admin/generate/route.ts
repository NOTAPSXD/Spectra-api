import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import License from '@/models/License';
import crypto from 'crypto';

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization');
    if (authHeader !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { hwid, note, durationDays } = await req.json();
    
    await dbConnect();

    const key = `SPECTRA-${crypto.randomBytes(4).toString('hex').toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + (parseInt(durationDays) || 30));

    const newLicense = await License.create({
      key,
      hwid: hwid || null,
      note: note || '',
      status: 'active',
      expiresAt,
    });

    return NextResponse.json(newLicense, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to generate key' }, { status: 500 });
  }
}
