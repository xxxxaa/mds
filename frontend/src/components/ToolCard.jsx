import React from 'react';
import { FileText, Settings, BookOpen, Calendar } from 'lucide-react';

export default function ToolCard({ tool, onClick }) {
  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    return new Date(dateString).toLocaleDateString();
  };

  const getToolIcon = (toolName) => {
    const name = toolName.toLowerCase();
    if (name.includes('claude')) return '🤖';
    if (name.includes('cursor')) return '🖱️';
    if (name.includes('vscode')) return '📝';
    if (name.includes('devin')) return '🔧';
    if (name.includes('replit')) return '💻';
    if (name.includes('notion')) return '📔';
    return '⚡';
  };

  return (
    <div
      className="tool-card"
      onClick={() => onClick(tool)}
    >
      <div className="tool-header">
        <span className="tool-icon">{getToolIcon(tool.name)}</span>
        <h3 className="tool-name">{tool.name}</h3>
      </div>

      <div className="tool-stats">
        <div className="stat-item">
          <FileText size={16} />
          <span>{tool.prompts.length} prompts</span>
        </div>
        <div className="stat-item">
          <Settings size={16} />
          <span>{tool.tools.length} configs</span>
        </div>
        {tool.readme && (
          <div className="stat-item">
            <BookOpen size={16} />
            <span>Has README</span>
          </div>
        )}
      </div>

      {tool.lastModified && (
        <div className="tool-footer">
          <Calendar size={14} />
          <span className="last-modified">
            Updated {formatDate(tool.lastModified)}
          </span>
        </div>
      )}
    </div>
  );
}