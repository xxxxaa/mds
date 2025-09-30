import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Settings, Calendar, ChevronRight } from 'lucide-react';

export default function AIModelCard({ model, onClick }) {
  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    return new Date(dateString).toLocaleDateString();
  };

  const getModelIcon = (modelName) => {
    const name = modelName.toLowerCase();
    if (name.includes('claude')) return '🤖';
    if (name.includes('cursor')) return '🖱️';
    if (name.includes('vscode')) return '📝';
    if (name.includes('devin')) return '🔧';
    if (name.includes('replit')) return '💻';
    if (name.includes('notion')) return '📔';
    if (name.includes('xcode')) return '🔨';
    if (name.includes('cluely')) return '🔍';
    return '⚡';
  };

  const hasPrompts = model.prompts && model.prompts.length > 0;
  const hasTools = model.tools && model.tools.length > 0;

  return (
    <Link to={`/model/${model.slug}`} className="ai-model-card-link">
      <div className="ai-model-card">
        <div className="model-header">
          <div className="model-icon-name">
            <span className="model-icon">{getModelIcon(model.name)}</span>
            <div className="model-name-container">
              <h3 className="model-name">{model.fullName || model.name}</h3>
              {model.parentCollection && (
                <span className="parent-collection">from {model.parentCollection}</span>
              )}
            </div>
          </div>
          <ChevronRight size={20} className="arrow-icon" />
        </div>

        <div className="model-content">
          <div className="content-main">
            <div className="content-types">
              {hasPrompts && (
                <div className="content-type prompts">
                  <FileText size={16} />
                  <span>{model.prompts.length} Prompt{model.prompts.length > 1 ? 's' : ''}</span>
                </div>
              )}

              {hasTools && (
                <div className="content-type tools">
                  <Settings size={16} />
                  <span>{model.tools.length} Tool Config{model.tools.length > 1 ? 's' : ''}</span>
                </div>
              )}
            </div>

            {(!hasPrompts && !hasTools) && (
              <div className="empty-model">
                <span>No content available</span>
              </div>
            )}
          </div>

          <div className="model-footer">
            <Calendar size={14} />
            <span className="last-modified">
              Updated {formatDate(model.lastModified || 'Unknown')}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}