import React, { useState } from 'react';
import { ArrowLeft, FileText, Settings, Info } from 'lucide-react';
import PromptViewer from './PromptViewer';
import ToolDefinitionViewer from './ToolDefinitionViewer';
import ToolConfigViewer from './ToolConfigViewer';

export default function AIModelDetail({ model, onBack }) {
  const [selectedPrompt, setSelectedPrompt] = useState(null);
  const [selectedTool, setSelectedTool] = useState(null);

  // Check if config contains tool definitions
  const isToolDefinition = (config) => {
    if (!config || !config.config) return false;

    if (Array.isArray(config.config.tools)) {
      return config.config.tools.some(tool =>
        tool.name && tool.description && tool.input_schema
      );
    }

    return config.config.name && config.config.description && config.config.input_schema;
  };

  const hasPrompts = model.prompts && model.prompts.length > 0;
  const hasTools = model.tools && model.tools.length > 0;

  // If viewing a specific prompt or tool
  if (selectedPrompt) {
    return (
      <div className="ai-model-detail">
        <div className="detail-header">
          <button
            onClick={() => setSelectedPrompt(null)}
            className="back-btn"
          >
            <ArrowLeft size={20} />
            Back to {model.name}
          </button>
        </div>
        <PromptViewer prompt={selectedPrompt} />
      </div>
    );
  }

  if (selectedTool) {
    return (
      <div className="ai-model-detail">
        <div className="detail-header">
          <button
            onClick={() => setSelectedTool(null)}
            className="back-btn"
          >
            <ArrowLeft size={20} />
            Back to {model.name}
          </button>
        </div>
        {isToolDefinition(selectedTool) ? (
          <ToolDefinitionViewer config={selectedTool} />
        ) : (
          <ToolConfigViewer config={selectedTool} />
        )}
      </div>
    );
  }

  return (
    <div className="ai-model-detail">
      <div className="detail-header">
        <button onClick={onBack} className="back-btn">
          <ArrowLeft size={20} />
          Back to Models
        </button>
        <h1 className="model-title">{model.fullName || model.name}</h1>
      </div>

      <div className="model-overview">
        <div className="overview-stats">
          {hasPrompts && (
            <div className="stat-item">
              <FileText size={20} />
              <span>{model.prompts.length} System Prompt{model.prompts.length > 1 ? 's' : ''}</span>
            </div>
          )}
          {hasTools && (
            <div className="stat-item">
              <Settings size={20} />
              <span>{model.tools.length} Tool Configuration{model.tools.length > 1 ? 's' : ''}</span>
            </div>
          )}
          {model.lastModified && (
            <div className="stat-item">
              <Info size={20} />
              <span>Last updated: {new Date(model.lastModified).toLocaleDateString()}</span>
            </div>
          )}
        </div>
      </div>

      <div className="model-content-sections">
        {hasPrompts && (
          <div className="content-section">
            <div className="section-header">
              <FileText size={24} />
              <h2>System Prompts</h2>
              <span className="section-count">{model.prompts.length}</span>
            </div>

            <div className="content-grid">
              {model.prompts.map((prompt, index) => (
                <div
                  key={index}
                  className="content-item prompt-item"
                  onClick={() => setSelectedPrompt(prompt)}
                >
                  <div className="item-header">
                    <FileText size={18} />
                    <h3>{prompt.name}</h3>
                  </div>
                  <div className="item-meta">
                    <span className="file-name">{prompt.filename}</span>
                    <span className="file-size">{(prompt.size / 1024).toFixed(1)} KB</span>
                  </div>
                  <div className="item-preview">
                    {prompt.content.substring(0, 150)}...
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {hasTools && (
          <div className="content-section">
            <div className="section-header">
              <Settings size={24} />
              <h2>Tool Configurations</h2>
              <span className="section-count">{model.tools.length}</span>
            </div>

            <div className="content-grid">
              {model.tools.map((tool, index) => (
                <div
                  key={index}
                  className="content-item tool-item"
                  onClick={() => setSelectedTool(tool)}
                >
                  <div className="item-header">
                    <Settings size={18} />
                    <h3>{tool.name}</h3>
                    {isToolDefinition(tool) && (
                      <span className="tool-definition-badge">Tool Definition</span>
                    )}
                  </div>
                  <div className="item-meta">
                    <span className="file-name">{tool.filename}</span>
                    <span className="file-size">{(tool.size / 1024).toFixed(1)} KB</span>
                  </div>
                  <div className="item-preview">
                    {isToolDefinition(tool) ? (
                      <span>
                        🔧 {Array.isArray(tool.config.tools)
                          ? `${tool.config.tools.length} tool definitions`
                          : '1 tool definition'
                        }
                      </span>
                    ) : Array.isArray(tool.config) ? (
                      `Array with ${tool.config.length} items`
                    ) : (
                      `Object with ${Object.keys(tool.config || {}).length} properties`
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!hasPrompts && !hasTools && (
          <div className="empty-model-detail">
            <Info size={48} />
            <h3>No Content Available</h3>
            <p>This AI model doesn't have any system prompts or tool configurations.</p>
          </div>
        )}
      </div>
    </div>
  );
}