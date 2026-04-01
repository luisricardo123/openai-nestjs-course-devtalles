import OpenAI from 'openai';

interface Options {
  prompt: string;
}

export interface OrthographyResponse {
  userScore: number;
  errors: string[];
  message: string;
}

export const orthographyCheckUseCase = async (
  openAI: OpenAI,
  options: Options,
) => {
  const { prompt } = options;

  const response = await openAI.responses.create({
    model: 'gpt-5-nano',
    instructions: `
      Te serán proveídos textos con posibles errores ortográficos y gramaticales,
      Debes de responder en formato JSON, 
      tu tarea es corregirlos y retornar información soluciones,
      también debes de dar un porcentaje de acierto por el usuario,

      Si no hay errores, debes de retornar un mensaje de felicitaciones y si hay errores, debes de decir solo algo alentador conforme al score.

      Ejemplo de salida:
      {
        userScore: number,
        errors: string[], // ['error -> solución']
        message: string, // Usa emojis y texto para felicitar al usuario, no pongas el score en el mensaje.
      }
    `,
    input: [
      {
        role: 'user',
        content: prompt,
      },
    ],

    // text: {
    //   format: {
    //     type: 'json_object',
    //   },
    // },

    // input: [
    //   {
    //     role: 'system',
    //     content: `
    //         Te serán proveídos textos con posibles errores ortográficos y gramaticales,
    //         Debes de responder en formato JSON,
    //         tu tarea es corregirlos y retornar información soluciones,
    //         también debes de dar un porcentaje de acierto por el usuario,

    //         Si no hay errores, debes de retornar un mensaje de felicitaciones.

    //         Ejemplo de salida:
    //         {
    //           userScore: number,
    //           errors: string[], // ['error -> solución']
    //           message: string, // Usa emojis y texto para felicitar al usuario
    //         }
    //       `,
    //   },
    //   {
    //     role: 'user',
    //     content: prompt,
    //   },
    // ],
  });

  let responseJson: OrthographyResponse;

  try {
    responseJson = JSON.parse(response.output_text) as OrthographyResponse;
  } catch (err) {
    throw new Error(
      'Failed to parse response from GPT: ' +
        (err instanceof Error ? err.message : String(err)),
    );
  }
  return responseJson;
};
