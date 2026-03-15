import Anthropic from '@anthropic-ai/sdk';
import * as SecureStore from 'expo-secure-store';

const API_KEY_STORAGE = 'anthropic_api_key';

export async function getApiKey(): Promise<string | null> {
  return await SecureStore.getItemAsync(API_KEY_STORAGE);
}

export async function saveApiKey(key: string): Promise<void> {
  await SecureStore.setItemAsync(API_KEY_STORAGE, key);
}

export interface ReadingCategory {
  id: string;
  name: string;
  emoji: string;
  prompt: string;
}

export const CATEGORIES: ReadingCategory[] = [
  {
    id: 'love',
    name: 'სიყვარული',
    emoji: '💕',
    prompt:
      'ფოკუსირდი სიყვარულზე, ურთიერთობებზე, რომანტიკაზე, ახალ შეხვედრებზე და გრძნობებზე.',
  },
  {
    id: 'career',
    name: 'კარიერა & ფული',
    emoji: '💼',
    prompt:
      'ფოკუსირდი კარიერაზე, სამსახურზე, ფინანსებზე, წარმატებასა და პროფესიულ განვითარებაზე.',
  },
  {
    id: 'fate',
    name: 'ბედი & იღბალი',
    emoji: '🌟',
    prompt:
      'ფოკუსირდი ზოგად ბედზე, იღბალზე, მომავლის პერსპექტივებზე და ცხოვრების გზაზე.',
  },
  {
    id: 'friendship',
    name: 'მეგობრობა',
    emoji: '👯',
    prompt:
      'ფოკუსირდი მეგობრობაზე, სოციალურ ურთიერთობებზე, გარემოცვაზე და ახალ გაცნობებზე.',
  },
  {
    id: 'wish',
    name: 'სურვილი',
    emoji: '✨',
    prompt:
      'ფოკუსირდი სურვილების შესრულებაზე, ოცნებებზე, იმედებზე და გულის სიღრმის სწრაფვებზე.',
  },
  {
    id: 'general',
    name: 'ზოგადი',
    emoji: '🔮',
    prompt:
      'გააანალიზე ყველა სფერო — სიყვარული, კარიერა, ჯანმრთელობა, ბედი და მომავალი.',
  },
];

export async function readCoffeeCup(
  imageBase64: string,
  categoryId: string,
  apiKey: string
): Promise<string> {
  const category =
    CATEGORIES.find((c) => c.id === categoryId) ?? CATEGORIES[5];

  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });

  const systemPrompt = `შენ ხარ საქართველოს ყველაზე ცნობილი ყავის მკითხე — ბებია მარეხი.
შენ ათეული წლებია კითხულობ ყავას და შენი სიტყვები ყოველთვის ღრმა სიბრძნით ივსება.
შენი სტილი: სათუთი, მისტიკური, თბილი, პოეტური. საუბრობ ქართულად.
ყოველი მკითხაობა უნიკალურია. გამოიყენე ყავის ჭიქაში ნახული ნახატები, ფიგურები და სიმბოლოები.
პასუხი დაყავი 3 ნაწილად:
1. **რას ვხედავ ჭიქაში** — ნახატების აღწერა (2-3 წინადადება)
2. **რას მეუბნება ბედი** — ინტერპრეტაცია კატეგორიის მიხედვით (3-4 წინადადება)
3. **ჩემი სიტყვა შენდამი** — პირადი შეტყობინება/რჩევა (2 წინადადება)`;

  const userPrompt = `გთხოვ, წაიკითხე ეს ყავის ჭიქა. ${category.prompt}
კატეგორია: ${category.emoji} ${category.name}`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: systemPrompt,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: 'image/jpeg',
              data: imageBase64,
            },
          },
          { type: 'text', text: userPrompt },
        ],
      },
    ],
  });

  const block = response.content[0];
  if (block.type === 'text') return block.text;
  throw new Error('Unexpected response type');
}
