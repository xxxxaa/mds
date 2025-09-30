import React, { useState } from 'react';
import { Copy, Download, Eye, Code } from 'lucide-react';

export default function PromptViewer({ prompt }) {
  const [viewMode, setViewMode] = useState('formatted');
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(prompt.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const downloadPrompt = () => {
    const element = document.createElement('a');
    const file = new Blob([prompt.content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = prompt.filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const parsePromptSections = (content) => {
    const lines = content.split('\n');
    const sections = [];
    let currentSection = null;

    lines.forEach((line, index) => {
      if (line.match(/^#+\s/)) {
        if (currentSection) {
          sections.push(currentSection);
        }
        currentSection = {
          title: line.replace(/^#+\s*/, ''),
          level: (line.match(/^#+/) || [''])[0].length,
          content: [],
          startLine: index
        };
      } else if (currentSection) {
        currentSection.content.push(line);
      } else {
        if (!sections.length) {
          sections.push({
            title: 'Content',
            level: 1,
            content: [line],
            startLine: 0
          });
        } else {
          sections[0].content.push(line);
        }
      }
    });

    if (currentSection) {
      sections.push(currentSection);
    }

    return sections.map(section => ({
      ...section,
      content: section.content.join('\n').trim()
    }));
  };

  const sections = parsePromptSections(prompt.content);

  return (
    <div className="prompt-viewer">
      <div className="prompt-header">
        <div className="prompt-info">
          <h3>{prompt.name}</h3>
          <div className="prompt-meta">
            <span className="filename">{prompt.filename}</span>
            <span className="file-size">{formatSize(prompt.size)}</span>
            {prompt.lastModified && (
              <span className="last-modified">
                Modified: {new Date(prompt.lastModified).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>

        <div className="prompt-actions">
          <div className="view-mode-toggle">
            <button
              className={viewMode === 'formatted' ? 'active' : ''}
              onClick={() => setViewMode('formatted')}
            >
              <Eye size={16} />
              Formatted
            </button>
            <button
              className={viewMode === 'raw' ? 'active' : ''}
              onClick={() => setViewMode('raw')}
            >
              <Code size={16} />
              Raw
            </button>
          </div>

          <button onClick={copyToClipboard} className="action-btn">
            <Copy size={16} />
            {copied ? 'Copied!' : 'Copy'}
          </button>

          <button onClick={downloadPrompt} className="action-btn">
            <Download size={16} />
            Download
          </button>
        </div>
      </div>

      <div className="prompt-content">
        {viewMode === 'formatted' ? (
          <div className="formatted-content">
            {sections.map((section, index) => (
              <div key={index} className={`section level-${section.level}`}>
                <h4 className={`section-title h${section.level}`}>
                  {section.title}
                </h4>
                <pre className="section-content">{section.content}</pre>
              </div>
            ))}
          </div>
        ) : (
          <pre className="raw-content">{prompt.content}</pre>
        )}
      </div>
    </div>
  );
}