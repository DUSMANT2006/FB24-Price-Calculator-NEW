import { GoogleGenAI } from "@google/genai";
import { CalculationResult, PriceInputState } from '../types';

// Initialize Gemini
// Note: In a real production app, API keys should be handled via backend proxy or strict env vars.
// The prompt instructions specify using process.env.API_KEY directly.
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

export const getPricingAnalysis = async (
  inputs: PriceInputState,
  results: CalculationResult
): Promise<string> => {
  if (!apiKey) {
    return "AI insights unavailable (Missing API Key).";
  }

  const model = "gemini-2.5-flash";
  const prompt = `
    You are a pricing expert for a fashion e-commerce brand called FashionBeats24.
    Analyze the following product pricing structure:
    
    - Cost Price (Buying Price): ₹${inputs.buyingPrice}
    - Initial Desired Profit: ₹${inputs.desiredProfit}
    - Selling Price (Before Discount): ₹${results.sellingPrice}
    - Coupon Applied: ${results.couponPercentage}% (₹${results.discountAmount})
    - Final Customer Price: ₹${results.finalCustomerPrice}
    - Final Net Profit (Seller): ₹${results.finalProfit}
    
    Is this a safe and attractive price? 
    If the profit is low (< 10% of Cost Price), warn the user.
    If the profit is healthy (> 20%), commend them.
    Keep the advice short, professional, and actionable (max 3 sentences).
    Do not use markdown formatting like bold or headers, just plain text.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    return response.text || "Could not generate analysis.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to retrieve AI insights at this moment.";
  }
};