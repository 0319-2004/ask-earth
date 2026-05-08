'use client';

import { useState } from 'react';
import type { ChatMessage } from '@/lib/claude-client';
import type { TouristSpot } from '@/lib/cms-client';
import Map from '@/components/Map';

const sampleQuestions = [
  '東京のカフェを教えて',
  '広島の世界遺産は？',
  'デートにおすすめの夜景スポット',
];

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [spots, setSpots] = useState<TouristSpot[]>([]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const newMessages: ChatMessage[] = [
      ...messages,
      { role: 'user', content: input.trim() },
    ];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });
      const result = await res.json();

      if (result.success) {
        setMessages([...newMessages, { role: 'assistant', content: result.answer }]);

        const newSpots: TouristSpot[] = [];
        if (Array.isArray(result.toolCalls)) {
          for (const call of result.toolCalls) {
            if (call.name === 'search_spots' && Array.isArray(call.output)) {
              newSpots.push(...(call.output as TouristSpot[]));
            }
          }
        }
        console.log('Extracted spots:', newSpots);
        setSpots(newSpots);
      } else {
        setMessages([...newMessages, { role: 'assistant', content: 'エラー: ' + result.error }]);
      }
    } catch (err) {
      setMessages([...newMessages, { role: 'assistant', content: 'エラー: ' + String(err) }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex flex-col h-screen">
      <header className="text-2xl font-bold p-4 border-b">Ask Earth 🌏</header>
      <div className="flex flex-1 overflow-hidden">
        {/* 左カラム: チャット */}
        <div className="w-1/2 flex flex-col p-4 border-r">
          <div className="flex-1 overflow-y-auto space-y-3 mb-4">
            {messages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <div className="text-6xl mb-4">🌏</div>
                <h2 className="text-xl font-bold mb-2">Ask Earth へようこそ！</h2>
                <p className="text-gray-600 mb-8">
                  日本の観光スポットを自然な言葉で質問できます。<br/>
                  AIが地図と一緒におすすめを教えてくれます。
                </p>
                <div className="space-y-2 w-full max-w-md">
                  <p className="text-sm text-gray-500 mb-3">こんな質問を試してみよう：</p>
                  {sampleQuestions.map((q, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setInput(q)}
                      className="w-full text-left bg-gray-100 hover:bg-gray-200 rounded-lg p-3 transition"
                      disabled={loading}
                    >
                      💬 {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, i) =>
                  msg.role === 'user' ? (
                    <div key={i} className="bg-blue-500 text-white rounded-lg p-3 max-w-[80%] ml-auto whitespace-pre-wrap">
                      {msg.content}
                    </div>
                  ) : (
                    <div key={i} className="bg-gray-200 text-gray-900 rounded-lg p-3 max-w-[80%] mr-auto whitespace-pre-wrap">
                      {msg.content}
                    </div>
                  )
                )}
                {loading && (
                  <div className="bg-gray-200 text-gray-600 rounded-lg p-3 max-w-[80%] mr-auto inline-flex items-center gap-2">
                    <span className="inline-flex gap-1">
                      <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </span>
                    <span className="ml-2">考え中...</span>
                  </div>
                )}
              </>
            )}
          </div>
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              className="flex-1 border rounded p-2"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="質問を入力してください..."
              disabled={loading}
            />
            <button
              type="submit"
              className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
              disabled={loading}
            >
              {loading ? '送信中...' : '送信'}
            </button>
          </form>
        </div>
        {/* 右カラム: 地図 */}
        <div className="w-1/2">
          <Map spots={spots} />
        </div>
      </div>
    </main>
  );
}
