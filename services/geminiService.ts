/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { GoogleGenAI } from "@google/genai";

/**
 * Generates a friendly reminder email for an overdue chore.
 * @param choreTitle The title of the chore.
 * @param childName The name of the child assigned to the chore.
 * @returns A promise that resolves to the email body string.
 */
export const generateChoreReminderEmail = async (
    choreTitle: string,
    childName: string,
): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
    
    const prompt = `You are a friendly and encouraging family assistant. Write a short, positive, and motivating reminder email to a child named ${childName} about their chore, which is "${choreTitle}". The tone should be encouraging, not scolding. Keep it under 50 words. Sign off from 'Chore Champ'.`;

    console.log('Generating chore reminder...');
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    console.log('Received response for chore reminder.');
    
    return response.text;
};

/**
 * Generates suggestions for new chores for a parent.
 * @param parentName The name of the parent.
 * @param existingChores A list of current chore titles to avoid suggesting duplicates.
 * @returns A promise that resolves to the email body string with suggestions.
 */
export const generateNewChoreSuggestionEmail = async (
    parentName: string,
    existingChores: string[]
): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
    
    const prompt = `You are a helpful family organization expert. Write a friendly email to a parent named ${parentName}. Start by acknowledging their hard work in managing the family's chores. Then, suggest 3-4 new, age-appropriate chore ideas that they could add to their list. The suggestions should be creative and not included in this list of existing chores: ${existingChores.join(', ')}. Format the suggestions as a simple bulleted list. Keep the whole email concise and positive. Sign off from 'Your friends at Chore Champ'.`;

    console.log('Generating new chore suggestions...');
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    console.log('Received response for chore suggestions.');
    
    return response.text;
};
