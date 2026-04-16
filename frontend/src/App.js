import React, { useState } from 'react';
import NameEntryModal from './components/NameEntryModal';
import WorldCanvas2D from './components/WorldCanvas2D';
import './App.css';

function App() {
  const [userName, setUserName] = useState(null);
  const [userColor, setUserColor] = useState(null);

  const handleEnterWorld = (name, color) => {
    setUserName(name);
    setUserColor(color);
  };

  return (
    <div className="App" data-testid="app-container">
      {!userName ? (
        <NameEntryModal onEnter={handleEnterWorld} />
      ) : (
        <WorldCanvas2D userName={userName} userColor={userColor} />
      )}
    </div>
  );
}

export default App;