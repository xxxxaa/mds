import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, BarChart3, Grid, List } from 'lucide-react';
import AIModelCard from './AIModelCard';
import { fetchToolsData, fetchStatsData, categorizeTools } from '../utils/clientDataParser';

export default function HomePage() {
  const navigate = useNavigate();
  const [models, setModels] = useState([]);
  const [stats, setStats] = useState(null);
  const [filteredModels, setFilteredModels] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [modelsData, statsData] = await Promise.all([
        fetchToolsData(),
        fetchStatsData()
      ]);

      setModels(modelsData);
      setStats(statsData);
      setFilteredModels(modelsData);
    } catch (err) {
      setError('Failed to load data');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    filterModels();
  }, [models, searchQuery, selectedCategory]);

  const filterModels = () => {
    let filtered = models;

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(model =>
        model.name.toLowerCase().includes(query) ||
        (model.prompts && model.prompts.some(prompt =>
          prompt.name.toLowerCase().includes(query) ||
          prompt.content.toLowerCase().includes(query)
        )) ||
        (model.tools && model.tools.some(config =>
          config.name.toLowerCase().includes(query) ||
          JSON.stringify(config.config).toLowerCase().includes(query)
        ))
      );
    }

    // Apply category filter
    if (selectedCategory !== 'all') {
      const categories = categorizeTools(models);
      filtered = categories[selectedCategory] || [];
    }

    setFilteredModels(filtered);
  };

  const handleModelClick = (model) => {
    navigate(`/model/${model.slug}`);
  };

  const categories = models.length > 0 ? categorizeTools(models) : {};

  if (loading) {
    return (
      <div className="app loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading AI tools data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app error">
        <div className="error-message">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={loadData}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>AI Models Prompts & Tools</h1>
          <p>Explore system prompts and tool definitions from various AI development platforms</p>
        </div>

        {stats && (
          <div className="stats-bar">
            <div className="stat">
              <BarChart3 size={20} />
              <span>{stats.totalTools} AI Models</span>
            </div>
            <div className="stat">
              <span>{stats.totalPrompts} System Prompts</span>
            </div>
            <div className="stat">
              <span>{stats.totalToolConfigs} Tool Configs</span>
            </div>
            <div className="stat">
              <span>{stats.toolsWithReadme} with README</span>
            </div>
          </div>
        )}
      </header>

      <div className="app-content">
        <div className="controls">
          <div className="search-bar">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search tools, prompts, or configurations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filters">
            <div className="category-filter">
              <Filter size={16} />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="all">All Categories</option>
                {Object.keys(categories).map(category => (
                  <option key={category} value={category}>
                    {category} ({categories[category].length})
                  </option>
                ))}
              </select>
            </div>

            <div className="view-toggle">
              <button
                className={viewMode === 'grid' ? 'active' : ''}
                onClick={() => setViewMode('grid')}
              >
                <Grid size={16} />
              </button>
              <button
                className={viewMode === 'list' ? 'active' : ''}
                onClick={() => setViewMode('list')}
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="results-info">
          <p>
            Showing {filteredModels.length} of {models.length} AI models
            {searchQuery && (
              <span> for "{searchQuery}"</span>
            )}
            {selectedCategory !== 'all' && (
              <span> in {selectedCategory}</span>
            )}
          </p>
        </div>

        <div className={`models-grid ${viewMode}`}>
          {filteredModels.length === 0 ? (
            <div className="empty-state">
              <h3>No models found</h3>
              <p>Try adjusting your search or filter criteria</p>
            </div>
          ) : (
            filteredModels.map((model) => (
              <AIModelCard
                key={model.slug}
                model={model}
                onClick={handleModelClick}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}