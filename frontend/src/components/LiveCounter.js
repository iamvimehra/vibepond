import React from 'react';

const LiveCounter = ({ count }) => {
  return (
    <div 
      className="fixed top-8 left-1/2 -translate-x-1/2 z-50 bg-black/60 backdrop-blur-xl border border-white/10 px-6 py-3 rounded-full flex items-center gap-3"
      data-testid="live-counter"
    >
      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
      <span className="font-mono text-sm font-medium">
        {count} {count === 1 ? 'person' : 'people'} in the world
      </span>
    </div>
  );
};

export default LiveCounter;