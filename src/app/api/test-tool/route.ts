import { askClaudeWithTools } from '@/lib/claude-client';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const question = searchParams.get('q') ?? '東京のカフェを教えて';

  try {
    const result = await askClaudeWithTools(question);
    return NextResponse.json({
      success: true,
      question,
      answer: result.finalAnswer,
      toolCalls: result.toolCalls,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
