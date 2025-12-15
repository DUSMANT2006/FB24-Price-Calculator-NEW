import React from 'react';
import { Calculator } from './components/Calculator';

function App() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-8 px-4 sm:px-6 lg:px-8">
      <Calculator />
      
      <footer className="mt-auto pt-8 text-center text-gray-400 text-xs">
        <p>© {new Date().getFullYear()} FashionBeats24. Internal Seller Tool.</p>
      </footer>
    </div>
  );
}

export default App;
