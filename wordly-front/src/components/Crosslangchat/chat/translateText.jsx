import axios from 'axios';

const translateText = async (text, targetLang) => {
  try {
    const response = await axios.post('http://localhost:8000/translate/', {
      text: text,
      source_language: 'en', // Assuming 'en' as source language
      target_language: targetLang, // Target language
    }, {
      headers: { 'Content-Type': 'application/json' }
    });

    return response.data.translated_text; // Adjust based on the FastAPI response structure
  } catch (error) {
    console.error('Translation error:', error);
    return text; // Return the original text if there's an error
  }
};

export default translateText;
