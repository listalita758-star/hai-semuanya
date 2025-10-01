
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="text-center">
      <h1 className="text-4xl sm:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-500">
        AI Image Editor
      </h1>
      <p className="mt-2 text-lg text-gray-400">
        Transform your images with the power of generative AI.
      </p>
    </header>
  );
};
