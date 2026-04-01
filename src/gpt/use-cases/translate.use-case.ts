import OpenAI from 'openai';

interface Options {
  prompt: string;
  lang: string;
}

export const translateUseCase = async (openAI: OpenAI, options: Options) => {
  const { prompt, lang } = options;

  const response = await openAI.responses.create({
    model: 'gpt-5-nano',
    instructions: `Traduce el siguiente texto al idioma ${lang}`,
    input: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  return {
    message: response.output_text,
  };
};
