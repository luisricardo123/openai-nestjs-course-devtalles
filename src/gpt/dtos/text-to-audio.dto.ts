import { IsEnum, IsOptional, IsString } from 'class-validator';

export enum Voice {
  ALLY = 'alloy',
  ASH = 'ash',
  BALLAD = 'ballad',
  CORAL = 'coral',
  ECHO = 'echo',
  FABLE = 'fable',
  NOVA = 'nova',
  ONYX = 'onyx',
  SAGE = 'sage',
  SHIMMER = 'shimmer',
}

export class TextToAudioDto {
  @IsString()
  readonly prompt: string;

  @IsOptional()
  @IsEnum(Voice)
  readonly voice?: Voice;
}
