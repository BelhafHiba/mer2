import { Groq } from 'groq-sdk';
import { config } from './env.js';

let groqClient = null;

if (config.groqApiKey) {
  groqClient = new Groq({
    apiKey: config.groqApiKey,
  });
}

export const getGroqClient = () => {
  if (!groqClient) {
    throw new Error('Groq API key not configured');
  }
  return groqClient;
};

export const isGroqAvailable = () => !!groqClient;
