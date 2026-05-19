import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import RestaurantCard from '../components/RestaurantCard';

const CustomerDashboard = () => {
  const navigate = useNavigate();
  const role = localStorage.getItem('userRole');
  const [restaurants, setRestaurants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Fallback for our standalone browser compiler environment
  const CardComponent = typeof RestaurantCard !== 'undefined' ? RestaurantCard : window.RestaurantCard;

  useEffect(() => {
    if (role !== 'customer') {
      navigate('/login');
    } else {
      fetchRestaurants();
    }
  }, [role, navigate]);

  const fetchRestaurants = async () => {
    try {
      const response = await fetch('http://localhost:8001/api/restaurants');
      if (!response.ok) throw new Error('Failed to fetch restaurants');
      const data = await response.json();
      setRestaurants(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Could not connect to the backend. Is it running?');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    navigate('/login');
  };

  if (role !== 'customer') {
    return null; // Don't render anything while redirecting
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-20">
      {/* Navbar */}
      <nav className="bg-white shadow-sm sticky w-full z-50 top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => navigate('/')}>
              <span className="text-2xl font-extrabold text-orange-600 tracking-tight">Crave<span className="text-gray-900">Bite</span></span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600 font-medium hidden sm:block">Hello, Customer!</span>
              <button 
                onClick={handleLogout}
                className="text-gray-500 hover:text-orange-600 transition-colors font-medium text-sm bg-gray-100 hover:bg-orange-50 px-3 py-1.5 rounded-lg"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-10 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Browse Local Flavors</h1>
            <p className="mt-2 text-gray-600">Discover top-rated restaurants near you.</p>
          </div>
          <div className="w-full sm:w-auto">
            <div className="relative">
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for restaurants..." 
                className="w-full sm:w-80 pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 shadow-sm transition-shadow"
              />
              <svg className="absolute left-3.5 top-3 w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Categories/Filters snippet */}
        <div className="flex overflow-x-auto space-x-3 mb-8 pb-2 scrollbar-hide">
          {['All', 'Burgers', 'Pizza', 'Sushi', 'Healthy', 'Mexican', 'Asian', 'Thai'].map((cat, i) => (
            <button 
              key={i} 
              onClick={() => setSelectedCategory(cat)}
              className={`whitespace-nowrap px-4 py-2 rounded-full font-medium text-sm transition-colors ${selectedCategory === cat ? 'bg-gray-900 text-white' : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300 shadow-sm'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Dashboard content grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse bg-white rounded-2xl shadow-sm border border-gray-100 h-64"></div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-600 p-6 rounded-2xl text-center border border-red-100">
            <svg className="w-12 h-12 mx-auto mb-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-lg font-bold mb-2">Oops! Something went wrong.</h3>
            <p>{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {restaurants.filter(r => {
              const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                    (r.tags && r.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())));
              const matchesCategory = selectedCategory === 'All' || 
                                      (r.tags && r.tags.includes(selectedCategory));
              return matchesSearch && matchesCategory;
            }).map(restaurant => (
              <div key={restaurant.id} className="transform hover:-translate-y-1 transition-all duration-300">
                <CardComponent restaurant={restaurant} />
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default CustomerDashboard;
