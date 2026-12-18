
import express from 'express';
import cors from 'cors';
import { gemini, geminiModel } from './config/gemini.js';
import bugRouter from './routes/bug.routes.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/bugs', bugRouter);

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'BUDIQ Backend is running!',
  });
});


app.get('/api/ai/test', async (_req, res) => {
  console.log('Gemini test started...');

  try {
    const response = await gemini.models.generateContent({
      model: geminiModel,
      contents: 'Reply with exactly: BUDIQ AI connection successful!',
      config: {
        abortSignal: AbortSignal.timeout(20000),
        maxOutputTokens: 50,
      },
    });

    console.log('Gemini response received.');

    res.json({
      success: true,
      message: 'Gemini AI connected successfully!',
      aiResponse: response.text,
    });
  } catch (error) {
    console.error('Gemini request failed:', error);

    res.status(502).json({
      success: false,
      message: 'Gemini request failed or timed out.',
    });
  }
});


const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
  console.log(`BUDIQ API running at http://localhost:${PORT}`);
});
