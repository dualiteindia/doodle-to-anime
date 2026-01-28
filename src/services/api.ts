import axios from 'axios';
import { ApiKeys, HiggsfieldResponse } from '../types';

const BASE_URL = 'https://platform.higgsfield.ai';
const MODEL_ID = 'nano-banana-pro/edit';

export const submitEnhanceRequest = async (
  base64Image: string,
  keys: ApiKeys
): Promise<HiggsfieldResponse> => {
  const response = await axios.post(
    `${BASE_URL}/${MODEL_ID}`,
    {
      prompt: "Analyze the uploaded image carefully.\n\nIdentify the main subject, pose, facial expression, clothing, colors, and overall mood.\nPreserve the core identity, composition, and intent of the image, but greatly enhance the quality and style.\n\nTransform it into a high-quality anime style illustration:\n– clean, confident lineart\n– detailed anime facial features and expressive eyes\n– refined anatomy and proportions\n– cinematic lighting with soft shadows and highlights\n– rich but balanced color palette\n– painterly yet sharp anime shading\n– modern, semi-realistic anime aesthetic\n\nEnhance details creatively where missing or rough:\n– improve hair flow and texture\n– refine facial structure and emotions\n– upgrade clothing materials and folds\n– add subtle atmospheric effects if suitable (light, smoke, depth)\n\nMaintain a cool, stylish, visually striking anime look.\nBackground should be simple and clean unless the image strongly implies a setting.\n\nUltra high quality, anime key visual, masterpiece illustration.\nNano Banana Pro.",
      image_urls: [base64Image],
      num_images: 1,
      resolution: "1k",
      aspect_ratio: "4:3",
      output_format: "png",
      safety_settings: []
    },
    {
      headers: {
        'Content-Type': 'application/json',
        'hf-api-key': keys.apiKey,
        'hf-secret': keys.apiSecret,
      },
    }
  );
  return response.data;
};

export const checkRequestStatus = async (
  requestId: string,
  keys: ApiKeys
): Promise<HiggsfieldResponse> => {
  const response = await axios.get(`${BASE_URL}/requests/${requestId}/status`, {
    headers: {
      'hf-api-key': keys.apiKey,
      'hf-secret': keys.apiSecret,
    },
  });
  return response.data;
};
