import type { ReactNode } from 'react';

interface WireframeLayoutProps {
  title: string;
  children: ReactNode;
  showBackButton?: boolean;
  onBack?: () => void;
}

export function WireframeLayout({ title, children, showBackButton = false, onBack }: WireframeLayoutProps) {
  return (
    <div className="min-h-screen bg-white border border-gray-300">
      {/* Header */}
      <div className="border-b-2 border-gray-400 p-4 bg-gray-100">
        <div className="flex items-center gap-4">
          {showBackButton && (
            <button 
              onClick={onBack}
              className="border-2 border-gray-400 px-4 py-2 bg-white hover:bg-gray-50"
            >
              ← Back
            </button>
          )}
          <h1 className="text-2xl font-medium">{title}</h1>
        </div>
      </div>
      
      {/* Content */}
      <div className="p-4">
        {children}
      </div>
    </div>
  );
}