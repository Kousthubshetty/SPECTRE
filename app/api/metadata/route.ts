import { NextResponse } from 'next/server';
import { readMetadata } from '@/lib/metadata';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const metadata = readMetadata();
    return NextResponse.json(metadata);
  } catch (error) {
    console.error('Failed to read metadata:', error);
    return NextResponse.json({ error: 'Failed to read metadata' }, { status: 500 });
  }
}
