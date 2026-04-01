import OpenAI from 'openai';

interface Options {
  prompt: string;
}

export interface ProsConsDiscusserResponse {
  pros: string[];
  cons: string[];
}

export const prosConsDiscusserUseCase = async (
  openAI: OpenAI,
  { prompt }: Options,
) => {
  const response = await openAI.responses.create({
    model: 'gpt-5-nano',
    instructions: `
      Se te dará una pregunta y tu tarea es dar una respuesta con pros y contras,
      la respuesta debe de ser en formato markdown,
      los pros y contras deben de estar en una lista,
    `,
    input: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  let responseJson: string;

  try {
    responseJson = response.output_text;
  } catch (err) {
    throw new Error(
      'Failed to parse response from GPT: ' +
        (err instanceof Error ? err.message : String(err)),
    );
  }
  return responseJson;
};
