import React, { useState, useEffect } from 'react';
import { Pokemon, PokemonListResponse } from './types/pokemon';
import { pokemonApi } from './services/api';
import PokemonCard from './components/PokemonCard';
import SearchBar from './components/SearchBar';
import { ChevronLeft, ChevronRight, AlertCircle, RotateCcw } from 'lucide-react';

const App: React.FC = () => {
  const [searchResult, setSearchResult] = useState<Pokemon | null>(null);
  const [pokemonList, setPokemonList] = useState<PokemonListResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');

  // Load initial Pokemon list
  useEffect(() => {
    loadPokemonList(1);
  }, []);

  const loadPokemonList = async (page: number) => {
    setIsLoading(true);
    setError(null);
    setSearchResult(null);
    setSearchQuery('');
    
    try {
      const data = await pokemonApi.getPokemonList(page, 20);
      setPokemonList(data);
      setCurrentPage(page);
    } catch (err) {
      setError('Failed to load Pokemon list');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    setIsLoading(true);
    setError(null);
    setSearchQuery(query);
    
    try {
      const data = await pokemonApi.searchPokemon(query);
      setSearchResult(data);
      setPokemonList(null);
    } catch (err: any) {
      if (err.response?.status === 404) {
        setError(`Pokemon "${query}" not found`);
      } else {
        setError('Failed to search Pokemon');
      }
      setSearchResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearSearch = () => {
    setSearchResult(null);
    setSearchQuery('');
    setError(null);
    loadPokemonList(1);
  };

  const handleClearCache = async () => {
    try {
      await pokemonApi.clearCache();
      alert('Cache cleared successfully!');
    } catch (err) {
      alert('Failed to clear cache');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Pokedex</h1>
              <p className="text-gray-600 mt-2">Your ultimate Pokemon search engine</p>
            </div>
            <button
              onClick={handleClearCache}
              className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg transition-colors duration-200"
              title="Clear cache"
            >
              <RotateCcw size={18} />
              Clear Cache
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Section */}
        <section className="mb-12">
          <SearchBar onSearch={handleSearch} isLoading={isLoading} />
          
          {searchQuery && (
            <div className="text-center mt-4">
              <button
                onClick={handleClearSearch}
                className="text-blue-500 hover:text-blue-700 font-semibold"
              >
                ← Back to Pokemon list
              </button>
            </div>
          )}
        </section>

        {/* Error Display */}
        {error && (
          <div className="mb-8 bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
            <AlertCircle className="text-red-500 flex-shrink-0" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Results Section */}
        <section>
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
          ) : searchResult ? (
            // Single Pokemon Search Result
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <PokemonCard pokemon={searchResult} />
            </div>
          ) : pokemonList ? (
            // Pokemon List with Pagination
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
                {pokemonList.results.map((pokemon, index) => (
                  <div key={index} className="text-center">
                    <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
                      <div className="w-32 h-32 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                        <span className="text-gray-400 text-sm">#{index + 1 + (currentPage - 1) * 20}</span>
                      </div>
                      <h3 className="text-lg font-semibold capitalize text-gray-800">
                        {pokemon.name}
                      </h3>
                      <button
                        onClick={() => handleSearch(pokemon.name)}
                        className="mt-3 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {pokemonList.totalPages > 1 && (
                <div className="flex justify-center items-center gap-4">
                  <button
                    onClick={() => loadPokemonList(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors duration-200"
                  >
                    <ChevronLeft size={20} />
                    Previous
                  </button>
                  
                  <span className="text-gray-600">
                    Page {currentPage} of {pokemonList.totalPages}
                  </span>
                  
                  <button
                    onClick={() => loadPokemonList(currentPage + 1)}
                    disabled={currentPage === pokemonList.totalPages}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors duration-200"
                  >
                    Next
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </>
          ) : null}
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p>Powered by PokeAPI • Built with React & Node.js</p>
            <p className="mt-2 text-sm">
              Data is cached for optimal performance • Cache automatically expires after 1 hour
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;