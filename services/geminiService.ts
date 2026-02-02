import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const SYSTEM_INSTRUCTION = `
Ты - опытный ментор для фрилансеров и бизнес-аналитик. Твоя задача - проанализировать запись разговора (аудио или видео) между фрилансером и потенциальным заказчиком и выявить "красные флаги" (red flags).

Красные флаги могут включать:
- Размытое техническое задание или фразы "там делов на 5 минут".
- Токсичное поведение, пассивная агрессия, неуважение.
- Попытки занизить цену, обещание "будущих заказов" вместо оплаты.
- Микроменеджмент.
- Отказ от предоплаты или договора.
- Неадекватные сроки ("нужно вчера").
- Если это видео: обрати внимание на несоответствие мимики и слов, признаки давления или пренебрежения в жестах.

Также отметь "зеленые флаги" (адекватность, четкость, уважение).

Проанализируй медиафайл и выдай результат в формате JSON. Оценка риска (riskScore) должна быть от 0 (безопасно) до 100 (критически опасно).
Все тексты должны быть на русском языке.
`;

export const analyzeMedia = async (file: File): Promise<AnalysisResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    // 1. Upload the file using File API
    const uploadResult = await ai.files.upload({
      file: file,
      config: { 
        mimeType: file.type,
        displayName: file.name
      },
    });

    // Handle response structure variations (SDK might return wrapped {file: ...} or direct object)
    // The error "Cannot read properties of undefined (reading 'name')" suggests uploadResult.file is undefined,
    // which implies uploadResult might be the file resource itself.
    const uploadedFile = (uploadResult as any).file ?? uploadResult;

    if (!uploadedFile || !uploadedFile.name) {
       console.error("Upload result:", uploadResult);
       throw new Error("Failed to upload file. Unexpected response from Gemini API.");
    }

    const fileName = uploadedFile.name;
    const fileUri = uploadedFile.uri;

    // 2. Poll for file processing completion
    let currentFile = uploadedFile;
    
    // Initial check might show processing, so we poll
    while (currentFile.state === 'PROCESSING') {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      const fileInfo = await ai.files.get({ name: fileName });
      currentFile = (fileInfo as any).file ?? fileInfo;
    }

    if (currentFile.state === 'FAILED') {
      throw new Error("Media processing failed by AI provider.");
    }

    // 3. Generate content using the file URI
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            fileData: {
              fileUri: fileUri,
              mimeType: currentFile.mimeType || file.type,
            },
          },
          {
            text: "Проанализируй этот разговор. Выдели красные флаги, зеленые флаги, дай общую оценку риска сотрудничества и советы.",
          },
        ],
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskScore: {
              type: Type.NUMBER,
              description: "Оценка риска от 0 до 100, где 100 - максимальный риск.",
            },
            verdict: {
              type: Type.STRING,
              description: "Краткий вердикт (например: 'Опасный клиент', 'Надежный заказчик', 'Есть риски').",
            },
            summary: {
              type: Type.STRING,
              description: "Краткое резюме разговора и основных проблем.",
            },
            redFlags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Список обнаруженных проблем и тревожных сигналов.",
            },
            greenFlags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Список положительных моментов.",
            },
            advice: {
              type: Type.STRING,
              description: "Совет фрилансеру: брать ли заказ, что уточнить, как себя вести.",
            },
          },
          required: ["riskScore", "verdict", "summary", "redFlags", "greenFlags", "advice"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini");
    }

    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};