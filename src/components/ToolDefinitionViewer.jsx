import React, { useState } from 'react';
import {
  Copy, Download, Eye, Code, ChevronDown, ChevronRight,
  Settings, FileText, Hash, Type, List, CheckSquare
} from 'lucide-react';

export default function ToolDefinitionViewer({ config }) {
  const [viewMode, setViewMode] = useState('visual');
  const [copied, setCopied] = useState(false);
  const [expandedPaths, setExpandedPaths] = useState(new Set(['root']));

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(config.config, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const downloadConfig = () => {
    const element = document.createElement('a');
    const file = new Blob([JSON.stringify(config.config, null, 2)], { type: 'application/json' });
    element.href = URL.createObjectURL(file);
    element.download = config.filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const toggleExpanded = (path) => {
    const newExpanded = new Set(expandedPaths);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedPaths(newExpanded);
  };

  const getTypeIcon = (type, format) => {
    switch (type) {
      case 'string': return <Type size={16} className="type-icon string" />;
      case 'number': return <Hash size={16} className="type-icon number" />;
      case 'integer': return <Hash size={16} className="type-icon integer" />;
      case 'boolean': return <CheckSquare size={16} className="type-icon boolean" />;
      case 'array': return <List size={16} className="type-icon array" />;
      case 'object': return <Settings size={16} className="type-icon object" />;
      default: return <FileText size={16} className="type-icon default" />;
    }
  };

  const renderSchema = (schema, path = 'root', level = 0, isRequired = false) => {
    if (!schema || typeof schema !== 'object') {
      return <span className="schema-primitive">{String(schema)}</span>;
    }

    const isExpanded = expandedPaths.has(path);

    return (
      <div className="schema-container" style={{ marginLeft: `${level * 20}px` }}>
        <div className="schema-header" onClick={() => toggleExpanded(path)}>
          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          {getTypeIcon(schema.type)}
          <span className="schema-type">{schema.type}</span>
          {isRequired && <span className="required-badge">required</span>}
          {schema.description && (
            <span className="schema-description">{schema.description}</span>
          )}
        </div>

        {isExpanded && (
          <div className="schema-content">
            {/* Basic properties */}
            {schema.format && (
              <div className="schema-property">
                <strong>Format:</strong> <code>{schema.format}</code>
              </div>
            )}

            {schema.enum && (
              <div className="schema-property">
                <strong>Enum:</strong>
                <div className="enum-values">
                  {schema.enum.map((value, index) => (
                    <code key={index} className="enum-value">{JSON.stringify(value)}</code>
                  ))}
                </div>
              </div>
            )}

            {/* String constraints */}
            {schema.type === 'string' && (
              <>
                {schema.minLength !== undefined && (
                  <div className="schema-property">
                    <strong>Min Length:</strong> {schema.minLength}
                  </div>
                )}
                {schema.maxLength !== undefined && (
                  <div className="schema-property">
                    <strong>Max Length:</strong> {schema.maxLength}
                  </div>
                )}
                {schema.pattern && (
                  <div className="schema-property">
                    <strong>Pattern:</strong> <code>{schema.pattern}</code>
                  </div>
                )}
              </>
            )}

            {/* Number constraints */}
            {(schema.type === 'number' || schema.type === 'integer') && (
              <>
                {schema.minimum !== undefined && (
                  <div className="schema-property">
                    <strong>Minimum:</strong> {schema.minimum}
                  </div>
                )}
                {schema.maximum !== undefined && (
                  <div className="schema-property">
                    <strong>Maximum:</strong> {schema.maximum}
                  </div>
                )}
              </>
            )}

            {/* Array properties */}
            {schema.type === 'array' && (
              <>
                {schema.minItems !== undefined && (
                  <div className="schema-property">
                    <strong>Min Items:</strong> {schema.minItems}
                  </div>
                )}
                {schema.maxItems !== undefined && (
                  <div className="schema-property">
                    <strong>Max Items:</strong> {schema.maxItems}
                  </div>
                )}
                {schema.items && (
                  <div className="schema-property">
                    <strong>Items:</strong>
                    {renderSchema(schema.items, `${path}.items`, level + 1)}
                  </div>
                )}
              </>
            )}

            {/* Object properties */}
            {schema.type === 'object' && (
              <>
                {schema.properties && (
                  <div className="schema-property">
                    <strong>Properties:</strong>
                    <div className="object-properties">
                      {Object.entries(schema.properties).map(([propName, propSchema]) => (
                        <div key={propName} className="property-item">
                          <span className="property-name">{propName}</span>
                          {renderSchema(
                            propSchema,
                            `${path}.properties.${propName}`,
                            level + 1,
                            schema.required?.includes(propName)
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {schema.required && (
                  <div className="schema-property">
                    <strong>Required:</strong>
                    <div className="required-fields">
                      {schema.required.map((field, index) => (
                        <code key={index} className="required-field">{field}</code>
                      ))}
                    </div>
                  </div>
                )}

                {schema.additionalProperties !== undefined && (
                  <div className="schema-property">
                    <strong>Additional Properties:</strong>
                    <code>{JSON.stringify(schema.additionalProperties)}</code>
                  </div>
                )}
              </>
            )}

            {/* Default value */}
            {schema.default !== undefined && (
              <div className="schema-property">
                <strong>Default:</strong> <code>{JSON.stringify(schema.default)}</code>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderToolCard = (tool, index) => (
    <div key={index} className="tool-card">
      <div className="tool-card-header">
        <div className="tool-info">
          <h4 className="tool-name">{tool.name}</h4>
          <p className="tool-description">{tool.description}</p>
        </div>
        <div className="tool-badge">
          <Settings size={16} />
          Tool
        </div>
      </div>

      {tool.input_schema && (
        <div className="tool-schema">
          <h5>Input Schema</h5>
          {renderSchema(tool.input_schema, `tool-${index}`, 0)}
        </div>
      )}
    </div>
  );

  const tools = config.config.tools || [];
  const isToolsArray = Array.isArray(tools);

  return (
    <div className="tool-definition-viewer">
      <div className="tool-definition-header">
        <div className="tool-definition-info">
          <h3>{config.name}</h3>
          <div className="tool-definition-meta">
            <span className="filename">{config.filename}</span>
            <span className="file-size">{formatSize(config.size)}</span>
            {config.lastModified && (
              <span className="last-modified">
                Modified: {new Date(config.lastModified).toLocaleDateString()}
              </span>
            )}
            {isToolsArray && (
              <span className="tools-count">{tools.length} tools</span>
            )}
          </div>
        </div>

        <div className="tool-definition-actions">
          <div className="view-mode-toggle">
            <button
              className={viewMode === 'visual' ? 'active' : ''}
              onClick={() => setViewMode('visual')}
            >
              <Eye size={16} />
              Visual
            </button>
            <button
              className={viewMode === 'raw' ? 'active' : ''}
              onClick={() => setViewMode('raw')}
            >
              <Code size={16} />
              Raw JSON
            </button>
          </div>

          <button onClick={copyToClipboard} className="action-btn">
            <Copy size={16} />
            {copied ? 'Copied!' : 'Copy'}
          </button>

          <button onClick={downloadConfig} className="action-btn">
            <Download size={16} />
            Download
          </button>
        </div>
      </div>

      <div className="tool-definition-content">
        {viewMode === 'visual' ? (
          <div className="visual-content">
            {isToolsArray ? (
              <div className="tools-grid">
                {tools.map((tool, index) => renderToolCard(tool, index))}
              </div>
            ) : (
              <div className="single-config">
                <h4>Configuration</h4>
                {renderSchema(config.config, 'root', 0)}
              </div>
            )}
          </div>
        ) : (
          <pre className="raw-content">
            {JSON.stringify(config.config, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}