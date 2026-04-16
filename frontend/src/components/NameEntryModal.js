import React, { useState } from 'react';

const AVATAR_COLORS = [
  '#EF4444', '#F97316', '#EAB308', '#22C55E',
  '#06B6D4', '#3B82F6', '#A855F7', '#EC4899'
];

const NameEntryModal = ({ onEnter }) => {
  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState(AVATAR_COLORS[0]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) {
      onEnter(name.trim(), selectedColor);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        backgroundImage: 'url(https://static.prod-images.emergentagent.com/jobs/30982453-767b-45b5-b8d7-95e6d0fa830f/images/128126487637a5ac48f78a20e4d8adba7b5be50b87543224e9468b095a6cfc24.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
      data-testid="name-entry-modal"
    >
      <div className="absolute inset-0 bg-[#0f0f0f]/80"></div>
      
      <div className="relative z-10 bg-black/60 backdrop-blur-xl border border-white/10 p-12 max-w-md w-full mx-4 rounded-sm">
        <h1 className="text-5xl font-bold mb-2 tracking-tighter text-center" data-testid="app-title">
          Vibepond
        </h1>
        <p className="text-white/60 text-center mb-8 text-sm">Enter the spatial world</p>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="block text-sm font-medium mb-3 text-white/90">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full bg-transparent border-b-2 border-white/30 focus:border-white outline-none text-3xl py-2 transition-colors duration-200 placeholder:text-white/20"
              autoFocus
              data-testid="name-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-4 text-white/90">Avatar Color</label>
            <div className="grid grid-cols-4 gap-4">
              {AVATAR_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`w-full aspect-square rounded-full transition-all duration-200 ${
                    selectedColor === color
                      ? 'ring-2 ring-white ring-offset-4 ring-offset-black scale-110'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: color }}
                  data-testid={`color-${color}`}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!name.trim()}
            className="w-full bg-white text-black py-4 font-semibold text-lg rounded-sm hover:-translate-y-1 hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:hover:translate-y-0 disabled:cursor-not-allowed"
            data-testid="enter-world-button"
          >
            Enter World
          </button>
        </form>
      </div>
    </div>
  );
};

export default NameEntryModal;