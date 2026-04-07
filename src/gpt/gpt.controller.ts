import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Post,
  Res,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { GptService } from './gpt.service';
import { OrthographyDto } from './dtos/orthography.dto';
import { ProsConsDiscusserDto } from './dtos/pros-cons-discusser.dto';
import type { Response } from 'express';
import { Stream } from 'openai/streaming';
import { ResponseTextDeltaEvent } from 'openai/lib/responses/EventTypes.js';
import { TranslateDto } from './dtos/translate.dto';
import { TextToAudioDto } from './dtos/text-to-audio.dto';
import { createReadStream } from 'fs';
import { AudioToTextDto } from './dtos/audio-to-text.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { ImageGenerationDto } from './dtos/image-generation.dto';
import { ImageVariationDto } from './dtos/image-variation.dto';

@Controller('gpt')
export class GptController {
  constructor(private readonly gptService: GptService) {}

  @Post('orthographyCheck')
  orthographyCheck(@Body() orthographyDto: OrthographyDto): any {
    console.log({ orthographyDto });
    return this.gptService.orthographyCheck(orthographyDto);
  }

  @Post('pros-cons-discusser')
  prosConsDiscusser(@Body() prosConsDiscusserDto: ProsConsDiscusserDto): any {
    console.log({ prosConsDiscusserDto });
    return this.gptService.prosConsDiscusser(prosConsDiscusserDto);
  }

  @Post('pros-cons-discusser-stream')
  async prosConsDiscusserStream(
    @Body() prosConsDiscusserDto: ProsConsDiscusserDto,
    @Res() res: Response,
  ) {
    const stream: Stream<ResponseTextDeltaEvent> =
      await this.gptService.prosConsDiscusserStream(prosConsDiscusserDto);

    res.setHeader('Content-Type', 'application/json');
    res.status(HttpStatus.OK);

    for await (const chunk of stream) {
      if (chunk.type === 'response.output_text.delta') {
        const piece = chunk.delta;
        console.log(piece);
        res.write(piece);
      }
    }

    res.end();
  }

  @Post('translate')
  translateText(@Body() translateDto: TranslateDto) {
    return this.gptService.translate(translateDto);
  }

  @Post('text-to-audio')
  @HttpCode(HttpStatus.OK)
  @Header('Content-Type', 'audio/mp3')
  async textToAudio(
    @Body() textToAudioDto: TextToAudioDto,
  ): Promise<StreamableFile> {
    const audioPath = await this.gptService.textToAudio(textToAudioDto);

    console.log(audioPath);
    const fileStream = createReadStream(audioPath);

    return new StreamableFile(fileStream, {
      type: 'audio/mp3',
      disposition: 'inline; filename="audio.mp3"',
    });
  }

  @Get('text-to-audio/:id')
  @HttpCode(HttpStatus.OK)
  @Header('Content-Type', 'audio/mp3')
  textToAudioById(@Param('id') id: string): StreamableFile {
    const audioPath = this.gptService.textToAudioById(id);

    const fileStream = createReadStream(audioPath);

    return new StreamableFile(fileStream, {
      type: 'audio/mp3',
      disposition: 'inline; filename="audio.mp3"',
    });
  }

  @Post('audio-to-text')
  @UseInterceptors(
    FileInterceptor('audio', {
      storage: diskStorage({
        destination: './generated/uploads',
        filename: (_, file, callback) => {
          const fileExtension = file.originalname.split('.').pop();
          const fileName = `${new Date().getTime()}.${fileExtension}`;
          console.log('Mimetype:', file.mimetype);
          return callback(null, fileName);
        },
      }),
    }),
  )
  audioToText(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: 1000 * 1024 * 5,
            message: 'File is bigger than 5 mb',
          }),
          // new FileTypeValidator({
          //   fileType: 'audio/mp4', //audio
          //   fallbackToMimetype: true,
          // }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Body() audioToTextDto: AudioToTextDto,
  ) {
    const { prompt } = audioToTextDto;
    return this.gptService.audioToText({ file, prompt });
  }

  @Post('image-generation')
  imageGeneration(@Body() imageGenerationDto: ImageGenerationDto) {
    return this.gptService.imageGeneration(imageGenerationDto);
  }

  @Get('image-generation/:filename')
  getImageGeneration(@Param('filename') id: string) {
    const path = this.gptService.getImageGeneratedById(id);

    const fileStream = createReadStream(path);

    return new StreamableFile(fileStream, {
      type: 'image/png',
      disposition: 'filename="image.png"',
    });
  }

  @Post('image-variation')
  imageVariation(@Body() imageGenerationDto: ImageVariationDto) {
    return this.gptService.generateImageVariation(imageGenerationDto);
  }
}
