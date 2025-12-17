import { useState } from 'react';
import RecommendationService from '../services/RecommendationService';

const Chatbot = () => {
  const [messages, setMessages] = useState([
    { type: 'bot', text: 'Hi! Describe a scene or scenario, and I\'ll suggest movies or shows for you!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const getMovieRecommendations = async (prompt) => {
    return await RecommendationService.getRecommendations(prompt);
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { type: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setLoading(true);

    try {
      const recommendations = await getMovieRecommendations(input);
      
      if (recommendations.length > 0) {
        const botResponse = {
          type: 'bot',
          text: 'Based on your description, here are some recommendations:',
          movies: recommendations
        };
        setMessages(prev => [...prev, botResponse]);
      } else {
        setMessages(prev => [...prev, { 
          type: 'bot', 
          text: 'Sorry, I couldn\'t find specific matches. Try describing the genre, mood, or specific elements you\'re looking for!' 
        }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { 
        type: 'bot', 
        text: 'Sorry, something went wrong. Please try again!' 
      }]);
    }

    setInput('');
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-black text-white p-4 pt-20">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-center">Movie Recommendation Chatbot</h1>
        
        <div className="bg-gray-900 rounded-lg p-4 h-96 overflow-y-auto mb-4">
          {messages.map((message, index) => (
            <div key={index} className={`mb-4 ${message.type === 'user' ? 'text-right' : 'text-left'}`}>
              <div className={`inline-block p-3 rounded-lg max-w-xs ${
                message.type === 'user' 
                  ? 'bg-red-600 text-white' 
                  : 'bg-gray-700 text-gray-100'
              }`}>
                <p>{message.text}</p>
                {message.movies && (
                  <div className="mt-3 space-y-2">
                    {message.movies.map((movie) => (
                      <div key={movie.id} className="flex items-center space-x-3 bg-gray-800 p-2 rounded">
                        {movie.poster_path && (
                          <img 
                            src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`}
                            alt={movie.title || movie.name}
                            className="w-12 h-16 object-cover rounded"
                          />
                        )}
                        <div>
                          <h4 className="font-semibold text-sm">{movie.title || movie.name}</h4>
                          <p className="text-xs text-gray-400">
                            {movie.release_date?.split('-')[0] || movie.first_air_date?.split('-')[0]}
                          </p>
                          <p className="text-xs text-gray-300 line-clamp-2">{movie.overview}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="text-left mb-4">
              <div className="inline-block p-3 rounded-lg bg-gray-700">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Describe a scene, mood, or scenario..."
            className="flex-1 p-3 bg-gray-800 text-white rounded-lg border border-gray-600 focus:border-red-500 focus:outline-none"
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </div>

        <div className="mt-6 text-center text-gray-400 text-sm">
          <p>Try describing: "romantic scene in Paris", "space battle", "haunted house", etc.</p>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;