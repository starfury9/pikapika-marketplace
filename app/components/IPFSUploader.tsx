'use client';

import { useState } from 'react';
import Image from 'next/image';

interface IPFSUploaderProps {
  onUpload: (uri: string) => void;
  disabled?: boolean;
}

export function IPFSUploader({ onUpload, disabled }: IPFSUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState('');

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    
    try {
      // Create form data
      const formData = new FormData();
      formData.append('file', file);

      // Upload to Pinata (free IPFS service)
      const response = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
        method: 'POST',
        headers: {
          'pinata_api_key': 'YOUR_PINATA_API_KEY', // You'll need to get this
          'pinata_secret_api_key': 'YOUR_PINATA_SECRET', // You'll need to get this
        },
        body: formData,
      });

      const result = await response.json();
      const imageHash = result.IpfsHash;
      const imageUri = `https://gateway.pinata.cloud/ipfs/${imageHash}`;
      setImageUrl(imageUri);

      // Create metadata
      const metadata = {
        name: `Pikapika NFT #${Date.now()}`,
        description: "A cool gaming NFT from Pikapika marketplace",
        image: imageUri,
        attributes: [
          {
            trait_type: "Rarity",
            value: "Common"
          },
          {
            trait_type: "Collection",
            value: "Pikapika"
          }
        ]
      };

      // Upload metadata
      const metadataResponse = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'pinata_api_key': 'YOUR_PINATA_API_KEY',
          'pinata_secret_api_key': 'YOUR_PINATA_SECRET',
        },
        body: JSON.stringify(metadata),
      });

      const metadataResult = await metadataResponse.json();
      const tokenUri = `https://gateway.pinata.cloud/ipfs/${metadataResult.IpfsHash}`;
      
      onUpload(tokenUri);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-gray-300 text-sm mb-2">Upload NFT Image</label>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          disabled={uploading || disabled}
          className="w-full px-4 py-3 bg-black border border-[#00ff41] rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#00ff41] disabled:opacity-50"
        />
      </div>
      
      {imageUrl && (
        <div className="mt-4">
          <Image 
            src={imageUrl} 
            alt="NFT Preview" 
            width={128}
            height={128}
            className="w-32 h-32 object-cover rounded-lg border border-[#00ff41]"
          />
        </div>
      )}
      
      {uploading && (
        <div className="text-[#00ff41] text-sm">Uploading to IPFS...</div>
      )}
    </div>
  );
}
