import { Injectable, NotFoundException } from '@nestjs/common';
import {
  AudioToTextOptions,
  audioToTextUseCase,
  imageGenerationUseCase,
  orthographyCheckUseCase,
  OrthographyResponse,
  prosConsDiscusserUseCase,
  TextToAudioOptions,
  textToAudioUseCase,
  translateUseCase,
  imageVariationUseCase,
} from './use-cases';
import { OrthographyDto } from './dtos/orthography.dto';
import OpenAI from 'openai';
import { ProsConsDiscusserDto } from './dtos/pros-cons-discusser.dto';
import { prosConsDiscusserStreamUseCase } from './use-cases/pros-cons-stream.use-case';
import { TranslateDto } from './dtos/translate.dto';
import path from 'path';
import fs from 'fs';
import { ImageGenerationDto } from './dtos/image-generation.dto';
import { ImageVariationDto } from './dtos/image-variation.dto';

@Injectable()
export class GptService {
  private openAI = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  async orthographyCheck(
    orthographyDto: OrthographyDto,
  ): Promise<OrthographyResponse> {
    return await orthographyCheckUseCase(this.openAI, {
      prompt: orthographyDto.prompt,
    });
  }

  async prosConsDiscusser({ prompt }: ProsConsDiscusserDto): Promise<string> {
    return await prosConsDiscusserUseCase(this.openAI, { prompt });
  }

  async prosConsDiscusserStream({
    prompt,
  }: ProsConsDiscusserDto): Promise<any> {
    return await prosConsDiscusserStreamUseCase(this.openAI, { prompt });
  }

  async translate({ prompt, lang }: TranslateDto): Promise<{
    message: string;
  }> {
    return await translateUseCase(this.openAI, { prompt, lang });
  }

  async textToAudio({ prompt, voice }: TextToAudioOptions): Promise<string> {
    return await textToAudioUseCase(this.openAI, { prompt, voice });
  }

  textToAudioById(id: string): string {
    const folderPath = path.resolve(
      __dirname,
      '..',
      '..',
      'generated',
      'audios',
    );

    const speechFile = path.resolve(folderPath, `${id}.mp3`);

    if (!fs.existsSync(speechFile)) {
      throw new NotFoundException(`File ${id} not found`);
    }

    return speechFile;
  }

  async audioToText({ file, prompt }: AudioToTextOptions) {
    return audioToTextUseCase(this.openAI, { file, prompt });
  }

  async imageGeneration(imageGenerationDto: ImageGenerationDto) {
    return imageGenerationUseCase(this.openAI, imageGenerationDto);
  }

  getImageGeneratedById(id: string): string {
    const folderPath = path.resolve('./', 'generated/images');

    const imageFile = path.resolve(folderPath, `${id}`);

    if (!fs.existsSync(imageFile)) {
      throw new NotFoundException(`File ${id} not found`);
    }

    return imageFile;
  }

  async generateImageVariation({ baseImage }: ImageVariationDto) {
    return imageVariationUseCase(this.openAI, { baseImage });
  }
}
