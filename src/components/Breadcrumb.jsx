import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumb({ model = null }) {
  return (
    <nav className="breadcrumb">
      <div className="breadcrumb-content">
        <Link to="/" className="breadcrumb-item home">
          <Home size={16} />
          <span>AI Models</span>
        </Link>

        {model && (
          <>
            <ChevronRight size={14} className="breadcrumb-separator" />
            <span className="breadcrumb-item current">
              {model.fullName || model.name}
            </span>
          </>
        )}
      </div>
    </nav>
  );
}