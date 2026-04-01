import OpenAI from 'openai';
import path from 'path';
import fs from 'fs';
import { Voice } from '../dtos/text-to-audio.dto';

export type TextToAudioOptions = {
  prompt: string;
  voice?: Voice;
};

export const textToAudioUseCase = async (
  openai: OpenAI,
  options: TextToAudioOptions,
) => {
  const { prompt, voice } = options;

  const folderPath = path.resolve(
    __dirname,
    '..',
    '..',
    '..',
    'generated',
    'audios',
    // 'USUARIOID'
  );

  const speechFile = path.resolve(folderPath, `${new Date().getTime()}.mp3`);

  await fs.promises.mkdir(folderPath, { recursive: true }); // Esto es para crear el árbol de directorios si no existe

  const mp3 = await openai.audio.speech.create({
    model: 'gpt-4o-mini-tts',
    voice: voice || Voice.ONYX,
    input: prompt,
    // response_format: 'mp3',
    instructions: 'Speak in a cheerful and positive tone.',
  });

  const buffer = Buffer.from(await mp3.arrayBuffer());
  await fs.promises.writeFile(speechFile, buffer);

  return speechFile;
};
