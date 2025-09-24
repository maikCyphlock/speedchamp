import React from 'react';

interface FullscreenLoaderProps {
  loadingText?: string;
}

const FullscreenLoader: React.FC<FullscreenLoaderProps> = ({
  loadingText = 'Cargando...',
}) => {
  return (
    <div 
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm transition-opacity duration-300"
      role="status"
      aria-hidden="true"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="relative">
        {/* Apple-style spinner */}
        <div className="h-12 w-12 border-4 border-gray-200 rounded-full">
          <div className="h-full w-full border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
        </div>
        
        {/* Accessible loading text */}
        <span className="sr-only">{loadingText}</span>
      </div>
      
      {/* Optional: Visible loading text */}
      {loadingText && (
        <p className="mt-4 text-sm font-medium text-gray-600">
          {loadingText}
        </p>
      )}
    </div>
  );
};

export default FullscreenLoader;