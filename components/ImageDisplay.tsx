
import React from 'react';

interface ImageDisplayProps {
  label: string;
  imageUrl: string;
}

export const ImageDisplay: React.FC<ImageDisplayProps> = ({ label, imageUrl }) => {
  return (
    <div className="relative group">
      <span className="absolute top-2 left-2 bg-black/60 text-white text-xs font-semibold px-2 py-1 rounded-md z-10">
        {label}
      </span>
      <img
        src={imageUrl}
        alt={label}
        className="w-full h-auto object-contain rounded-xl shadow-lg border border-gray-700"
      />
    </div>
  );
};
