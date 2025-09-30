import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AIModelDetail from './AIModelDetail';
import Breadcrumb from './Breadcrumb';
import { fetchToolsData } from '../utils/clientDataParser';

export default function ModelPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [model, setModel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadModelData();
  }, [slug]);

  const loadModelData = async () => {
    try {
      setLoading(true);
      const models = await fetchToolsData();
      const foundModel = models.find(m => m.slug === slug);

      if (!foundModel) {
        setError('Model not found');
      } else {
        setModel(foundModel);
      }
    } catch (err) {
      setError('Failed to load model data');
      console.error('Error loading model:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  if (loading) {
    return (
      <div className="app loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading model data...</p>
        </div>
      </div>
    );
  }

  if (error || !model) {
    return (
      <div className="app error">
        <div className="error-message">
          <h2>Error</h2>
          <p>{error || 'Model not found'}</p>
          <button onClick={handleBack}>Back to Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <Breadcrumb model={model} />
      <AIModelDetail
        model={model}
        onBack={handleBack}
      />
    </div>
  );
}