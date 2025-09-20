'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useAccount } from 'wagmi';
import { useUserNFTBalance, useUserNFTs, useTokenURI, useListNFT } from '../hooks/useMarketplace';

interface UserNFTsProps {
  onListSuccess?: () => void;
}

export function UserNFTs({ onListSuccess }: UserNFTsProps) {
  const { address } = useAccount();
  const [listPrice, setListPrice] = useState('');
  const [listingTokenId, setListingTokenId] = useState<bigint | null>(null);
  
  const { balance, isLoading: balanceLoading } = useUserNFTBalance(address);
  const { userNFTs, isLoading: nftsLoading } = useUserNFTs(address, balance);
  const { listNFT, isLoading: listing } = useListNFT();

  const handleListNFT = async (tokenId: bigint) => {
    if (!listPrice || parseFloat(listPrice) <= 0) {
      alert('Please enter a valid price');
      return;
    }

    try {
      await listNFT(tokenId, listPrice);
      setListPrice('');
      setListingTokenId(null);
      onListSuccess?.();
    } catch (error) {
      console.error('Error listing NFT:', error);
    }
  };

  if (!address) {
    return (
      <div className="text-center text-gray-400">
        <div className="pixelated text-xl">Connect your wallet to view your NFTs</div>
      </div>
    );
  }

  if (balanceLoading || nftsLoading) {
    return (
      <div className="text-center text-white">
        <div className="pixelated text-xl">Loading your NFTs...</div>
      </div>
    );
  }

  if (!balance || balance === 0n) {
    return (
      <div className="text-center text-gray-400">
        <div className="pixelated text-xl">You don&apos;t own any NFTs yet</div>
        <div className="text-sm mt-2">Mint an NFT to get started!</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="pixelated text-2xl font-bold text-[#ffdd00] mb-2">
          Your NFTs ({balance.toString()})
        </div>
        <div className="text-gray-300">Manage and list your NFTs for sale</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {userNFTs.map((tokenId) => (
          <UserNFTCard 
            key={tokenId.toString()}
            tokenId={tokenId}
            onList={(tokenId) => {
              setListingTokenId(tokenId);
              setListPrice('');
            }}
          />
        ))}
      </div>

      {/* List NFT Modal */}
      {listingTokenId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="glow-border bg-[#2a1a3a] p-8 rounded-lg max-w-md w-full">
            <h3 className="pixelated text-xl font-bold text-white mb-6">
              List NFT #{listingTokenId.toString()} for Sale
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-gray-300 text-sm mb-2">Price (ETH)</label>
                <input
                  type="number"
                  step="0.001"
                  value={listPrice}
                  onChange={(e) => setListPrice(e.target.value)}
                  placeholder="0.01"
                  className="w-full px-4 py-3 bg-black border border-[#00ff41] rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#00ff41]"
                />
              </div>
            </div>
            
            <div className="flex gap-4 mt-6">
              <button
                onClick={() => setListingTokenId(null)}
                className="flex-1 px-4 py-3 border border-[#00ff41] text-[#00ff41] rounded-lg hover:bg-[#00ff41] hover:text-black transition-all duration-300"
              >
                Cancel
              </button>
              <button
                onClick={() => handleListNFT(listingTokenId)}
                disabled={listing || !listPrice || parseFloat(listPrice) <= 0}
                className="flex-1 px-4 py-3 bg-[#00ff41] text-black rounded-lg hover:bg-[#00ff41] hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {listing ? 'Listing...' : 'List for Sale'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function UserNFTCard({ 
  tokenId, 
  onList 
}: { 
  tokenId: bigint; 
  onList: (tokenId: bigint) => void;
}) {
  const { tokenURI, isLoading: uriLoading } = useTokenURI(tokenId);

  return (
    <div className="glow-border bg-black rounded-lg overflow-hidden">
      {/* NFT Image */}
      <div className="relative aspect-square">
        <Image
          src="/pikapika/coc.png"
          alt={`NFT #${tokenId.toString()}`}
          fill
          className="object-cover"
        />
      </div>

      {/* NFT Info */}
      <div className="p-6">
        <h3 className="pixelated text-xl font-bold text-white mb-4">
          Pikapika NFT #{tokenId.toString()}
        </h3>
        
        <div className="text-sm text-gray-300 mb-4">
          {uriLoading ? 'Loading metadata...' : tokenURI ? 'Metadata available' : 'No metadata'}
        </div>

        <button
          onClick={() => onList(tokenId)}
          className="w-full neon-button pixelated py-3 text-black font-bold rounded-lg"
        >
          List for Sale
        </button>
      </div>
    </div>
  );
}
