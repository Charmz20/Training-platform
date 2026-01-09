import natural from 'natural';
import compromise from 'compromise';
import { franc } from 'franc';

class NLPService {
  constructor() {
    this.tokenizer = new natural.WordTokenizer();
    this.stemmer = natural.PorterStemmer;
    this.tfidf = new natural.TfIdf();
    this.sentimentAnalyzer = new natural.SentimentAnalyzer('English', this.stemmer, 'afinn');
  }

  detectLanguage(text) {
    const langCode = franc(text);
    const languageMap = {
      'eng': 'en', 'spa': 'es', 'fra': 'fr', 'deu': 'de', 'ita': 'it',
      'por': 'pt', 'rus': 'ru', 'jpn': 'ja', 'kor': 'ko', 'cmn': 'zh',
      'ara': 'ar', 'hin': 'hi', 'ben': 'bn', 'tel': 'te', 'tam': 'ta',
      'mar': 'mr', 'urd': 'ur', 'guj': 'gu', 'kan': 'kn', 'mal': 'ml', 'pan': 'pa'
    };
    return languageMap[langCode] || 'en';
  }

  tokenize(text) {
    return this.tokenizer.tokenize(text);
  }

  stem(words) {
    return words.map(word => this.stemmer.stem(word));
  }

  extractKeywords(text, limit = 10) {
    const doc = compromise(text);
    const nouns = doc.nouns().out('array');
    const verbs = doc.verbs().out('array');
    const adjectives = doc.adjectives().out('array');
    const keywords = [...new Set([...nouns, ...verbs, ...adjectives])];
    
    const tokenizedText = this.tokenize(text.toLowerCase());
    const stemmedTokens = this.stem(tokenizedText);
    
    const frequency = {};
    stemmedTokens.forEach(token => {
      frequency[token] = (frequency[token] || 0) + 1;
    });
    
    return keywords
      .map(keyword => ({
        word: keyword,
        frequency: frequency[this.stemmer.stem(keyword.toLowerCase())] || 0
      }))
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, limit)
      .map(item => item.word);
  }

  analyzeSentiment(text) {
    const tokens = this.tokenize(text.toLowerCase());
    const stemmed = this.stem(tokens);
    const score = this.sentimentAnalyzer.getSentiment(stemmed);
    
    let sentiment = 'neutral';
    if (score > 0.2) sentiment = 'positive';
    else if (score < -0.2) sentiment = 'negative';
    
    return { score, sentiment, confidence: Math.abs(score) };
  }

  semanticSearch(query, documents) {
    this.tfidf = new natural.TfIdf();
    documents.forEach(doc => this.tfidf.addDocument(doc.content));
    
    const results = [];
    this.tfidf.tfidfs(query, (i, measure) => {
      if (measure > 0) {
        results.push({ document: documents[i], score: measure, index: i });
      }
    });
    
    return results.sort((a, b) => b.score - a.score);
  }

  calculateReadability(text) {
    const doc = compromise(text);
    const sentences = doc.sentences().out('array');
    const words = this.tokenize(text);
    
    const avgWordsPerSentence = words.length / sentences.length;
    const avgSyllablesPerWord = words.reduce((sum, word) => 
      sum + this.countSyllables(word), 0) / words.length;
    
    const fleschScore = 206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord;
    
    let readabilityLevel;
    if (fleschScore >= 90) readabilityLevel = 'Very Easy';
    else if (fleschScore >= 80) readabilityLevel = 'Easy';
    else if (fleschScore >= 70) readabilityLevel = 'Fairly Easy';
    else if (fleschScore >= 60) readabilityLevel = 'Standard';
    else if (fleschScore >= 50) readabilityLevel = 'Fairly Difficult';
    else if (fleschScore >= 30) readabilityLevel = 'Difficult';
    else readabilityLevel = 'Very Difficult';
    
    return {
      fleschScore: Math.round(fleschScore),
      level: readabilityLevel,
      avgWordsPerSentence: Math.round(avgWordsPerSentence),
      avgSyllablesPerWord: avgSyllablesPerWord.toFixed(2)
    };
  }

  countSyllables(word) {
    word = word.toLowerCase();
    if (word.length <= 3) return 1;
    word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
    word = word.replace(/^y/, '');
    const syllables = word.match(/[aeiouy]{1,2}/g);
    return syllables ? syllables.length : 1;
  }
}

export default new NLPService();
