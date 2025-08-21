import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError, isForbiddenError } from "@/lib/authUtils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { DollarSign, Users, Ticket as TicketIcon, TrendingUp, Clock, MapPin, CheckCircle, Gavel, Plus, Edit, Eye, Calendar, Award, Settings, Search } from "lucide-react";
import type { Ticket, Donation, EventSettings, AuctionItem, SilentAuctionItem, PastParticipant, CorporatePartner, User } from "@shared/schema";

interface NewAuctionItem {
  title: string;
  description: string;
  startingBid: number;
  bidIncrement: number;
  endTime: string;
}

interface NewSilentAuctionItem {
  title: string;
  description: string;
  startingBid: number;
  bidIncrement: number;
  category: string;
}

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, isAlianzaTeam } = useAuth();

  // Initialize all state hooks first to prevent hooks order issues
  const [newAuctionItem, setNewAuctionItem] = useState<NewAuctionItem>({
    title: "",
    description: "",
    startingBid: 100,
    bidIncrement: 25,
    endTime: "",
  });
  const [isCreateAuctionOpen, setIsCreateAuctionOpen] = useState(false);
  const [isCreateSilentAuctionOpen, setIsCreateSilentAuctionOpen] = useState(false);
  const [newSilentAuctionItem, setNewSilentAuctionItem] = useState<NewSilentAuctionItem>({
    title: "",
    description: "",
    startingBid: 25,
    bidIncrement: 5,
    category: "General",
  });
  const [participantSearch, setParticipantSearch] = useState("");
  const [partnerSearch, setPartnerSearch] = useState("");

  // Data queries - all hooks must be called unconditionally
  const { data: tickets = [] } = useQuery<Ticket[]>({ queryKey: ["/api/tickets"] });
  const { data: donations = [] } = useQuery<Donation[]>({ queryKey: ["/api/donations"] });
  const { data: auctionItems = [] } = useQuery<AuctionItem[]>({ queryKey: ["/api/auction/items"] });
  const { data: silentAuctionItems = [] } = useQuery<SilentAuctionItem[]>({ queryKey: ["/api/silent-auction/items"] });
  const { data: eventSettings } = useQuery<EventSettings>({ queryKey: ["/api/event-settings"] });
  const { data: revenue } = useQuery<{ totalRevenue: number }>({ queryKey: ["/api/analytics/revenue"] });
  const { data: ticketsByType } = useQuery<{ vip: number; premium: number; general: number }>({ 
    queryKey: ["/api/analytics/tickets-by-type"] 
  });
  const { data: pastParticipants = [] } = useQuery<PastParticipant[]>({ 
    queryKey: ["/api/past-participants", participantSearch],
    queryFn: async () => {
      const searchParam = participantSearch ? `?search=${encodeURIComponent(participantSearch)}` : '';
      const response = await fetch(`/api/past-participants${searchParam}`);
      if (!response.ok) throw new Error('Failed to fetch past participants');
      return response.json();
    }
  });
  const { data: corporatePartners = [] } = useQuery<CorporatePartner[]>({ 
    queryKey: ["/api/corporate-partners", partnerSearch],
    queryFn: async () => {
      const searchParam = partnerSearch ? `?search=${encodeURIComponent(partnerSearch)}` : '';
      const response = await fetch(`/api/corporate-partners${searchParam}`);
      if (!response.ok) throw new Error('Failed to fetch corporate partners');
      return response.json();
    }
  });

  // All useMutation hooks must be called unconditionally
  const createAuctionMutation = useMutation({
    mutationFn: async (itemData: NewAuctionItem) => {
      const response = await fetch("/api/auction/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...itemData,
          endTime: new Date(itemData.endTime).toISOString(),
        }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create auction item");
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Auction Item Created",
        description: "The auction item has been successfully created.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auction/items"] });
      setIsCreateAuctionOpen(false);
      setNewAuctionItem({
        title: "",
        description: "",
        startingBid: 100,
        bidIncrement: 25,
        endTime: "",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const createSilentAuctionMutation = useMutation({
    mutationFn: async (itemData: NewSilentAuctionItem) => {
      const response = await fetch("/api/silent-auction/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(itemData),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create silent auction item");
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Silent Auction Item Created",
        description: "The silent auction item has been successfully created.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/silent-auction/items"] });
      setIsCreateSilentAuctionOpen(false);
      setNewSilentAuctionItem({
        title: "",
        description: "",
        startingBid: 25,
        bidIncrement: 5,
        category: "General",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const checkInMutation = useMutation({
    mutationFn: async (ticketId: string) => {
      const response = await fetch(`/api/tickets/${ticketId}/checkin`, {
        method: "PATCH",
      });
      
      if (!response.ok) {
        throw new Error("Failed to check in attendee");
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Check-in Successful",
        description: "Attendee has been checked in.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tickets"] });
    },
    onError: () => {
      toast({
        title: "Check-in Failed",
        description: "Unable to check in attendee.",
        variant: "destructive",
      });
    },
  });

  // All useEffect hooks must be called unconditionally
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please log in to access the dashboard",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1000);
      return;
    }
    
    if (!isLoading && isAuthenticated && !isAlianzaTeam) {
      toast({
        title: "Access Denied",
        description: "Dashboard access is restricted to Alianza team members only",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
      return;
    }
  }, [isAuthenticated, isAlianzaTeam, isLoading, toast]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  // Show access denied message for non-team members
  if (!isAlianzaTeam) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>
              Dashboard access is restricted to Alianza team members only.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => window.location.href = "/api/logout"} variant="outline">
              Log Out
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Calculate metrics
  const totalTickets = tickets.length;
  const totalRevenue = revenue?.totalRevenue || 0;
  const totalDonations = donations.reduce((sum, d) => sum + d.amount, 0);
  const totalAuctionValue = auctionItems.reduce((sum, item) => sum + item.currentBid, 0);
  const capacity = Math.round((totalTickets / 270) * 100);
  const activeAuctions = auctionItems.filter(item => item.isActive && new Date() < new Date(item.endTime));

  // Chart data
  const seatData = ticketsByType ? [
    { name: "VIP", value: ticketsByType.vip, color: "#8B5CF6" },
    { name: "Premium", value: ticketsByType.premium, color: "#3B82F6" },
    { name: "General", value: ticketsByType.general, color: "#10B981" },
    { name: "Available", value: 270 - totalTickets, color: "#E5E7EB" },
  ] : [];

  const revenueData = [
    { source: "Tickets", amount: totalRevenue, color: "#3B82F6" },
    { source: "Donations", amount: totalDonations, color: "#EF4444" },
    { source: "Auctions", amount: totalAuctionValue, color: "#8B5CF6" },
  ];

  const formatTimeRemaining = (endTime: string | Date) => {
    const now = new Date();
    const end = new Date(endTime);
    const diff = end.getTime() - now.getTime();
    
    if (diff <= 0) return "Ended";
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Event Management Dashboard</h1>
          <p className="text-gray-600">Hispanic Heritage Gala 2025 - October 10, 2025</p>
        </div>

        {/* Key Metrics */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Tickets</p>
                  <p className="text-3xl font-bold text-gray-900">{totalTickets}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <TicketIcon className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-green-600 text-sm font-medium">{capacity}% capacity</span>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Revenue</p>
                  <p className="text-3xl font-bold text-gray-900">${totalRevenue.toLocaleString()}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-blue-600 text-sm font-medium">From ticket sales</span>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Donations</p>
                  <p className="text-3xl font-bold text-gray-900">${totalDonations.toLocaleString()}</p>
                </div>
                <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center">
                  <Award className="w-6 h-6 text-pink-600" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-pink-600 text-sm font-medium">{donations.length} donors</span>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Live Auctions</p>
                  <p className="text-3xl font-bold text-gray-900">${totalAuctionValue.toLocaleString()}</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Gavel className="w-6 h-6 text-purple-600" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-purple-600 text-sm font-medium">{activeAuctions.length} active</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tickets">Tickets</TabsTrigger>
            <TabsTrigger value="live-auction">Live Auction</TabsTrigger>
            <TabsTrigger value="silent-auction">Silent Auction</TabsTrigger>
            <TabsTrigger value="donations">Donations</TabsTrigger>
            <TabsTrigger value="participants">Past Participants</TabsTrigger>
            <TabsTrigger value="corporate">Corporate Partners</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Seat Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Seat Distribution</CardTitle>
                  <CardDescription>Current ticket sales by category</CardDescription>
                </CardHeader>
                <CardContent>
                  {totalTickets === 0 ? (
                    <div className="text-center py-8">
                      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <TicketIcon className="w-12 h-12 text-gray-400" />
                      </div>
                      <p className="text-gray-500 mb-2">No ticket sales data yet</p>
                      <p className="text-sm text-gray-400">Chart will show seat distribution once tickets are sold</p>
                    </div>
                  ) : (
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={seatData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, value }) => `${name}: ${value}`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {seatData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Revenue Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Sources</CardTitle>
                  <CardDescription>Total: ${(totalRevenue + totalDonations + totalAuctionValue).toLocaleString()}</CardDescription>
                </CardHeader>
                <CardContent>
                  {totalRevenue === 0 && totalDonations === 0 && totalAuctionValue === 0 ? (
                    <div className="text-center py-8">
                      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <DollarSign className="w-12 h-12 text-gray-400" />
                      </div>
                      <p className="text-gray-500 mb-2">No revenue data yet</p>
                      <p className="text-sm text-gray-400">Chart will show revenue breakdown from tickets, donations, and auctions</p>
                    </div>
                  ) : (
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={revenueData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="source" />
                          <YAxis />
                          <Tooltip formatter={(value) => `$${Number(value).toLocaleString()}`} />
                          <Bar dataKey="amount" fill="#3B82F6" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Ticket Sales</CardTitle>
                <CardDescription>Latest ticket purchases and check-ins</CardDescription>
              </CardHeader>
              <CardContent>
                {tickets.length === 0 ? (
                  <div className="text-center py-8">
                    <TicketIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 mb-2">No tickets sold yet</p>
                    <p className="text-sm text-gray-400">Tickets will appear here as customers make purchases</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {tickets.slice(-5).reverse().map((ticket) => (
                      <div key={ticket.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <p className="font-medium">{ticket.customerName}</p>
                          <p className="text-sm text-gray-600">{ticket.seatType} - Seat {ticket.seatId}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">${ticket.price}</p>
                          <Badge variant={ticket.checkedIn ? "default" : "secondary"}>
                            {ticket.checkedIn ? "Checked In" : "Not Checked In"}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tickets Tab */}
          <TabsContent value="tickets" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>All Tickets</CardTitle>
                <CardDescription>Manage ticket sales and check-ins</CardDescription>
              </CardHeader>
              <CardContent>
                {tickets.length === 0 ? (
                  <div className="text-center py-12">
                    <TicketIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No tickets sold yet</h3>
                    <p className="text-gray-500 mb-4">Tickets will appear here as customers make purchases from the website</p>
                    <p className="text-sm text-gray-400">Use this section to manage attendees and check them in during the event</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Customer</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Seat</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tickets.map((ticket) => (
                        <TableRow key={ticket.id}>
                          <TableCell className="font-medium">{ticket.customerName}</TableCell>
                          <TableCell>{ticket.customerEmail}</TableCell>
                          <TableCell>{ticket.seatId}</TableCell>
                          <TableCell>
                            <Badge variant={ticket.seatType === "VIP" ? "default" : ticket.seatType === "Premium" ? "secondary" : "outline"}>
                              {ticket.seatType}
                            </Badge>
                          </TableCell>
                          <TableCell>${ticket.price}</TableCell>
                          <TableCell>
                            <Badge variant={ticket.checkedIn ? "default" : "secondary"}>
                              {ticket.checkedIn ? "Checked In" : "Pending"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {!ticket.checkedIn && (
                              <Button
                                size="sm"
                                onClick={() => checkInMutation.mutate(ticket.id)}
                                disabled={checkInMutation.isPending}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Check In
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Live Auction Tab */}
          <TabsContent value="live-auction" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold">Live Auction Management</h3>
                <p className="text-gray-600">Manage live auction items with real-time bidding</p>
              </div>
              <Dialog open={isCreateAuctionOpen} onOpenChange={setIsCreateAuctionOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Live Auction Item
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Live Auction Item</DialogTitle>
                    <DialogDescription>
                      Add a new item to the live auction with real-time bidding
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="title">Title</Label>
                      <Input
                        id="title"
                        value={newAuctionItem.title}
                        onChange={(e) => setNewAuctionItem(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Weekend Getaway Package"
                      />
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={newAuctionItem.description}
                        onChange={(e) => setNewAuctionItem(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Describe the auction item..."
                        rows={3}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="startingBid">Starting Bid ($)</Label>
                        <Input
                          id="startingBid"
                          type="number"
                          value={newAuctionItem.startingBid}
                          onChange={(e) => setNewAuctionItem(prev => ({ ...prev, startingBid: parseInt(e.target.value) }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="bidIncrement">Bid Increment ($)</Label>
                        <Input
                          id="bidIncrement"
                          type="number"
                          value={newAuctionItem.bidIncrement}
                          onChange={(e) => setNewAuctionItem(prev => ({ ...prev, bidIncrement: parseInt(e.target.value) }))}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="endTime">End Time</Label>
                      <Input
                        id="endTime"
                        type="datetime-local"
                        value={newAuctionItem.endTime}
                        onChange={(e) => setNewAuctionItem(prev => ({ ...prev, endTime: e.target.value }))}
                      />
                    </div>
                    <div className="flex gap-2 pt-4">
                      <Button 
                        onClick={() => createAuctionMutation.mutate(newAuctionItem)}
                        disabled={createAuctionMutation.isPending}
                        className="flex-1"
                      >
                        {createAuctionMutation.isPending ? "Creating..." : "Create Live Auction Item"}
                      </Button>
                      <Button variant="outline" onClick={() => setIsCreateAuctionOpen(false)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-6">
              {auctionItems.map((item) => (
                <Card key={item.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>{item.title}</CardTitle>
                        <CardDescription>{item.description}</CardDescription>
                      </div>
                      <Badge variant={item.isActive && new Date() < new Date(item.endTime) ? "default" : "secondary"}>
                        {item.isActive && new Date() < new Date(item.endTime) ? "Active" : "Ended"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Current Bid</p>
                        <p className="text-2xl font-bold text-primary">${item.currentBid}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Starting Bid</p>
                        <p className="text-lg font-medium">${item.startingBid}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Bid Increment</p>
                        <p className="text-lg font-medium">${item.bidIncrement}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Time Remaining</p>
                        <p className="text-lg font-medium">{formatTimeRemaining(item.endTime)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Silent Auction Tab */}
          <TabsContent value="silent-auction" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold">Silent Auction Management</h3>
                <p className="text-gray-600">Manage silent auction items and paper bidding</p>
              </div>
              <Dialog open={isCreateSilentAuctionOpen} onOpenChange={setIsCreateSilentAuctionOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Silent Auction Item
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Silent Auction Item</DialogTitle>
                    <DialogDescription>
                      Add a new item to the silent auction for paper bidding
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="silent-title">Title</Label>
                      <Input
                        id="silent-title"
                        value={newSilentAuctionItem.title}
                        onChange={(e) => setNewSilentAuctionItem(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Gift Basket"
                      />
                    </div>
                    <div>
                      <Label htmlFor="silent-description">Description</Label>
                      <Textarea
                        id="silent-description"
                        value={newSilentAuctionItem.description}
                        onChange={(e) => setNewSilentAuctionItem(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Describe the silent auction item..."
                        rows={3}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="silent-startingBid">Starting Bid ($)</Label>
                        <Input
                          id="silent-startingBid"
                          type="number"
                          value={newSilentAuctionItem.startingBid}
                          onChange={(e) => setNewSilentAuctionItem(prev => ({ ...prev, startingBid: parseInt(e.target.value) }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="silent-bidIncrement">Bid Increment ($)</Label>
                        <Input
                          id="silent-bidIncrement"
                          type="number"
                          value={newSilentAuctionItem.bidIncrement}
                          onChange={(e) => setNewSilentAuctionItem(prev => ({ ...prev, bidIncrement: parseInt(e.target.value) }))}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="silent-category">Category</Label>
                      <Input
                        id="silent-category"
                        value={newSilentAuctionItem.category}
                        onChange={(e) => setNewSilentAuctionItem(prev => ({ ...prev, category: e.target.value }))}
                        placeholder="e.g., Gift Baskets, Art, Experiences"
                      />
                    </div>
                    <div className="flex gap-2 pt-4">
                      <Button 
                        onClick={() => createSilentAuctionMutation.mutate(newSilentAuctionItem)}
                        disabled={createSilentAuctionMutation.isPending}
                        className="flex-1"
                      >
                        {createSilentAuctionMutation.isPending ? "Creating..." : "Create Silent Auction Item"}
                      </Button>
                      <Button variant="outline" onClick={() => setIsCreateSilentAuctionOpen(false)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-6">
              {silentAuctionItems.length === 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Silent Auction Items</CardTitle>
                    <CardDescription>Items for silent bidding during the event</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-12">
                      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Eye className="w-12 h-12 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No silent auction items yet</h3>
                      <p className="text-gray-500 mb-4">Silent auction items will be displayed here for paper bidding during the event</p>
                      <p className="text-sm text-gray-400">These items are typically displayed on tables with bid sheets for attendees to write their bids</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                silentAuctionItems.map((item) => (
                  <Card key={item.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle>{item.title}</CardTitle>
                          <CardDescription>{item.description}</CardDescription>
                        </div>
                        <Badge variant={item.isActive ? "default" : "secondary"}>
                          {item.isActive ? "Active" : "Ended"}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Current Bid</p>
                          <p className="text-2xl font-bold text-primary">${item.currentBid}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Starting Bid</p>
                          <p className="text-lg font-medium">${item.startingBid}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Bid Increment</p>
                          <p className="text-lg font-medium">${item.bidIncrement}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Category</p>
                          <p className="text-lg font-medium">{item.category}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Bidding Activity</CardTitle>
                <CardDescription>Monitor silent auction bidding progress</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <TrendingUp className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 mb-2">No bidding activity yet</p>
                  <p className="text-sm text-gray-400">Track bid sheets and winning bids here during the event</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Donations Tab */}
          <TabsContent value="donations" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Donations</CardTitle>
                <CardDescription>Track all donations and supporters</CardDescription>
              </CardHeader>
              <CardContent>
                {donations.length === 0 ? (
                  <div className="text-center py-12">
                    <Award className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No donations yet</h3>
                    <p className="text-gray-500 mb-4">Donations will appear here as supporters contribute to the cause</p>
                    <p className="text-sm text-gray-400">Track individual and corporate donations to monitor fundraising progress</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Donor</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {donations.map((donation) => (
                        <TableRow key={donation.id}>
                          <TableCell className="font-medium">
                            {donation.isAnonymous ? "Anonymous Donor" : donation.donorName}
                          </TableCell>
                          <TableCell>{donation.donorEmail || "N/A"}</TableCell>
                          <TableCell className="font-medium">${donation.amount}</TableCell>
                          <TableCell>
                            <Badge variant={donation.donorType === "corporate" ? "default" : "secondary"}>
                              {donation.donorType}
                            </Badge>
                          </TableCell>
                          <TableCell>{new Date(donation.createdAt).toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Past Participants Tab */}
          <TabsContent value="participants" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold">Past Participants</h3>
                <p className="text-gray-600">View individuals who have supported previous galas (from OneCause data)</p>
              </div>
              <div className="flex gap-4 items-center">
                <div className="text-sm text-gray-600">
                  Total: <span className="font-medium">{pastParticipants.length}</span> participants
                </div>
                <Input
                  type="text"
                  placeholder="Search by name, email, or phone..."
                  value={participantSearch}
                  onChange={(e) => setParticipantSearch(e.target.value)}
                  className="w-72"
                />
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Participant Database</CardTitle>
                <CardDescription>Historical data from previous Hispanic Heritage Gala events</CardDescription>
              </CardHeader>
              <CardContent>
                {pastParticipants.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {participantSearch ? "No matching participants found" : "No participants loaded"}
                    </h3>
                    <p className="text-gray-500 mb-4">
                      {participantSearch 
                        ? "Try adjusting your search terms or clearing the search" 
                        : "Past participant data will appear here when loaded from OneCause"
                      }
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Phone</TableHead>
                          <TableHead className="text-right">Total Contributions</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pastParticipants.slice(0, 50).map((participant) => (
                          <TableRow key={participant.id}>
                            <TableCell className="font-medium">
                              {participant.firstName} {participant.lastName}
                            </TableCell>
                            <TableCell>
                              {participant.primaryEmail || (
                                <span className="text-gray-400 italic">No email</span>
                              )}
                            </TableCell>
                            <TableCell>
                              {participant.primaryPhone || (
                                <span className="text-gray-400 italic">No phone</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right font-medium">
                              ${parseFloat(participant.totalContributions || "0").toFixed(2)}
                            </TableCell>
                            <TableCell>
                              <Badge variant={
                                parseFloat(participant.totalContributions || "0") > 0 
                                  ? "default" 
                                  : "secondary"
                              }>
                                {parseFloat(participant.totalContributions || "0") > 0 
                                  ? "Previous Donor" 
                                  : "Participant"
                                }
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                        {pastParticipants.length > 50 && (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-4 text-gray-500">
                              Showing first 50 of {pastParticipants.length} participants.
                              Use search to find specific individuals.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Summary Stats */}
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Total Contributors</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {pastParticipants.filter(p => parseFloat(p.totalContributions || "0") > 0).length}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Total Historical Contributions</p>
                      <p className="text-2xl font-bold text-gray-900">
                        ${pastParticipants
                          .reduce((sum, p) => sum + parseFloat(p.totalContributions || "0"), 0)
                          .toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Average Contribution</p>
                      <p className="text-2xl font-bold text-gray-900">
                        ${pastParticipants.length > 0 
                          ? (pastParticipants
                              .reduce((sum, p) => sum + parseFloat(p.totalContributions || "0"), 0) 
                              / pastParticipants.filter(p => parseFloat(p.totalContributions || "0") > 0).length || 0
                            ).toFixed(2)
                          : "0.00"}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Users className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Corporate Partners Tab */}
          <TabsContent value="corporate" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold">Corporate Partners & Sponsors</h3>
                <p className="text-gray-600">Companies and organizations that have supported the Hispanic Heritage Gala</p>
              </div>
              <div className="flex gap-4 items-center">
                <div className="text-sm text-gray-600">
                  Total: <span className="font-medium">{corporatePartners.length}</span> partners
                </div>
                <Input
                  type="text"
                  placeholder="Search by company name, contact, or location..."
                  value={partnerSearch}
                  onChange={(e) => setPartnerSearch(e.target.value)}
                  className="w-80"
                />
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Corporate Sponsors Database</CardTitle>
                <CardDescription>Historical corporate sponsorship data from OneCause events</CardDescription>
              </CardHeader>
              <CardContent>
                {corporatePartners.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {partnerSearch ? "No matching corporate partners found" : "No corporate partners loaded"}
                    </h3>
                    <p className="text-gray-500 mb-4">
                      {partnerSearch 
                        ? "Try adjusting your search terms or clearing the search" 
                        : "Corporate partner data will appear here when loaded from OneCause"
                      }
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Company</TableHead>
                          <TableHead>Contact Person</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead className="text-right">Total Contributions</TableHead>
                          <TableHead>Visibility</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {corporatePartners
                          .sort((a, b) => parseFloat(b.totalContributions || "0") - parseFloat(a.totalContributions || "0"))
                          .map((partner) => (
                          <TableRow key={partner.id}>
                            <TableCell className="font-medium">
                              {partner.companyName}
                            </TableCell>
                            <TableCell>
                              {partner.contactFirstName && partner.contactLastName 
                                ? `${partner.contactFirstName} ${partner.contactLastName}`
                                : (
                                  <span className="text-gray-400 italic">No contact</span>
                                )
                              }
                            </TableCell>
                            <TableCell>
                              {partner.contactEmail || (
                                <span className="text-gray-400 italic">No email</span>
                              )}
                            </TableCell>
                            <TableCell>
                              {partner.city && partner.state 
                                ? `${partner.city}, ${partner.state}`
                                : partner.city || partner.state || (
                                  <span className="text-gray-400 italic">No location</span>
                                )
                              }
                            </TableCell>
                            <TableCell className="text-right font-medium">
                              ${parseFloat(partner.totalContributions || "0").toLocaleString()}
                            </TableCell>
                            <TableCell>
                              <Badge variant={partner.visibleToSupporters ? "default" : "secondary"}>
                                {partner.visibleToSupporters ? "Public" : "Private"}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Corporate Summary Stats */}
            <div className="grid md:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Total Corporate Partners</p>
                      <p className="text-2xl font-bold text-gray-900">{corporatePartners.length}</p>
                    </div>
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Users className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Contributing Partners</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {corporatePartners.filter(p => parseFloat(p.totalContributions || "0") > 0).length}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Total Corporate Contributions</p>
                      <p className="text-2xl font-bold text-gray-900">
                        ${corporatePartners
                          .reduce((sum, p) => sum + parseFloat(p.totalContributions || "0"), 0)
                          .toLocaleString()}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Top Contributor</p>
                      <p className="text-xl font-bold text-gray-900">
                        {corporatePartners.length > 0 
                          ? corporatePartners
                              .sort((a, b) => parseFloat(b.totalContributions || "0") - parseFloat(a.totalContributions || "0"))[0]?.companyName || "N/A"
                          : "N/A"}
                      </p>
                      <p className="text-sm text-gray-600">
                        ${corporatePartners.length > 0 
                          ? parseFloat(corporatePartners
                              .sort((a, b) => parseFloat(b.totalContributions || "0") - parseFloat(a.totalContributions || "0"))[0]?.totalContributions || "0"
                            ).toLocaleString()
                          : "0"}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                      <Award className="w-6 h-6 text-yellow-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Event Settings</CardTitle>
                <CardDescription>Manage event configuration and pricing</CardDescription>
              </CardHeader>
              <CardContent>
                {eventSettings && (
                  <div className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <Label>Event Name</Label>
                        <p className="text-lg font-medium">{eventSettings.eventName}</p>
                      </div>
                      <div>
                        <Label>Date</Label>
                        <p className="text-lg font-medium">{eventSettings.eventDate}</p>
                      </div>
                      <div>
                        <Label>Venue</Label>
                        <p className="text-lg font-medium">{eventSettings.venue}</p>
                      </div>
                      <div>
                        <Label>Capacity</Label>
                        <p className="text-lg font-medium">{eventSettings.maxCapacity} attendees</p>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-lg font-semibold mb-4">Ticket Pricing</h4>
                      <div className="grid md:grid-cols-3 gap-4">
                        <div className="p-4 border rounded-lg">
                          <h5 className="font-medium">VIP Tickets</h5>
                          <p className="text-2xl font-bold text-purple-600">${eventSettings.vipPrice}</p>
                        </div>
                        <div className="p-4 border rounded-lg">
                          <h5 className="font-medium">Premium Tickets</h5>
                          <p className="text-2xl font-bold text-blue-600">${eventSettings.premiumPrice}</p>
                        </div>
                        <div className="p-4 border rounded-lg">
                          <h5 className="font-medium">General Tickets</h5>
                          <p className="text-2xl font-bold text-green-600">${eventSettings.generalPrice}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Switch 
                        id="sales-active" 
                        checked={eventSettings.salesActive || false}
                        disabled
                      />
                      <Label htmlFor="sales-active">Ticket Sales Active</Label>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}