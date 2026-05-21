import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import License from '@/models/License';

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get('authorization');
    if (authHeader !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const licenses = await License.find({}).sort({ createdAt: -1 });

    return NextResponse.json(licenses, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch licenses' }, { status: 500 });
  }
}
