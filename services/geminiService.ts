import { GoogleGenAI } from "@google/genai";
import { ScanType } from "../types";

/**
 * Creates a GoogleGenAI client instance with a provided API key.
 * @param apiKey The Gemini API key.
 */
function getAiClient(apiKey: string): GoogleGenAI {
  if (!apiKey) {
    throw new Error("API key is not set. Please set your API key to use the service.");
  }
  return new GoogleGenAI({ apiKey });
}

/**
 * Converts a File object to a base64 encoded string with mime type.
 * @param file The file to convert.
 * @returns A promise that resolves with the part object for the Gemini API.
 */
export async function fileToGenerativePart(file: File) {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
}

/**
 * Builds the initial prompt for the Gemini API based on the scan type.
 * @param scanType The type of ophthalmic scan.
 * @returns The prompt string.
 */
export function buildInitialPrompt(scanType: ScanType): string {
  return `
    You are an expert ophthalmologist AI assistant. Your task is to analyze the provided ophthalmic image and generate a structured, professional report.

    **Scan Type:** ${scanType}
    
    **Instructions:**
    1.  Carefully examine the image.
    2.  Identify any abnormalities, key features, and measurements.
    3.  Structure your report with the following sections, using Markdown for formatting (e.g., **Section Name**):
        - **Findings:** Describe your observations in detail. Be specific and objective.
        - **Impression:** Provide a potential diagnosis or a list of differential diagnoses based on the findings.
        - **Recommendations:** Suggest potential next steps, such as further tests, treatment options, or follow-up schedules.
    4.  The tone should be clinical, precise, and professional, suitable for a medical professional's review. Do not include any disclaimers about not being a medical professional.
  `;
}

/**
 * Analyzes an ophthalmic image using the Gemini API.
 * @param imageFile The image file to analyze.
 * @param scanType The type of ophthalmic scan.
 * @param apiKey The user's Gemini API key.
 * @returns A promise that resolves with the generated report string.
 */
export async function analyzeOphthalmicImage(
  imageFile: File,
  scanType: ScanType,
  apiKey: string
): Promise<string> {
  const ai = getAiClient(apiKey);
  const model = "gemini-2.5-flash";
  const imagePart = await fileToGenerativePart(imageFile);
  const prompt = buildInitialPrompt(scanType);
  
  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: { parts: [imagePart, { text: prompt }] },
    });
    return response.text;
  } catch (error) {
    console.error("Error analyzing image with Gemini:", error);
    if (error.message?.includes('API key not valid')) {
       throw new Error("Your API key is not valid. Please check it and try again.");
    }
    throw new Error("Failed to get a response from the AI model. Please check your API key and network connection.");
  }
}
