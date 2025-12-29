import { onRequest } from 'firebase-functions/https';
import { googleAI } from '@genkit-ai/google-genai';
import { genkit } from 'genkit';
import { defineSecret } from 'firebase-functions/params';

// Initialize Genkit with the Google AI plugin
const ai = genkit({
    plugins: [googleAI()],
    model: googleAI.model('gemini-2.5-flash'),
});

const googleAIapiKey = defineSecret("GOOGLE_GENAI_API_KEY");

export const smartHomeApp = onRequest({
    secrets: [googleAIapiKey],
    cors: true,
}, async (req, res) => {
    try {
        // Extraemos lo que el usuario dijo desde el JSON de Google Home
        const userQuery = req.body.inputs[0].arguments[0].textValue;

        console.log(`Usuario preguntó: ${userQuery}`);

        // Usamos Genkit para procesar la respuesta con IA
        const aiResponse = await ai.generate({
            prompt: `Eres un asistente para el hogar inteligente. 
                 El usuario pregunta: "${userQuery}". 
                 Responde de forma breve, útil y natural.`,
            config: {
                apiKey: googleAIapiKey.value(),
            },
        });

        const responseText = aiResponse.text;
        console.log(`IA respondió: ${responseText}`);

        res.json({
            expectUserResponse: true, // Mantiene la conversación abierta
            expectedInputs: [
                {
                    inputPrompt: {
                        initialPrompt: {
                            ssml: `<speak>${responseText}</speak>`,
                        },
                    },
                    possibleIntents: [{ intent: 'actions.intent.TEXT' }],
                },
            ],
        });

    } catch (error) {
        console.error('Error en smartHomeApp:', error);
        res.json({
            expectUserResponse: false,
            finalResponse: {
                ssml: `<speak>Lo siento, hubo un error procesando tu solicitud.</speak>`,
            },
        });
    }
});
