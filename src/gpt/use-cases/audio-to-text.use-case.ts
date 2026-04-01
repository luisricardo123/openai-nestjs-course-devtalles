import OpenAI from 'openai';
import fs from 'fs';

export type AudioToTextOptions = {
  prompt?: string;
  file: Express.Multer.File;
};

export const audioToTextUseCase = async (
  openAI: OpenAI,
  options: AudioToTextOptions,
) => {
  const prompt = options.prompt ?? '';
  const file = options.file;

  if (!file || !file.path) {
    throw new Error('File is required');
  }

  const response = await openAI.audio.transcriptions.create({
    file: fs.createReadStream(file.path),
    model: 'whisper-1',
    language: 'es',
    response_format: 'verbose_json',
    prompt,
  });

  return response;
};
