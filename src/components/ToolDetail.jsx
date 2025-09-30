import React, { useState } from 'react';
import { ArrowLeft, FileText, Settings, BookOpen, ChevronDown, ChevronRight } from 'lucide-react';
import PromptViewer from './PromptViewer';
import ToolConfigViewer from './ToolConfigViewer';
import ToolDefinitionViewer from './ToolDefinitionViewer';

export default function ToolDetail({ tool, onBack }) {
  const [activeTab, setActiveTab] = useState('prompts');
  const [selectedPrompt, setSelectedPrompt] = useState(null);
  const [selectedConfig, setSelectedConfig] = useState(null);

  // Check if config contains tool definitions (has tools array with name, description, input_schema)
  const isToolDefinition = (config) => {
    if (!config || !config.config) return false;

    // Check if it has a tools array
    if (Array.isArray(config.config.tools)) {
      return config.config.tools.some(tool =>
        tool.name && tool.description && tool.input_schema
      );
    }

    // Check if it's a single tool definition
    return config.config.name && config.config.description && config.config.input_schema;
  };

  const renderReadme = (content) => {
    // 简单的 Markdown 渲染
    return content
      .split('\n')
      .map((line, index) => {
        if (line.startsWith('# ')) {
          return <h1 key={index}>{line.substring(2)}</h1>;
        }
        if (line.startsWith('## ')) {
          return <h2 key={index}>{line.substring(3)}</h2>;
        }
        if (line.startsWith('### ')) {
          return <h3 key={index}>{line.substring(4)}</h3>;
        }
        if (line.startsWith('- ')) {
          return <li key={index}>{line.substring(2)}</li>;
        }
        if (line.trim() === '') {
          return <br key={index} />;
        }
        return <p key={index}>{line}</p>;
      });
  };

  return (
    <div className="tool-detail">
      <div className="tool-detail-header">
        <button onClick={onBack} className="back-btn">
          <ArrowLeft size={20} />
          Back to Tools
        </button>
        <h1>{tool.name}</h1>
      </div>

      <div className="tool-detail-tabs">
        <button
          className={activeTab === 'prompts' ? 'active' : ''}
          onClick={() => setActiveTab('prompts')}
        >
          <FileText size={16} />
          Prompts ({tool.prompts.length})
        </button>

        <button
          className={activeTab === 'configs' ? 'active' : ''}
          onClick={() => setActiveTab('configs')}
        >
          <Settings size={16} />
          Configs ({tool.tools.length})
        </button>

        {tool.readme && (
          <button
            className={activeTab === 'readme' ? 'active' : ''}
            onClick={() => setActiveTab('readme')}
          >
            <BookOpen size={16} />
            README
          </button>
        )}
      </div>

      <div className="tool-detail-content">
        {activeTab === 'prompts' && (
          <div className="prompts-section">
            {selectedPrompt ? (
              <div>
                <button
                  onClick={() => setSelectedPrompt(null)}
                  className="back-to-list-btn"
                >
                  <ArrowLeft size={16} />
                  Back to prompts list
                </button>
                <PromptViewer prompt={selectedPrompt} />
              </div>
            ) : (
              <div className="prompts-list">
                {tool.prompts.length === 0 ? (
                  <p className="empty-state">No prompts found for this tool.</p>
                ) : (
                  tool.prompts.map((prompt, index) => (
                    <div
                      key={index}
                      className="prompt-item"
                      onClick={() => setSelectedPrompt(prompt)}
                    >
                      <div className="prompt-item-header">
                        <h3>{prompt.name}</h3>
                        <ChevronRight size={16} />
                      </div>
                      <div className="prompt-item-meta">
                        <span className="filename">{prompt.filename}</span>
                        <span className="file-size">
                          {(prompt.size / 1024).toFixed(1)} KB
                        </span>
                      </div>
                      <div className="prompt-preview">
                        {prompt.content.substring(0, 200)}...
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'configs' && (
          <div className="configs-section">
            {selectedConfig ? (
              <div>
                <button
                  onClick={() => setSelectedConfig(null)}
                  className="back-to-list-btn"
                >
                  <ArrowLeft size={16} />
                  Back to configs list
                </button>
                {isToolDefinition(selectedConfig) ? (
                  <ToolDefinitionViewer config={selectedConfig} />
                ) : (
                  <ToolConfigViewer config={selectedConfig} />
                )}
              </div>
            ) : (
              <div className="configs-list">
                {tool.tools.length === 0 ? (
                  <p className="empty-state">No configurations found for this tool.</p>
                ) : (
                  tool.tools.map((config, index) => (
                    <div
                      key={index}
                      className="config-item"
                      onClick={() => setSelectedConfig(config)}
                    >
                      <div className="config-item-header">
                        <h3>{config.name}</h3>
                        <ChevronRight size={16} />
                      </div>
                      <div className="config-item-meta">
                        <span className="filename">{config.filename}</span>
                        <span className="file-size">
                          {(config.size / 1024).toFixed(1)} KB
                        </span>
                      </div>
                      <div className="config-preview">
                        {isToolDefinition(config) ? (
                          <span className="config-type-badge tool-definition">
                            🔧 Tool Definition - {Array.isArray(config.config.tools) ? `${config.config.tools.length} tools` : '1 tool'}
                          </span>
                        ) : Array.isArray(config.config) ? (
                          `Array with ${config.config.length} items`
                        ) : (
                          `Object with ${Object.keys(config.config || {}).length} properties`
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'readme' && tool.readme && (
          <div className="readme-section">
            <div className="readme-content">
              {renderReadme(tool.readme)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}