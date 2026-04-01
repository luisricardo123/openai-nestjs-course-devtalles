import path from 'node:path';
import OpenAI from 'openai';
import fs from 'fs';

interface Options {
  prompt: string;
  originalImage?: string;
  maskImage?: string;
}

// export interface OrthographyResponse {
//   userScore: number;
//   errors: string[];
//   message: string;
// }

export const imageGenerationUseCase = async (
  openAI: OpenAI,
  options: Options,
) => {
  const { prompt, maskImage, originalImage } = options;

  // Todo: verificar el original image.

  const response = await openAI.images.generate({
    prompt,
    model: 'gpt-image-1.5',
    n: 1,
    size: '1024x1024',
    quality: 'auto',
    // response_format: 'b64_json',
  });

  // const folderPath = path.resolve(
  //   __dirname,
  //   '..',
  //   '..',
  //   '..',
  //   'generated',
  //   'images',
  // );

  const folderPath = path.resolve('./', 'generated/images');

  const imageFile = path.resolve(folderPath, `${new Date().getTime()}.png`);

  await fs.promises.mkdir(folderPath, { recursive: true });

  const base64 = response.data?.[0].b64_json;

  const buffer = Buffer.from(base64!, 'base64');

  await fs.promises.writeFile(imageFile, buffer);

  return {
    // url: response.data?.[0].b64_json,
    localPath: '',
  };
};
