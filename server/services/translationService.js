import axios from 'axios';

class TranslationService {
  constructor() {
    this.supportedLanguages = {
      'en': 'English', 'es': 'Spanish', 'fr': 'French', 'de': 'German',
      'it': 'Italian', 'pt': 'Portuguese', 'ru': 'Russian', 'ja': 'Japanese',
      'ko': 'Korean', 'zh': 'Chinese', 'ar': 'Arabic', 'hi': 'Hindi',
      'bn': 'Bengali', 'te': 'Telugu', 'ta': 'Tamil', 'mr': 'Marathi',
      'ur': 'Urdu', 'gu': 'Gujarati', 'kn': 'Kannada', 'ml': 'Malayalam',
      'pa': 'Punjabi', 'th': 'Thai', 'vi': 'Vietnamese', 'id': 'Indonesian',
      'tr': 'Turkish', 'pl': 'Polish', 'nl': 'Dutch', 'sv': 'Swedish'
    };
  }

  async translateText(text, targetLanguage, sourceLanguage = 'auto') {
    try {
      if (!process.env.OPENAI_API_KEY) {
        return { translatedText: text, sourceLanguage, targetLanguage, provider: 'fallback' };
      }
      return await this.translateWithOpenAI(text, targetLanguage, sourceLanguage);
    } catch (error) {
      console.error('Translation error:', error);
      return { translatedText: text, sourceLanguage, targetLanguage, provider: 'fallback' };
    }
  }

  async translateWithOpenAI(text, targetLanguage, sourceLanguage) {
    const targetLangName = this.supportedLanguages[targetLanguage] || targetLanguage;
    const prompt = sourceLanguage === 'auto'
      ? `Translate to ${targetLangName}:\n\n${text}`
      : `Translate from ${this.supportedLanguages[sourceLanguage]} to ${targetLangName}:\n\n${text}`;

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: 'You are a professional translator. Provide only the translation.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        max_tokens: 2000
      },
      { headers: { 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' } }
    );

    return {
      translatedText: response.data.choices[0].message.content.trim(),
      sourceLanguage: sourceLanguage === 'auto' ? 'detected' : sourceLanguage,
      targetLanguage,
      provider: 'openai'
    };
  }

  getSupportedLanguages() {
    return this.supportedLanguages;
  }
}

export default new TranslationService();
