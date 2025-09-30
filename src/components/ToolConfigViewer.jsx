import React, { useState } from 'react';
import { Copy, Download, Eye, Code, ChevronDown, ChevronRight } from 'lucide-react';

export default function ToolConfigViewer({ config }) {
  const [viewMode, setViewMode] = useState('structured');
  const [copied, setCopied] = useState(false);
  const [expandedPaths, setExpandedPaths] = useState(new Set());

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

  const renderValue = (value, path = '', level = 0) => {
    if (value === null) return <span className="null-value">null</span>;
    if (value === undefined) return <span className="undefined-value">undefined</span>;

    if (typeof value === 'string') {
      return <span className="string-value">"{value}"</span>;
    }

    if (typeof value === 'number') {
      return <span className="number-value">{value}</span>;
    }

    if (typeof value === 'boolean') {
      return <span className="boolean-value">{value.toString()}</span>;
    }

    if (Array.isArray(value)) {
      const isExpanded = expandedPaths.has(path);
      return (
        <div className="array-container">
          <div className="array-header" onClick={() => toggleExpanded(path)}>
            {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            <span className="array-label">Array ({value.length} items)</span>
          </div>
          {isExpanded && (
            <div className="array-content" style={{ marginLeft: `${(level + 1) * 20}px` }}>
              {value.map((item, index) => (
                <div key={index} className="array-item">
                  <span className="array-index">[{index}]:</span>
                  {renderValue(item, `${path}[${index}]`, level + 1)}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (typeof value === 'object') {
      const keys = Object.keys(value);
      const isExpanded = expandedPaths.has(path);

      return (
        <div className="object-container">
          <div className="object-header" onClick={() => toggleExpanded(path)}>
            {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            <span className="object-label">Object ({keys.length} properties)</span>
          </div>
          {isExpanded && (
            <div className="object-content" style={{ marginLeft: `${(level + 1) * 20}px` }}>
              {keys.map(key => (
                <div key={key} className="object-property">
                  <span className="property-key">"{key}":</span>
                  {renderValue(value[key], `${path}.${key}`, level + 1)}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    return <span className="unknown-value">{String(value)}</span>;
  };

  const getConfigSummary = (configData) => {
    if (Array.isArray(configData)) {
      return {
        type: 'Array',
        count: configData.length,
        itemTypes: [...new Set(configData.map(item => typeof item))]
      };
    }

    if (typeof configData === 'object' && configData !== null) {
      const keys = Object.keys(configData);
      return {
        type: 'Object',
        keyCount: keys.length,
        keys: keys.slice(0, 10), // Show first 10 keys
        hasMore: keys.length > 10
      };
    }

    return {
      type: typeof configData,
      value: configData
    };
  };

  const summary = getConfigSummary(config.config);

  return (
    <div className="config-viewer">
      <div className="config-header">
        <div className="config-info">
          <h3>{config.name}</h3>
          <div className="config-meta">
            <span className="filename">{config.filename}</span>
            <span className="file-size">{formatSize(config.size)}</span>
            {config.lastModified && (
              <span className="last-modified">
                Modified: {new Date(config.lastModified).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>

        <div className="config-actions">
          <div className="view-mode-toggle">
            <button
              className={viewMode === 'structured' ? 'active' : ''}
              onClick={() => setViewMode('structured')}
            >
              <Eye size={16} />
              Structured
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

      <div className="config-summary">
        <h4>Summary</h4>
        <div className="summary-info">
          <span>Type: {summary.type}</span>
          {summary.count && <span>Items: {summary.count}</span>}
          {summary.keyCount && <span>Properties: {summary.keyCount}</span>}
          {summary.itemTypes && (
            <span>Item types: {summary.itemTypes.join(', ')}</span>
          )}
        </div>
      </div>

      <div className="config-content">
        {viewMode === 'structured' ? (
          <div className="structured-content">
            {renderValue(config.config, 'root', 0)}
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