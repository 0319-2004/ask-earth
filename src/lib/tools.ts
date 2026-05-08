import type Anthropic from '@anthropic-ai/sdk';

export const SEARCH_SPOTS_TOOL: Anthropic.Messages.Tool = {
  name: 'search_spots',
  description:
    '観光スポット（神社、カフェ、繁華街、博物館など）を検索します。ユーザーの質問から都市・カテゴリ・タグなどの条件を抽出して呼び出してください。条件を指定しない場合は全件取得されます。',
  input_schema: {
    type: 'object',
    properties: {
      city: {
        type: 'string',
        description:
          '都市名でフィルタ。例: "東京", "京都", "大阪", "横浜", "広島"。全件検索したい場合は省略。',
        enum: ['東京', '京都', '大阪', '横浜', '広島'],
      },
      category: {
        type: 'string',
        description:
          'カテゴリでフィルタ。例: "カフェ", "神社・寺社", "繁華街・商店街", "博物館・美術館", "歴史建造物（城、史跡）", "展望台・タワー"',
      },
      tags: {
        type: 'array',
        items: { type: 'string' },
        description:
          'タグでフィルタ（複数指定可、AND条件）。例: ["夜景", "デート"], ["歴史", "世界遺産"], ["子供向け", "家族連れ"]',
      },
      keyword: {
        type: 'string',
        description:
          '名前や説明文に含まれるキーワードで自由検索。カテゴリやタグで絞れない場合に使用。例: "桜", "観光", "秀吉"',
      },
    },
    required: [],
  },
};

export const ALL_TOOLS: Anthropic.Messages.Tool[] = [SEARCH_SPOTS_TOOL];
