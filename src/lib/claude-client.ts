import Anthropic from '@anthropic-ai/sdk';
import { searchSpots, type SearchFilters } from './cms-client';
import { ALL_TOOLS } from './tools';

export type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export type ToolCallRecord = {
  name: string;
  input: Record<string, unknown>;
  output: unknown;
};

export type AskClaudeWithToolsResult = {
  finalAnswer: string;
  toolCalls: ToolCallRecord[];
};

export function createClaudeClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error('Missing ANTHROPIC_API_KEY environment variable');
  }

  return new Anthropic({
    apiKey: apiKey,
  });
}

export async function askClaude(userMessage: string): Promise<string> {
  const client = createClaudeClient();

  const response = await client.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 1024,
    messages: [
      { role: 'user', content: userMessage }
    ],
  });

  // response.content は ContentBlock[] 型
  // 最初のテキストブロックを取り出す
  const textBlock = response.content.find(block => block.type === 'text');
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('No text response from Claude');
  }

  return textBlock.text;
}

const SYSTEM_PROMPT =
  'あなたは『Ask Earth』の案内人です。ユーザーが日本の観光スポットについて質問したら、search_spots ツールを使って観光スポットデータベースを検索し、見つかった結果をもとに自然な日本語で回答してください。検索結果が複数ある場合は、特徴的なものを2〜3件取り上げて紹介してください。';

export async function askClaudeWithTools(
  input: string | ChatMessage[]
): Promise<AskClaudeWithToolsResult> {
  const client = createClaudeClient();
  const toolCalls: ToolCallRecord[] = [];
  const messages: Anthropic.MessageParam[] = typeof input === 'string'
    ? [{ role: 'user', content: input }]
    : input.map(msg => ({ role: msg.role, content: msg.content }));

  for (let i = 0; i < 10; i++) {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      tools: ALL_TOOLS,
      messages,
    });

    if (response.stop_reason === 'tool_use') {
      messages.push({ role: 'assistant', content: response.content });

      const toolResults: Anthropic.Messages.ToolResultBlockParam[] = [];

      for (const block of response.content) {
        if (block.type !== 'tool_use') continue;

        const { id, name, input } = block;
        console.log('Tool called:', name, 'with input:', input);

        const result =
          name === 'search_spots'
            ? await searchSpots(input as SearchFilters)
            : { error: `Unknown tool: ${name}` };

        toolCalls.push({ name, input: input as Record<string, unknown>, output: result });
        toolResults.push({
          type: 'tool_result',
          tool_use_id: id,
          content: JSON.stringify(result),
        });
      }

      messages.push({ role: 'user', content: toolResults });
    } else {
      const textBlock = response.content.find(
        (block): block is Anthropic.Messages.TextBlock => block.type === 'text'
      );
      if (!textBlock) {
        throw new Error('No text response from Claude');
      }
      return { finalAnswer: textBlock.text, toolCalls };
    }
  }

  throw new Error('Max iterations (10) exceeded in askClaudeWithTools');
}
