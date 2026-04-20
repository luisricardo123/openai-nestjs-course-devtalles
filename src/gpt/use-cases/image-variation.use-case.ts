import OpenAI from 'openai';
import {
  downloadBase64ImageAsPng,
  downloadImageAsPng,
} from '../../helpers/download-image-as-png';
import fs from 'fs';

type Options = {
  baseImage: string;
};

export const imageVariationUseCase = async (
  openAI: OpenAI,
  options: Options,
) => {
  const { baseImage } = options;

  const pngImagePath = await downloadImageAsPng(baseImage, true);

  // const response = await openAI.images.createVariation({
  //   model: 'dall-e-2',
  //   image: fs.createReadStream(pngImagePath),
  //   n: 1,
  //   size: '1024x1024',
  //   response_format: 'url',
  // });

  const response = await openAI.images.edit({
    image: fs.createReadStream(pngImagePath),
    prompt: 'A cute baby sea otter wearing a beret',
    model: 'gpt-image-1.5',
    // n: 1,
    // size: '1024x1024',
    // output_format: 'url',
  });

  console.log(response);

  const fileName = await downloadBase64ImageAsPng(response.data?.[0].url ?? '');
  const url = `${process.env.SERVER_URL}/gpt/image-generation/${fileName}`;

  console.log(pngImagePath);

  return {
    url,
    openAIUrl: response.data?.[0].url,
    revisedPrompt: response.data?.[0].revised_prompt,
  };
};
