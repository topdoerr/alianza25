import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Clock, Gavel, Trophy, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { AuctionItem, Bid } from "@shared/schema";

interface BidFormData {
  bidderName: string;
  bidderEmail: string;
  bidAmount: number;
}

export default function LiveAuction() {
  const { toast } = useToast();
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [bidForms, setBidForms] = useState<Record<string, BidFormData>>({});

  // Fetch auction items
  const { data: auctionItems = [], isLoading } = useQuery<AuctionItem[]>({
    queryKey: ["/api/auction/items"],
    refetchInterval: 5000, // Refresh every 5 seconds for live updates
  });

  // Fetch bids for selected item
  const { data: bids = [] } = useQuery<Bid[]>({
    queryKey: ["/api/auction/items", selectedItem, "bids"],
    enabled: !!selectedItem,
    refetchInterval: 2000, // Refresh every 2 seconds for real-time bidding
  });

  // Place bid mutation
  const placeBidMutation = useMutation({
    mutationFn: async ({ itemId, bidData }: { itemId: string; bidData: BidFormData }) => {
      const response = await fetch(`/api/auction/items/${itemId}/bid`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bidData),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to place bid");
      }
      
      return response.json();
    },
    onSuccess: (_, { itemId }) => {
      toast({
        title: "Bid Placed Successfully!",
        description: "Your bid has been recorded. Good luck!",
      });
      
      // Clear form
      setBidForms(prev => ({ ...prev, [itemId]: { bidderName: "", bidderEmail: "", bidAmount: 0 } }));
      
      // Refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/auction/items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auction/items", itemId, "bids"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Bid Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleBidSubmit = (itemId: string) => {
    const bidData = bidForms[itemId];
    if (!bidData || !bidData.bidderName || !bidData.bidderEmail || bidData.bidAmount <= 0) {
      toast({
        title: "Invalid Bid",
        description: "Please fill in all fields with valid values.",
        variant: "destructive",
      });
      return;
    }

    placeBidMutation.mutate({ itemId, bidData });
  };

  const updateBidForm = (itemId: string, field: keyof BidFormData, value: string | number) => {
    setBidForms(prev => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        [field]: value,
      },
    }));
  };

  const formatTimeRemaining = (endTime: string | Date) => {
    const now = new Date();
    const end = new Date(endTime);
    const diff = end.getTime() - now.getTime();
    
    if (diff <= 0) return "Auction Ended";
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    return `${hours}h ${minutes}m ${seconds}s`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading auction items...</p>
        </div>
      </div>
    );
  }

  const activeItems = auctionItems.filter(item => item.isActive && new Date() < new Date(item.endTime));
  const endedItems = auctionItems.filter(item => !item.isActive || new Date() >= new Date(item.endTime));

  return (
    <div className="min-h-screen bg-gradient-to-br from-alianza-cream via-orange-50 to-alianza-cream relative overflow-hidden py-20">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-1/4 left-1/6 w-96 h-96 bg-alianza-brown rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/6 w-64 h-64 bg-orange-400 rounded-full blur-3xl"></div>
      </div>
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center mb-20 floating-animation">
          <div className="flex items-center justify-center gap-4 mb-8">
            <Gavel className="h-12 w-12 text-alianza-brown premium-glow" />
            <h1 className="text-5xl sm:text-6xl font-bebas tracking-wide luxury-heading premium-text-shadow">Live Auction</h1>
          </div>
          <p className="text-2xl text-alianza-brown/80 max-w-3xl mx-auto font-medium">
            Bid on exclusive items and experiences to support the Hispanic Heritage Gala.
            All proceeds benefit our community programs.
          </p>
        </div>

        {/* Active Auctions */}
        {activeItems.length > 0 && (
          <>
            <div className="flex items-center gap-3 mb-8">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <h2 className="text-2xl font-bold text-alianza-brown">Live Auctions</h2>
              </div>
            </div>
            
            <div className="grid gap-12 mb-16">
              {activeItems.map((item) => (
                <Card key={item.id} className="glass-morphism overflow-hidden border-2 border-green-200/50 bg-green-50/20 premium-shadow scale-animation">
                  <CardHeader className="bg-gradient-to-r from-green-100 to-emerald-100">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-2xl mb-2">{item.title}</CardTitle>
                        <CardDescription className="text-base">{item.description}</CardDescription>
                      </div>
                      <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">
                        <Clock className="w-4 h-4 mr-1" />
                        {formatTimeRemaining(item.endTime)}
                      </Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="p-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Current Bid Info */}
                      <div className="space-y-4">
                        <div className="bg-white p-4 rounded-lg border">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-gray-600">Current Bid</span>
                            <Trophy className="w-4 h-4 text-yellow-500" />
                          </div>
                          <div className="text-3xl font-bold text-primary">${item.currentBid}</div>
                          <div className="text-sm text-gray-500">
                            Starting bid: ${item.startingBid}
                          </div>
                        </div>

                        {/* Recent Bids */}
                        {selectedItem === item.id && bids.length > 0 && (
                          <div className="bg-white p-4 rounded-lg border">
                            <h4 className="font-semibold mb-2 flex items-center gap-2">
                              <Users className="w-4 h-4" />
                              Recent Bids
                            </h4>
                            <div className="space-y-2 max-h-32 overflow-y-auto">
                              {bids.slice(0, 5).map((bid, index) => (
                                <div key={bid.id} className="flex justify-between text-sm">
                                  <span className="text-gray-600">
                                    {index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : "•"} {bid.bidderName}
                                  </span>
                                  <span className="font-medium">${bid.bidAmount}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Bid Form */}
                      <div className="bg-white p-4 rounded-lg border">
                        <h4 className="font-semibold mb-4">Place Your Bid</h4>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor={`name-${item.id}`}>Full Name</Label>
                            <Input
                              id={`name-${item.id}`}
                              value={bidForms[item.id]?.bidderName || ""}
                              onChange={(e) => updateBidForm(item.id, "bidderName", e.target.value)}
                              placeholder="Enter your full name"
                            />
                          </div>
                          
                          <div>
                            <Label htmlFor={`email-${item.id}`}>Email Address</Label>
                            <Input
                              id={`email-${item.id}`}
                              type="email"
                              value={bidForms[item.id]?.bidderEmail || ""}
                              onChange={(e) => updateBidForm(item.id, "bidderEmail", e.target.value)}
                              placeholder="Enter your email"
                            />
                          </div>
                          
                          <div>
                            <Label htmlFor={`amount-${item.id}`}>Bid Amount</Label>
                            <Input
                              id={`amount-${item.id}`}
                              type="number"
                              min={item.currentBid + item.bidIncrement}
                              step={item.bidIncrement}
                              value={bidForms[item.id]?.bidAmount || ""}
                              onChange={(e) => updateBidForm(item.id, "bidAmount", parseFloat(e.target.value))}
                              placeholder={`Minimum: $${item.currentBid + item.bidIncrement}`}
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              Minimum increment: ${item.bidIncrement}
                            </p>
                          </div>
                          
                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleBidSubmit(item.id)}
                              disabled={placeBidMutation.isPending}
                              className="flex-1"
                            >
                              {placeBidMutation.isPending ? "Placing Bid..." : "Place Bid"}
                            </Button>
                            
                            <Button
                              variant="outline"
                              onClick={() => setSelectedItem(selectedItem === item.id ? null : item.id)}
                            >
                              {selectedItem === item.id ? "Hide Bids" : "Show Bids"}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}

        {/* Ended Auctions */}
        {endedItems.length > 0 && (
          <>
            <Separator className="my-8" />
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Ended Auctions</h2>
            
            <div className="grid gap-6">
              {endedItems.map((item) => (
                <Card key={item.id} className="opacity-75">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-xl">{item.title}</CardTitle>
                        <CardDescription>{item.description}</CardDescription>
                      </div>
                      <Badge variant="secondary">Ended</Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm text-gray-600">Final Bid</span>
                        <div className="text-2xl font-bold text-gray-700">${item.currentBid}</div>
                      </div>
                      <Trophy className="w-8 h-8 text-yellow-500" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}

        {auctionItems.length === 0 && (
          <div className="text-center py-12">
            <Gavel className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Auctions Available</h3>
            <p className="text-gray-600">Check back later for exciting auction items!</p>
          </div>
        )}
      </div>
    </div>
  );
}