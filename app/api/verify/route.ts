import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import License from '@/models/License';

export async function POST(req: Request) {
  try {
    const { key, hwid } = await req.json();

    if (!key || !hwid) {
      return NextResponse.json({ status: 'error', message: 'Missing key or HWID' }, { status: 400 });
    }

    await dbConnect();

    const license = await License.findOne({ key });

    if (!license) {
      return NextResponse.json({ status: 'error', message: 'License key not found' }, { status: 404 });
    }

    // Check expiration
    if (new Date() > new Date(license.expiresAt)) {
      license.status = 'expired';
      await license.save();
      return NextResponse.json({ status: 'expired', message: 'License has expired' }, { status: 200 });
    }

    if (license.status !== 'active') {
      return NextResponse.json({ status: 'inactive', message: `License is ${license.status}` }, { status: 200 });
    }

    if (license.hwid && license.hwid !== hwid) {
      return NextResponse.json({ status: 'mismatch', message: 'Machine ID mismatch' }, { status: 200 });
    }

    // Update last check-in and bind HWID if needed
    license.lastCheckIn = new Date();
    if (!license.hwid) {
      license.hwid = hwid;
    }
    await license.save();

    return NextResponse.json({ status: 'active' }, { status: 200 });
  } catch (error: any) {
    console.error('Verify error:', error);
    return NextResponse.json({ status: 'error', message: 'Server error' }, { status: 500 });
  }
}
