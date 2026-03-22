import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Search, 
  Star, 
  Heart, 
  X, 
  Film, 
  TrendingUp, 
  Calendar, 
  ChevronRight,
  Loader2,
  Info,
  Plus
} from 'lucide-react';

/**
 * CineScope Movie Application
 * Updated to support infinite pagination using TMDb Discover API.
 */

const API_KEY = "0067292a3e2e8de72ededb6fd548143d"; 
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";

const App = () => {
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [activeTab, setActiveTab] = useState("discover"); // discover, favorites
  const [totalPages, setTotalPages] = useState(1);

  // Helper for API calls with retry logic
  const fetchMoviesData = async (url, retries = 3, delay = 1000) => {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (err) {
      if (retries > 0) {
        await new Promise(resolve => setTimeout(resolve, delay));
        return fetchMoviesData(url, retries - 1, delay * 2);
      }
      throw err;
    }
  };

  // Main Fetch Logic
  const loadMovies = useCallback(async (pageNum, query = "", isNewSearch = false) => {
    setLoading(true);
    setError(null);
    
    try {
      let url;
      if (query.trim()) {
        url = `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}&page=${pageNum}`;
      } else {
        url = `${BASE_URL}/discover/movie?api_key=${API_KEY}&page=${pageNum}&sort_by=popularity.desc`;
      }

      const data = await fetchMoviesData(url);
      
      setMovies(prev => isNewSearch ? data.results : [...prev, ...data.results]);
      setTotalPages(data.total_pages);
    } catch (err) {
      setError("Failed to fetch movies. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial Load & Page Change Effect
  useEffect(() => {
    if (activeTab === "discover") {
      loadMovies(page, searchQuery, page === 1);
    }
  }, [page, activeTab, loadMovies]);

  // Handle Search Input (Debounced)
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1); // Reset to first page for new search
      setMovies([]); // Clear current list to show fresh results
      if (activeTab !== "discover") setActiveTab("discover");
    }, 600);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Favorites Management
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('cinescope_favorites') || '[]');
    setFavorites(saved);
  }, []);

  const toggleFavorite = (e, movie) => {
    e.stopPropagation();
    const isFav = favorites.find(f => f.id === movie.id);
    const updated = isFav ? favorites.filter(f => f.id !== movie.id) : [...favorites, movie];
    setFavorites(updated);
    localStorage.setItem('cinescope_favorites', JSON.stringify(updated));
  };

  const MovieCard = ({ movie }) => (
    <div 
      onClick={() => setSelectedMovie(movie)}
      className="group relative bg-gray-900 rounded-xl overflow-hidden cursor-pointer transform transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-500/20"
    >
      <div className="aspect-[2/3] relative">
        <img 
          src={movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : 'https://via.placeholder.com/500x750?text=No+Poster'} 
          alt={movie.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
          <button 
            onClick={(e) => toggleFavorite(e, movie)}
            className="absolute top-3 right-3 p-2 rounded-full bg-black/50 backdrop-blur-md hover:bg-red-500 transition-colors"
          >
            <Heart size={18} className={favorites.find(f => f.id === movie.id) ? "fill-white text-white" : "text-white"} />
          </button>
          <div className="flex items-center gap-2 mb-1">
            <div className="flex items-center text-yellow-400 bg-black/60 px-2 py-1 rounded text-[10px] font-bold">
              <Star size={10} className="fill-yellow-400 mr-1" />
              {movie.vote_average?.toFixed(1)}
            </div>
            <span className="text-gray-300 text-[10px]">{movie.release_date?.split('-')[0] || 'N/A'}</span>
          </div>
          <h3 className="text-white font-bold text-xs line-clamp-2">{movie.title}</h3>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-gray-100 font-sans">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-black/90 backdrop-blur-md border-b border-gray-800">
        <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => { setSearchQuery(""); setPage(1); setActiveTab("discover"); }}>
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <Film className="text-white" size={20} />
            </div>
            <h1 className="text-xl font-black tracking-tighter">CINE<span className="text-blue-500">SCOPE</span></h1>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
            <input 
              type="text"
              placeholder="Search movies..."
              className="w-full bg-gray-900 border border-gray-800 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <nav className="flex bg-gray-900 p-1 rounded-full border border-gray-800">
            <button 
              onClick={() => setActiveTab("discover")}
              className={`px-5 py-1.5 rounded-full text-xs font-bold transition-all ${activeTab === 'discover' ? 'bg-blue-600 text-white' : 'text-gray-400'}`}
            >
              Browse
            </button>
            <button 
              onClick={() => setActiveTab("favorites")}
              className={`px-5 py-1.5 rounded-full text-xs font-bold transition-all ${activeTab === 'favorites' ? 'bg-blue-600 text-white' : 'text-gray-400'}`}
            >
              Watchlist ({favorites.length})
            </button>
          </nav>
        </div>
      </header>

      {/* Main Grid */}
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">
            {activeTab === 'discover' ? (searchQuery ? `Results for "${searchQuery}"` : "Discover Movies") : "My Watchlist"}
          </h2>
        </div>

        {activeTab === 'favorites' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {favorites.map(movie => <MovieCard key={movie.id} movie={movie} />)}
            {favorites.length === 0 && (
              <div className="col-span-full py-20 text-center text-gray-600">
                Your watchlist is empty. Heart some movies to see them here!
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {movies.map((movie, idx) => (
                <MovieCard key={`${movie.id}-${idx}`} movie={movie} />
              ))}
            </div>

            {/* Load More Button */}
            {movies.length > 0 && page < totalPages && (
              <div className="mt-12 flex justify-center pb-12">
                <button 
                  onClick={() => setPage(prev => prev + 1)}
                  disabled={loading}
                  className="flex items-center gap-2 px-8 py-3 bg-gray-900 border border-gray-800 rounded-xl font-bold hover:bg-gray-800 hover:border-blue-500/50 transition-all disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={20} />
                  ) : (
                    <Plus size={20} />
                  )}
                  {loading ? "Loading..." : "Load More Movies"}
                </button>
              </div>
            )}

            {loading && movies.length === 0 && (
              <div className="flex justify-center py-20">
                <Loader2 className="animate-spin text-blue-500" size={40} />
              </div>
            )}
          </>
        )}
      </main>

      {/* Modal View */}
      {selectedMovie && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-sm">
          <div className="bg-gray-900 w-full max-w-3xl max-h-[90vh] rounded-2xl overflow-hidden relative border border-gray-800 flex flex-col md:flex-row shadow-2xl">
            <button onClick={() => setSelectedMovie(null)} className="absolute top-4 right-4 z-10 p-2 bg-black/50 rounded-full text-white hover:bg-white/10">
              <X size={20} />
            </button>
            <div className="w-full md:w-2/5">
              <img 
                src={selectedMovie.poster_path ? `${IMAGE_BASE_URL}${selectedMovie.poster_path}` : 'https://via.placeholder.com/500x750?text=No+Poster'} 
                className="w-full h-full object-cover" 
                alt={selectedMovie.title} 
              />
            </div>
            <div className="w-full md:w-3/5 p-6 md:p-8 overflow-y-auto">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-yellow-400 flex items-center font-bold">
                  <Star size={16} className="fill-current mr-1" /> {selectedMovie.vote_average?.toFixed(1)}
                </span>
                <span className="text-gray-500 text-sm">{selectedMovie.release_date}</span>
              </div>
              <h2 className="text-2xl font-black mb-4">{selectedMovie.title}</h2>
              <p className="text-gray-400 text-sm leading-relaxed mb-6">{selectedMovie.overview}</p>
              <button 
                onClick={(e) => toggleFavorite(e, selectedMovie)}
                className={`w-full py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2 ${
                  favorites.find(f => f.id === selectedMovie.id) ? "bg-red-500 text-white" : "bg-white text-black"
                }`}
              >
                <Heart size={18} className={favorites.find(f => f.id === selectedMovie.id) ? "fill-current" : ""} />
                {favorites.find(f => f.id === selectedMovie.id) ? "Remove from Watchlist" : "Add to Watchlist"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;