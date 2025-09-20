'use client';

import { useState } from 'react';
import Image from 'next/image';

interface SimpleMetadataGeneratorProps {
  onGenerate: (uri: string) => void;
  disabled?: boolean;
}

export function SimpleMetadataGenerator({ onGenerate, disabled }: SimpleMetadataGeneratorProps) {
  const [nftName, setNftName] = useState('');
  const [nftDescription, setNftDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const generateTokenURI = () => {
    if (!nftName || !nftDescription || !imageUrl) {
      alert('Please fill in all fields');
      return;
    }

    // Create metadata object
    const metadata = {
      name: nftName,
      description: nftDescription,
      image: imageUrl,
      attributes: [
        {
          trait_type: "Collection",
          value: "Pikapika"
        },
        {
          trait_type: "Rarity",
          value: "Common"
        },
        {
          trait_type: "Created",
          value: new Date().toISOString()
        }
      ]
    };

    // Convert to data URI (base64 encoded JSON)
    const jsonString = JSON.stringify(metadata, null, 2);
    const dataUri = `data:application/json;base64,${btoa(jsonString)}`;
    
    onGenerate(dataUri);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-gray-300 text-sm mb-2">NFT Name</label>
        <input
          type="text"
          value={nftName}
          onChange={(e) => setNftName(e.target.value)}
          placeholder="My Awesome NFT"
          disabled={disabled}
          className="w-full px-4 py-3 bg-black border border-[#00ff41] rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#00ff41] disabled:opacity-50"
        />
      </div>

      <div>
        <label className="block text-gray-300 text-sm mb-2">Description</label>
        <textarea
          value={nftDescription}
          onChange={(e) => setNftDescription(e.target.value)}
          placeholder="A cool gaming NFT..."
          disabled={disabled}
          rows={3}
          className="w-full px-4 py-3 bg-black border border-[#00ff41] rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#00ff41] disabled:opacity-50"
        />
      </div>

      <div>
        <label className="block text-gray-300 text-sm mb-2">Image URL</label>
        <input
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://example.com/image.png"
          disabled={disabled}
          className="w-full px-4 py-3 bg-black border border-[#00ff41] rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#00ff41] disabled:opacity-50"
        />
        <p className="text-xs text-gray-400 mt-1">
          You can use any image URL or upload to Imgur/Cloudinary
        </p>
      </div>

      <button
        onClick={generateTokenURI}
        disabled={disabled || !nftName || !nftDescription || !imageUrl}
        className="w-full px-4 py-3 bg-[#00ff41] text-black rounded-lg hover:bg-[#00ff41] hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
      >
        Generate Token URI
      </button>

      {/* Preview */}
      {nftName && nftDescription && imageUrl && (
        <div className="mt-4 p-4 bg-black bg-opacity-50 rounded-lg border border-[#00ff41]">
          <h4 className="text-[#00ff41] font-semibold mb-2">Preview:</h4>
          <div className="text-sm text-gray-300">
            <p><strong>Name:</strong> {nftName}</p>
            <p><strong>Description:</strong> {nftDescription}</p>
            {imageUrl && (
              <div className="mt-2">
                <Image 
                  src={imageUrl} 
                  alt="Preview" 
                  width={96}
                  height={96}
                  className="w-24 h-24 object-cover rounded border"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
