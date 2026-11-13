import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface DragonIconRequestBody {
  character?: string;
  color?: string;
  weapon?: string;
  eyeColor?: string;
  style?: string;
}

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.post('/api/dragon-icon', async (req, res) => {
    try {
      const {
        character = 'Ninja Pavlík',
        color = 'Červená',
        weapon = 'Kopí',
        eyeColor = 'Rudá',
        style = 'dark fantasy RPG crest',
      } = (req.body || {}) as DragonIconRequestBody;

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(400).json({
          error: 'API_KEY_MISSING',
          message:
            'Pro generování avataru přes Imagen je potřeba nastavit placený GEMINI_API_KEY v Settings > Secrets.',
        });
      }

      const isDragon = character.toLowerCase().includes('mapata') || character.toLowerCase().includes('ohnivák');
      const prompt = isDragon
        ? `High-craft square 1:1 dark fantasy RPG character avatar icon of the legendary dragon "${character}". Primary scale and aura color: ${color}. Signature weapon/ability motif: ${weapon}. Glowing ${eyeColor} eyes. Crisp heraldic emblem framing, dramatic rim lighting on deep obsidian background, painterly fantasy game icon, no text or watermarks.`
        : `High-craft square 1:1 dark fantasy RPG character avatar icon of an agile ninja warrior named "${character}" wearing sleek shinobi cloth attire (no knight plate armor) in ${color} color, wielding a realistic ${weapon}, with fierce glowing ${eyeColor} eyes. Dramatic rim lighting on dark obsidian background, ${style}, crisp game portrait icon, no text or watermarks.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-image',
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: '1:1',
          },
        },
      });

      let imageUrl: string | null = null;
      let textNote = '';

      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType ?? 'image/png';
          imageUrl = `data:${mime};base64,${part.inlineData.data}`;
          break;
        }
        if (part.text) {
          textNote += part.text;
        }
      }

      if (!imageUrl) {
        return res.status(502).json({
          error: 'NO_IMAGE_RETURNED',
          message: textNote || 'Model nevrátil obrázek ikony. Zkuste to prosím znovu.',
        });
      }

      return res.json({ imageUrl, promptUsed: prompt });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      const isAuthOrBilling =
        msg.includes('PERMISSION_DENIED') ||
        msg.includes('403') ||
        msg.includes('API_KEY_INVALID') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('429') ||
        msg.includes('billed');

      return res.status(isAuthOrBilling ? 402 : 500).json({
        error: isAuthOrBilling ? 'PAID_KEY_REQUIRED' : 'GENERATION_FAILED',
        message: isAuthOrBilling
          ? 'Generování obrázků vyžaduje aktivní placený API klíč v Settings > Secrets.'
          : `Generování ikony selhalo: ${msg}`,
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dragon egg server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
