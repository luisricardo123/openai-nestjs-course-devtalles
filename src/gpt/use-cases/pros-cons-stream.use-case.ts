import OpenAI from 'openai';
import { APIPromise } from 'openai';
import { ResponseStreamEvent } from 'openai/resources/responses/responses.js';
import { Stream } from 'openai/streaming';

interface Options {
  prompt: string;
}

// export interface ProsConsDiscusserResponse {
//   pros: string[];
//   cons: string[];
// }

export const prosConsDiscusserStreamUseCase = async (
  openAI: OpenAI,
  { prompt }: Options,
): Promise<APIPromise<Stream<ResponseStreamEvent>>> => {
  return await openAI.responses.create({
    model: 'gpt-5-nano',
    stream: true,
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

  // let responseJson: any;

  // try {
  //   responseJson = response.output_text;
  // } catch (err) {
  //   throw new Error(
  //     'Failed to parse response from GPT: ' +
  //       (err instanceof Error ? err.message : String(err)),
  //   );
  // }
  // return responseJson as any;
};
