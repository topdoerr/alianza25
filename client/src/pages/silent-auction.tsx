import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, DollarSign, Users, Award } from "lucide-react";
import type { SilentAuctionItem } from "@shared/schema";

export default function SilentAuction() {
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Fetch real silent auction items from database
  const { data: auctionItems = [], isLoading } = useQuery<SilentAuctionItem[]>({
    queryKey: ["/api/silent-auction/items"],
  });

  const categories = [
    { key: "all", label: "All Items" },
    { key: "Travel", label: "Travel" },
    { key: "Art", label: "Art" },
    { key: "Experience", label: "Experiences" },
    { key: "Jewelry", label: "Jewelry" },
    { key: "Entertainment", label: "Entertainment" },
    { key: "General", label: "General" }
  ];

  const filteredItems = selectedCategory === "all" 
    ? auctionItems 
    : auctionItems.filter(item => item.category === selectedCategory);

  const getCategoryColor = (category: string | null) => {
    const colors: Record<string, string> = {
      Travel: "bg-blue-100 text-blue-800",
      Art: "bg-purple-100 text-purple-800", 
      Experience: "bg-green-100 text-green-800",
      Jewelry: "bg-yellow-100 text-yellow-800",
      Entertainment: "bg-pink-100 text-pink-800",
      General: "bg-gray-100 text-gray-800"
    };
    return colors[category || "General"] || "bg-gray-100 text-gray-800";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-alianza-cream to-orange-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-alianza-cream to-orange-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bebas tracking-wide text-alianza-brown mb-6">Silent Auction</h1>
          <p className="text-xl text-alianza-brown/80 max-w-3xl mx-auto leading-relaxed">
            Bid on unique experiences, artworks, and exclusive items while supporting our mission. 
            All proceeds benefit the Alianza Center's community programs.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-12">
          <Card className="text-center p-6 bg-white/80 backdrop-blur-sm shadow-lg border-0">
            <div className="w-12 h-12 bg-alianza-earth-gradient rounded-lg flex items-center justify-center mx-auto mb-4">
              <Award className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-bold text-alianza-brown">{auctionItems.length}</div>
            <div className="text-alianza-brown/70">Items Available</div>
          </Card>
          
          <Card className="text-center p-6 bg-white/80 backdrop-blur-sm shadow-lg border-0">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4 bg-[#8b7355]">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-bold text-alianza-brown">
              ${auctionItems.reduce((sum, item) => sum + item.currentBid, 0).toLocaleString()}
            </div>
            <div className="text-alianza-brown/70">Current Total</div>
          </Card>
          
          <Card className="text-center p-6 bg-white/80 backdrop-blur-sm shadow-lg border-0">
            <div className="w-12 h-12 bg-alianza-earth-gradient rounded-lg flex items-center justify-center mx-auto mb-4">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-bold text-alianza-brown">
              {auctionItems.filter(item => item.isActive).length}
            </div>
            <div className="text-alianza-brown/70">Active Items</div>
          </Card>
          
          <Card className="text-center p-6 bg-white/80 backdrop-blur-sm shadow-lg border-0">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4 bg-[#8b7355]">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-bold text-alianza-brown">Oct 10</div>
            <div className="text-alianza-brown/70">Gala Night</div>
          </Card>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-3 mb-8 justify-center">
          {categories.map((category) => (
            <Button
              key={category.key}
              variant={selectedCategory === category.key ? "default" : "outline"}
              onClick={() => setSelectedCategory(category.key)}
              className={selectedCategory === category.key 
                ? "bg-alianza-earth-gradient text-white hover:opacity-90 transform hover:scale-105 transition-all" 
                : "border-alianza-brown/30 text-alianza-brown hover:bg-alianza-cream hover:border-alianza-brown/50"
              }
            >
              {category.label}
            </Button>
          ))}
        </div>

        {/* Auction Items Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <Award className="w-16 h-16 text-alianza-brown/40 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-alianza-brown mb-2">No Items Available</h3>
            <p className="text-alianza-brown/70">
              {auctionItems.length === 0 
                ? "Silent auction items will be available soon. Check back closer to the event!"
                : "No items found in this category. Try selecting a different category."
              }
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.map((item) => (
              <Card key={item.id} className="overflow-hidden hover:shadow-xl transition-all transform hover:scale-105 bg-white/80 backdrop-blur-sm border-0">
                <div className="relative">
                  {item.imageUrl && (
                    <img 
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  {item.category && (
                    <Badge className={`absolute top-3 right-3 ${getCategoryColor(item.category)}`}>
                      {item.category}
                    </Badge>
                  )}
                </div>
                
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-alianza-brown mb-2">{item.title}</h3>
                  <p className="text-alianza-brown/70 text-sm mb-4">{item.description}</p>

                  <div className="bg-alianza-cream p-4 rounded-lg mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-alianza-brown/70">Current Bid</span>
                      <span className="text-xl font-bold text-alianza-brown">${item.currentBid}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm text-alianza-brown/70">
                      <span>Starting: ${item.startingBid}</span>
                      <span>Increment: ${item.bidIncrement || 10}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-1 text-sm text-alianza-brown/70">
                      <Clock className="w-4 h-4" />
                      {item.isActive ? "Active" : "Closed"}
                    </div>
                    {item.isActive && (
                      <Badge variant="default" className="text-xs bg-green-100 text-green-800">
                        Open for Bids
                      </Badge>
                    )}
                  </div>

                  <Button 
                    className="w-full bg-alianza-earth-gradient text-white hover:opacity-90 transform hover:scale-105 transition-all"
                    disabled={!item.isActive}
                  >
                    {item.isActive ? "Place Bid" : "Bidding Closed"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* How to Participate */}
        <div className="mt-16 bg-white/80 backdrop-blur-sm p-8 rounded-xl shadow-lg border-0">
          <h3 className="text-3xl font-bebas tracking-wide text-alianza-brown mb-8 text-center">How to Participate</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-alianza-earth-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-xl">1</span>
              </div>
              <h4 className="font-bold text-alianza-brown mb-3">Browse Items</h4>
              <p className="text-alianza-brown/70 text-sm leading-relaxed">Explore our collection of unique auction items and experiences</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-[#8b7355]">
                <span className="text-white font-bold text-xl">2</span>
              </div>
              <h4 className="font-bold text-alianza-brown mb-3">Place Your Bid</h4>
              <p className="text-alianza-brown/70 text-sm leading-relaxed">Submit your bid online or at the gala event</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-alianza-earth-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-xl">3</span>
              </div>
              <h4 className="font-bold text-alianza-brown mb-3">Win & Support</h4>
              <p className="text-alianza-brown/70 text-sm leading-relaxed">Win amazing items while supporting our community programs</p>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="mt-12 text-center bg-alianza-earth-gradient text-white p-8 rounded-xl shadow-lg">
          <h3 className="text-3xl font-bebas tracking-wide mb-4">Questions About the Silent Auction?</h3>
          <p className="text-lg mb-4 opacity-90">
            Contact our team for assistance with bidding or item information
          </p>
          <div className="text-lg font-semibold">
            Email: info@alianzacenter.org | Phone: (407) 555-0123
          </div>
        </div>
      </div>
    </div>
  );
}