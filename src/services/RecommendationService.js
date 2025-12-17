import axios from '../axios';
import { searchMovies } from '../Constants/URLs';

class RecommendationService {
  genreKeywords = {
    action: ['fight', 'battle', 'war', 'explosion', 'chase', 'combat', 'superhero'],
    comedy: ['funny', 'laugh', 'humor', 'joke', 'comedy', 'hilarious'],
    horror: ['scary', 'ghost', 'haunted', 'monster', 'zombie', 'nightmare'],
    romance: ['love', 'romantic', 'kiss', 'wedding', 'relationship', 'couple'],
    drama: ['emotional', 'family', 'life', 'struggle', 'tragedy', 'serious'],
    scifi: ['space', 'alien', 'future', 'robot', 'technology', 'time travel'],
    fantasy: ['magic', 'wizard', 'dragon', 'fairy', 'mythical', 'supernatural'],
    thriller: ['suspense', 'mystery', 'crime', 'detective', 'investigation']
  };

  analyzePrompt(prompt) {
    const lowerPrompt = prompt.toLowerCase();
    const genres = [];
    const keywords = [];

    Object.entries(this.genreKeywords).forEach(([genre, words]) => {
      if (words.some(word => lowerPrompt.includes(word))) {
        genres.push(genre);
      }
    });

    const words = lowerPrompt.replace(/[^\w\s]/g, '').split(' ');
    const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
    
    keywords.push(...words.filter(word => word.length > 2 && !stopWords.includes(word)).slice(0, 3));

    return { genres, keywords };
  }

  async getRecommendations(prompt) {
    try {
      const { genres, keywords } = this.analyzePrompt(prompt);
      const searchQueries = [...genres, ...keywords];
      
      if (searchQueries.length === 0) {
        searchQueries.push(prompt);
      }

      const allResults = [];
      
      for (const query of searchQueries.slice(0, 2)) {
        try {
          const response = await axios.get(`${searchMovies}&query=${encodeURIComponent(query)}`);
          allResults.push(...response.data.results);
        } catch (error) {
          console.error(`Error searching for "${query}":`, error);
        }
      }

      const uniqueResults = allResults.filter((movie, index, self) => 
        index === self.findIndex(m => m.id === movie.id)
      );

      return uniqueResults.slice(0, 5);
    } catch (error) {
      console.error('Error getting recommendations:', error);
      return [];
    }
  }
}

export default new RecommendationService();