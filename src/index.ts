import { googleAI } from '@genkit-ai/google-genai';
import { onRequest } from 'firebase-functions/https';
import { genkit } from 'genkit';

// Initialize Genkit with the Google AI plugin
const ai = genkit({
    plugins: [googleAI()],
    model: googleAI.model('gemini-2.5-flash'),
});

export const smartHomeApp = onRequest(async (req, res) => {
    try {
        // Extraemos lo que el usuario dijo desde el JSON de Google Home
        const userQuery = req.body.inputs[0].arguments[0].textValue;

        console.log(`Usuario preguntó: ${userQuery}`);

        // Usamos Genkit para procesar la respuesta con IA
        const aiResponse = await ai.generate({
            prompt: `Eres un asistente para el hogar inteligente. 
                 El usuario pregunta: "${userQuery}". 
                 Responde de forma breve, útil y natural.`,
        });

        console.log(`IA respondió: ${aiResponse}`);

        // Devolvemos la respuesta de la IA para que el altavoz la pronuncie
        res.json({
            expectUserResponse: true, // Mantiene la conversación abierta
            expectedInputs: [
                {
                    inputPrompt: {
                        initialPrompt: {
                            ssml: `<speak>Hola</speak>`,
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
