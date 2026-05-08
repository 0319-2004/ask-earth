import { askClaudeWithTools, type ChatMessage } from '@/lib/claude-client';
import { NextRequest, NextResponse } from 'next/server';

function validateMessages(body: unknown): ChatMessage[] | null {
  if (typeof body !== 'object' || body === null) return null;

  const { messages } = body as Record<string, unknown>;
  if (!Array.isArray(messages)) return null;
  if (messages.length === 0) return null;

  for (const item of messages) {
    if (typeof item !== 'object' || item === null) return null;
    const { role, content } = item as Record<string, unknown>;
    if (role !== 'user' && role !== 'assistant') return null;
    if (typeof content !== 'string') return null;
  }

  return messages as ChatMessage[];
}

export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON body' },
        { status: 400 }
      );
    }

    const messages = validateMessages(body);
    if (!messages) {
      return NextResponse.json(
        { success: false, error: 'Invalid messages format' },
        { status: 400 }
      );
    }

    const result = await askClaudeWithTools(messages);

    return NextResponse.json({
      success: true,
      answer: result.finalAnswer,
      toolCalls: result.toolCalls,
    });
  } catch (error) {
    console.error('[/api/chat] Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
