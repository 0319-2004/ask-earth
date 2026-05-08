import { askClaude } from '@/lib/claude-client';
import { NextResponse } from 'next/server';

export async function GET() {
  const question = 'こんにちは！自己紹介を1文でしてください。';

  try {
    const answer = await askClaude(question);
    return NextResponse.json({ success: true, question, answer });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
