'use client';

import Image from "next/image";
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useActiveListings, useMarketplaceStats, useBuyNFT, useMintNFT, formatPrice } from './hooks/useMarketplace';
import { SimpleMetadataGenerator } from './components/SimpleMetadataGenerator';
import { UserNFTs } from './components/UserNFTs';
import { useState } from 'react';

export default function Home() {
  const [showMintModal, setShowMintModal] = useState(false);
  const [mintTokenURI, setMintTokenURI] = useState('');
  const [mintAddress, setMintAddress] = useState('');
  const [showMetadataGenerator, setShowMetadataGenerator] = useState(false);
  const [activeTab, setActiveTab] = useState<'marketplace' | 'my-nfts'>('marketplace');

  // Contract hooks
  const { listings, isLoading: listingsLoading, refetch: refetchListings, error: listingsError } = useActiveListings();
  const { stats, isLoading: statsLoading, error: statsError } = useMarketplaceStats();
  const { buyNFT, isLoading: buying } = useBuyNFT();
  const { mintNFT, isLoading: minting, isSuccess: mintSuccess } = useMintNFT();

  const handleBuyNFT = async (listingId: bigint, price: string) => {
    try {
      await buyNFT(listingId, price);
      refetchListings(); // Refresh listings after purchase
    } catch (error) {
      console.error('Error buying NFT:', error);
    }
  };

  const handleMintNFT = async () => {
    if (!mintAddress || !mintTokenURI) return;
    
    try {
      await mintNFT(mintAddress, mintTokenURI);
      // Don't close modal immediately, wait for success
    } catch (error) {
      console.error('Error minting NFT:', error);
    }
  };

  // Handle successful mint
  if (mintSuccess) {
    // Close modal and refresh data when mint is successful
    setTimeout(() => {
      setShowMintModal(false);
      setMintTokenURI('');
      setMintAddress('');
      refetchListings();
    }, 2000); // Wait 2 seconds to show success
  }

  return (
    <div className="min-h-screen bg-[#2a1a3a] relative">
      {/* Header */}
      <header className="flex justify-between items-center p-6 lg:p-8">
        <div className="pixelated text-2xl lg:text-3xl font-bold text-[#ffdd00]">
          Pikapika
        </div>
        <div className="flex gap-4 items-center">
          <button 
            onClick={() => setShowMintModal(true)}
            className="pixelated px-4 py-2 bg-[#00ff41] text-black hover:bg-[#00ff41] hover:shadow-lg transition-all duration-300 font-semibold rounded-lg"
          >
            Mint NFT
          </button>
          <button 
            onClick={() => refetchListings()}
            className="pixelated px-4 py-2 border border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41] hover:text-black transition-all duration-300 font-semibold rounded-lg"
          >
            Refresh
          </button>
          <div className="custom-connect-button">
            <ConnectButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-col items-center justify-center px-4 py-12">
        {/* Title Section */}
        <div className="text-center mb-8">
          <h1 className="pixelated text-4xl lg:text-6xl font-bold text-white mb-4">
            Digital Marketplace
          </h1>
          <p className="text-lg lg:text-xl text-gray-300 max-w-2xl mx-auto">
            Discover and trade unique digital assets in the metaverse
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-12">
          <div className="glow-border bg-black bg-opacity-50 p-2 rounded-lg">
            <button
              onClick={() => setActiveTab('marketplace')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                activeTab === 'marketplace'
                  ? 'bg-[#00ff41] text-black'
                  : 'text-[#00ff41] hover:text-white'
              }`}
            >
              Marketplace
            </button>
            <button
              onClick={() => setActiveTab('my-nfts')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                activeTab === 'my-nfts'
                  ? 'bg-[#00ff41] text-black'
                  : 'text-[#00ff41] hover:text-white'
              }`}
            >
              My NFTs
            </button>
          </div>
        </div>

        {/* Content based on active tab */}
        {activeTab === 'marketplace' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {listingsError ? (
            <div className="col-span-full text-center text-red-400">
              <div className="pixelated text-xl mb-4">Error loading NFTs</div>
              <div className="text-sm">{listingsError.message}</div>
              <button 
                onClick={() => refetchListings()}
                className="mt-4 px-4 py-2 bg-[#00ff41] text-black rounded-lg hover:bg-[#00ff41] hover:shadow-lg transition-all duration-300"
              >
                Retry
              </button>
            </div>
          ) : listingsLoading ? (
            <div className="col-span-full text-center text-white">
              <div className="pixelated text-xl">Loading NFTs...</div>
            </div>
          ) : listings && listings.length > 0 ? (
            listings.map((listing, index) => (
              <div
                key={index}
                className="glow-border bg-black rounded-lg overflow-hidden transform hover:scale-105 transition-all duration-300"
              >
                {/* NFT Image */}
                <div className="relative aspect-square">
                  <Image
                    src="/pikapika/coc.png"
                    alt={`NFT #${listing.tokenId.toString()}`}
                    fill
                    className="object-cover"
                    priority
                  />
                </div>

                {/* NFT Info */}
                <div className="p-6 bg-black">
                  <h3 className="pixelated text-xl font-bold text-white mb-4">
                    Pikapika NFT #{listing.tokenId.toString()}
                  </h3>
                  
                  {/* Price Section */}
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <div className="text-sm text-gray-400 mb-1">Price</div>
                      <div className="pixelated text-2xl font-bold text-white">
                        {formatPrice(listing.price)} ETH
                      </div>
                      <div className="text-sm text-gray-300">
                        Seller: {listing.seller.slice(0, 6)}...{listing.seller.slice(-4)}
                      </div>
                    </div>
                  </div>

                  {/* Buy Button */}
                  <button 
                    onClick={() => handleBuyNFT(listing.tokenId, formatPrice(listing.price))}
                    disabled={buying}
                    className="w-full neon-button pixelated py-4 text-black font-bold text-lg rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {buying ? 'Buying...' : 'Buy Now'}
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center text-white">
              <div className="pixelated text-xl mb-4">No NFTs listed yet</div>
              <button 
                onClick={() => setShowMintModal(true)}
                className="pixelated px-6 py-3 bg-[#00ff41] text-black hover:bg-[#00ff41] hover:shadow-lg transition-all duration-300 font-semibold rounded-lg"
              >
                Mint First NFT
              </button>
            </div>
          )}
          </div>
        ) : (
          <div className="max-w-6xl mx-auto w-full">
            <UserNFTs onListSuccess={() => refetchListings()} />
          </div>
        )}

        {/* Additional Info Section */}
        <div className="mt-20 text-center max-w-4xl mx-auto">
          {statsError ? (
            <div className="text-red-400 mb-8">
              <div className="pixelated text-xl mb-2">Error loading stats</div>
              <div className="text-sm">{statsError.message}</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="glow-border bg-black bg-opacity-50 p-6 rounded-lg">
                <div className="pixelated text-2xl font-bold text-[#00ff41] mb-2">
                  {statsLoading ? '...' : (stats?.totalNFTs ? stats.totalNFTs.toString() : '0')}
                </div>
                <div className="text-gray-300">Total NFTs</div>
              </div>
              <div className="glow-border bg-black bg-opacity-50 p-6 rounded-lg">
                <div className="pixelated text-2xl font-bold text-[#00ff41] mb-2">
                  {statsLoading ? '...' : (stats?.activeListings ? stats.activeListings.toString() : '0')}
                </div>
                <div className="text-gray-300">Active Listings</div>
              </div>
              <div className="glow-border bg-black bg-opacity-50 p-6 rounded-lg">
                <div className="pixelated text-2xl font-bold text-[#00ff41] mb-2">
                  {statsLoading ? '...' : (stats?.marketplaceFeePercent ? `${Number(stats.marketplaceFeePercent) / 100}%` : '0%')}
                </div>
                <div className="text-gray-300">Platform Fee</div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 pb-8 text-center">
        <div className="pixelated text-gray-400 text-sm">
          © 2024 Pikapika. All rights reserved.
        </div>
      </footer>

      {/* Mint Modal */}
      {showMintModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="glow-border bg-[#2a1a3a] p-8 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h2 className="pixelated text-2xl font-bold text-white mb-6">Mint New NFT</h2>
            
            {!showMetadataGenerator ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Recipient Address</label>
                  <input
                    type="text"
                    value={mintAddress}
                    onChange={(e) => setMintAddress(e.target.value)}
                    placeholder="0x..."
                    className="w-full px-4 py-3 bg-black border border-[#00ff41] rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#00ff41]"
                  />
                </div>
                
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Token URI</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={mintTokenURI}
                      onChange={(e) => setMintTokenURI(e.target.value)}
                      placeholder="https://example.com/metadata.json or data:application/json;base64,..."
                      className="flex-1 px-4 py-3 bg-black border border-[#00ff41] rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#00ff41]"
                    />
                    <button
                      onClick={() => setShowMetadataGenerator(true)}
                      className="px-4 py-3 bg-[#00ff41] text-black rounded-lg hover:bg-[#00ff41] hover:shadow-lg transition-all duration-300 font-semibold whitespace-nowrap"
                    >
                      Generate
                    </button>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Use the Generate button to create metadata, or paste your own URI
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="pixelated text-xl font-bold text-white">Generate Metadata</h3>
                  <button
                    onClick={() => setShowMetadataGenerator(false)}
                    className="text-[#00ff41] hover:text-white transition-colors"
                  >
                    ← Back
                  </button>
                </div>
                
                <SimpleMetadataGenerator
                  onGenerate={(uri) => {
                    setMintTokenURI(uri);
                    setShowMetadataGenerator(false);
                  }}
                  disabled={minting}
                />
              </div>
            )}
            
            {mintSuccess ? (
              <div className="text-center py-8">
                <div className="pixelated text-2xl font-bold text-[#00ff41] mb-4">
                  🎉 NFT Minted Successfully!
                </div>
                <div className="text-gray-300 mb-4">
                  Your NFT has been minted and will appear in the marketplace shortly.
                </div>
                <div className="text-sm text-gray-400">
                  Refreshing data...
                </div>
              </div>
            ) : (
              <div className="flex gap-4 mt-6">
                <button
                  onClick={() => {
                    setShowMintModal(false);
                    setShowMetadataGenerator(false);
                    setMintTokenURI('');
                    setMintAddress('');
                  }}
                  className="flex-1 px-4 py-3 border border-[#00ff41] text-[#00ff41] rounded-lg hover:bg-[#00ff41] hover:text-black transition-all duration-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleMintNFT}
                  disabled={minting || !mintAddress || !mintTokenURI}
                  className="flex-1 px-4 py-3 bg-[#00ff41] text-black rounded-lg hover:bg-[#00ff41] hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {minting ? 'Minting...' : 'Mint NFT'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
