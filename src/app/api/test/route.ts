import { getTouristSpots } from '@/lib/cms-client';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const spots = await getTouristSpots();
    return NextResponse.json({ success: true, count: spots.length, spots });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
