import path from 'node:path';
import OpenAI from 'openai';
import fs from 'fs';
import { downloadBase64ImageAsPng } from '../../helpers/download-image-as-png';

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

  if (!originalImage || !maskImage) {
    const response = await openAI.images.generate({
      prompt,
      model: 'gpt-image-1.5',
      n: 1,
      size: '1024x1024',
      quality: 'auto',
      output_format: 'png',
      // response_format: 'b64_json',
    });

    const imageName = await downloadBase64ImageAsPng(
      response.data?.[0].b64_json ?? '',
    );

    const publicUrl = `${process.env.SERVER_URL}/gpt/image-generation/${imageName}`;

    return {
      url: publicUrl,
    };
  }

  const maskPath = await downloadBase64ImageAsPng(maskImage, true);
  const originalImagePath = await downloadBase64ImageAsPng(originalImage, true);

  const response = await openAI.images.edit({
    image: fs.createReadStream(originalImagePath),
    mask: fs.createReadStream(maskPath),
    prompt,
    model: 'gpt-image-1.5',
    n: 1,
    size: '1024x1024',
    // output_format: 'png',
  });

  const localImagePath = await downloadBase64ImageAsPng(
    response.data?.[0].b64_json ?? '',
  );
  const fileName = path.basename(localImagePath);

  const publicUrl = `localhost:3000/${fileName}`;

  return {
    url: publicUrl,
  };
};
