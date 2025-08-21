import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

// COMPLETELY NEW COMPONENT FOR TABLE BOOKING
// ALL TABLES HAVE EXACTLY 9 SEATS - NO EXCEPTIONS

export default function TableBooking() {
  const [, setLocation] = useLocation();
  const [selectedTables, setSelectedTables] = useState<string[]>([]);

  // Winter Park Events Center - ORGANIZED LAYOUT - EXACTLY 9 SEATS PER TABLE
  // ALL TABLES ARE $3,000.00 EACH ($333.33 per seat × 9 seats = $3,000.00)
  const allTables = [
    // VIP Section - Front 2 rows, 8 tables total
    { id: "vip1", num: 1, type: "VIP", price: 333.33, x: 20, y: 15 },
    { id: "vip2", num: 2, type: "VIP", price: 333.33, x: 35, y: 15 },
    { id: "vip3", num: 3, type: "VIP", price: 333.33, x: 50, y: 15 },
    { id: "vip4", num: 4, type: "VIP", price: 333.33, x: 65, y: 15 },
    { id: "vip5", num: 5, type: "VIP", price: 333.33, x: 27.5, y: 28 },
    { id: "vip6", num: 6, type: "VIP", price: 333.33, x: 42.5, y: 28 },
    { id: "vip7", num: 7, type: "VIP", price: 333.33, x: 57.5, y: 28 },
    { id: "vip8", num: 8, type: "VIP", price: 333.33, x: 72.5, y: 28 },
    
    // Premium Section - Middle 2 rows, 12 tables total
    { id: "prem9", num: 9, type: "Premium", price: 333.33, x: 15, y: 45 },
    { id: "prem10", num: 10, type: "Premium", price: 333.33, x: 28, y: 45 },
    { id: "prem11", num: 11, type: "Premium", price: 333.33, x: 41, y: 45 },
    { id: "prem12", num: 12, type: "Premium", price: 333.33, x: 54, y: 45 },
    { id: "prem13", num: 13, type: "Premium", price: 333.33, x: 67, y: 45 },
    { id: "prem14", num: 14, type: "Premium", price: 333.33, x: 80, y: 45 },
    { id: "prem15", num: 15, type: "Premium", price: 333.33, x: 15, y: 58 },
    { id: "prem16", num: 16, type: "Premium", price: 333.33, x: 28, y: 58 },
    { id: "prem17", num: 17, type: "Premium", price: 333.33, x: 41, y: 58 },
    { id: "prem18", num: 18, type: "Premium", price: 333.33, x: 54, y: 58 },
    { id: "prem19", num: 19, type: "Premium", price: 333.33, x: 67, y: 58 },
    { id: "prem20", num: 20, type: "Premium", price: 333.33, x: 80, y: 58 },
    
    // General Section - Back 2 rows, 10 tables total
    { id: "gen21", num: 21, type: "General", price: 333.33, x: 20, y: 75 },
    { id: "gen22", num: 22, type: "General", price: 333.33, x: 32, y: 75 },
    { id: "gen23", num: 23, type: "General", price: 333.33, x: 44, y: 75 },
    { id: "gen24", num: 24, type: "General", price: 333.33, x: 56, y: 75 },
    { id: "gen25", num: 25, type: "General", price: 333.33, x: 68, y: 75 },
    { id: "gen26", num: 26, type: "General", price: 333.33, x: 20, y: 88 },
    { id: "gen27", num: 27, type: "General", price: 333.33, x: 32, y: 88 },
    { id: "gen28", num: 28, type: "General", price: 333.33, x: 44, y: 88 },
    { id: "gen29", num: 29, type: "General", price: 333.33, x: 56, y: 88 },
    { id: "gen30", num: 30, type: "General", price: 333.33, x: 68, y: 88 },
  ];

  const toggleTable = (tableId: string) => {
    setSelectedTables(prev => 
      prev.includes(tableId) 
        ? prev.filter(id => id !== tableId)
        : [...prev, tableId]
    );
  };

  const getTableColor = (table: any) => {
    const isSelected = selectedTables.includes(table.id);
    
    if (isSelected) return "bg-red-500 text-white border-red-600 shadow-2xl scale-125";
    
    if (table.type === "VIP") return "bg-yellow-400 text-black border-yellow-600 hover:bg-yellow-500";
    if (table.type === "Premium") return "bg-blue-400 text-white border-blue-600 hover:bg-blue-500";
    return "bg-green-400 text-black border-green-600 hover:bg-green-500";
  };

  const totalCost = selectedTables.reduce((sum, tableId) => {
    const table = allTables.find(t => t.id === tableId);
    return sum + (table ? table.price * 9 : 0); // Always 9 seats per table
  }, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-alianza-cream via-orange-50 to-alianza-cream relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-1/4 left-1/6 w-96 h-96 bg-alianza-brown rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/6 w-64 h-64 bg-orange-400 rounded-full blur-3xl"></div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        <div className="text-center mb-16">
          <Button variant="outline" onClick={() => setLocation("/")} className="mb-8 premium-button glass-morphism border-alianza-brown/30 text-alianza-brown hover:bg-alianza-brown/5 scale-animation">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
          <h1 className="text-5xl sm:text-6xl font-bebas tracking-wide mb-6 luxury-heading premium-text-shadow">Select Your Tables</h1>
          <p className="text-2xl text-alianza-brown/80 font-medium">Hispanic Heritage Gala 2025</p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          
          {/* Table Layout */}
          <div className="lg:col-span-3">
            <Card className="glass-morphism premium-shadow border-0">
              <CardHeader className="pb-8">
                <CardTitle className="text-3xl font-bebas tracking-wide luxury-heading">Winter Park Events Center Layout</CardTitle>
                <CardDescription className="text-lg text-alianza-brown/70">
                  Click on tables to select them. Each table seats exactly 9 people.
                </CardDescription>
              </CardHeader>
              <CardContent>
                
                {/* Stage */}
                <div className="text-center mb-8">
                  <div className="text-white py-4 px-12 rounded-lg text-xl font-bold inline-block shadow-lg bg-[#8b7355]">🎭 MAIN STAGE 🎭</div>
                </div>

                {/* Ballroom Floor - Clean Layout */}
                <div className="relative bg-gradient-to-b from-slate-50 to-slate-100 rounded-2xl border-4 border-gray-400 h-[600px] overflow-hidden">

                  

                  {/* All Tables - Organized Layout */}
                  {allTables.map(table => (
                    <div
                      key={table.id}
                      onClick={() => toggleTable(table.id)}
                      className={`absolute w-16 h-16 rounded-full border-4 cursor-pointer transition-all duration-300 flex flex-col items-center justify-center text-xs font-bold shadow-lg hover:shadow-xl ${getTableColor(table)}`}
                      style={{
                        left: `${table.x}%`,
                        top: `${table.y}%`,
                        transform: 'translate(-50%, -50%)'
                      }}
                      title={`Table ${table.num} - ${table.type} Section - 9 seats - $${table.price} per seat`}
                    >
                      <span className="text-[11px] font-extrabold">T{table.num}</span>
                      <span className="text-[9px] font-bold">{selectedTables.includes(table.id) ? '9' : '0'}/9</span>
                    </div>
                  ))}

                </div>

                {/* Legend with Sale Status */}
                <div className="flex justify-center gap-8 mt-6 flex-wrap">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-yellow-400 border-2 border-yellow-600 rounded-full"></div>
                    <span className="font-semibold">VIP - Sale Coming Soon</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-blue-400 border-2 border-blue-600 rounded-full"></div>
                    <span className="font-semibold">Premium - Sale Coming Soon</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-green-400 border-2 border-green-600 rounded-full"></div>
                    <span className="font-semibold">General - Sale Coming Soon</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-red-500 border-2 border-red-600 rounded-full"></div>
                    <span className="font-semibold">Selected</span>
                  </div>
                </div>

              </CardContent>
            </Card>
          </div>

          {/* Selection Panel */}
          <div>
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Your Selection</CardTitle>
              </CardHeader>
              <CardContent>
                
                {selectedTables.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p className="mb-2">No tables selected</p>
                    <p className="text-sm">Click tables to select them</p>
                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
                      <p className="text-sm font-bold text-green-700">
                        ✅ Every table has exactly 9 seats
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    
                    {selectedTables.map(tableId => {
                      const table = allTables.find(t => t.id === tableId)!;
                      return (
                        <div key={tableId} className="bg-gray-50 p-3 rounded border">
                          <div className="flex justify-between">
                            <div>
                              <p className="font-bold">Table {table.num}</p>
                              <p className="text-sm text-gray-600">{table.type} - 9 seats</p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-lg">${table.price * 9}</p>
                              <p className="text-xs text-gray-500">${table.price} × 9</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    <div className="border-t pt-4">
                      <div className="bg-red-50 border-2 border-red-200 p-4 rounded text-center">
                        <p className="text-sm mb-1">{selectedTables.length * 9} total seats</p>
                        <p className="text-3xl font-bold text-red-600">${totalCost}</p>
                        <p className="text-sm text-gray-500">Total Cost</p>
                      </div>
                      
                      <Button 
                        onClick={() => setLocation("/checkout")}
                        className="w-full mt-4 bg-red-600 hover:bg-red-700 text-white text-lg py-3"
                      >
                        Book Selected Tables
                      </Button>
                    </div>

                  </div>
                )}

                <div className="mt-6 pt-4 border-t text-xs text-gray-600">
                  <p className="font-bold mb-2">Event Information:</p>
                  <p>📅 October 10, 2025</p>
                  <p>📍 Winter Park Events Center</p>
                  <p>🕕 6:00 PM - 11:00 PM</p>
                  <div className="mt-3 p-2 bg-green-100 rounded text-green-800 font-bold text-center">
                    All 30 Tables: 9 Seats Each
                  </div>
                </div>

              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
}