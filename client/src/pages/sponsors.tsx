import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocation } from "wouter";
import { CreditCard } from "lucide-react";

export default function Sponsors() {
  const [, setLocation] = useLocation();

  const handleSponsorCheckout = (sponsorshipType: string, amount: number) => {
    const description = `${sponsorshipType} Sponsorship - Hispanic Heritage Gala 2025`;
    const checkoutUrl = `/checkout?type=donation&amount=${amount}&description=${encodeURIComponent(description)}`;
    console.log(`🎯 Sponsorship button clicked: ${sponsorshipType} for $${amount}`);
    console.log(`🔄 Redirecting to: ${checkoutUrl}`);
    setLocation(checkoutUrl);
  };
  return (
    <section className="py-20 bg-gradient-to-br from-alianza-cream via-orange-50 to-alianza-cream relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-1/4 left-1/6 w-96 h-96 bg-alianza-brown rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/6 w-64 h-64 bg-orange-400 rounded-full blur-3xl"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-20 floating-animation">
          <h1 className="text-5xl sm:text-6xl font-bebas tracking-wide mb-8 luxury-heading premium-text-shadow">Become a Sponsor</h1>
          <p className="text-2xl text-alianza-brown/80 max-w-3xl mx-auto font-medium">Join us in supporting the Hispanic community and showcase your commitment to diversity and inclusion</p>
        </div>
        
        {/* Presenting Sponsor */}
        <div className="mb-20">
          <h3 className="text-4xl font-bebas tracking-wide text-center mb-12 luxury-heading">Presenting Sponsor</h3>
          <div className="flex justify-center">
            <Card className="glass-morphism p-16 text-center premium-shadow border-2 border-dashed border-alianza-brown/30 max-w-md scale-animation">
              <CardContent className="pt-6">
                <div className="w-40 h-40 bg-gray-200 rounded-lg mx-auto mb-8 flex items-center justify-center">
                  <span className="text-3xl font-bold text-gray-500">LOGO</span>
                </div>
                <h4 className="text-2xl font-semibold text-gray-400 mb-3">Your Company Here</h4>
                <p className="text-gray-400 text-lg">$25,000 Investment</p>
                <p className="text-sm text-gray-500 mt-2 mb-4">Exclusive presenting sponsorship opportunity</p>
                <Button 
                  onClick={() => handleSponsorCheckout('Presenting', 25000)}
                  className="bg-alianza-earth-gradient text-white hover:opacity-90 px-6 py-2 font-semibold transition-all"
                >
                  Purchase Sponsorship
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
        
        {/* Supporting Sponsors */}
        <div className="mb-20">
          <h3 className="text-4xl font-bebas tracking-wide text-center mb-12 luxury-heading">Supporting Sponsors</h3>
          <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((index) => (
              <Card key={index} className="glass-morphism p-8 text-center premium-shadow transition-shadow border-2 border-dashed border-alianza-brown/30 scale-animation">
                <CardContent className="pt-6">
                  <div className="w-24 h-24 bg-gray-200 rounded-lg mx-auto mb-4 flex items-center justify-center">
                    <span className="text-lg font-bold text-gray-500">LOGO</span>
                  </div>
                  <h4 className="text-lg font-semibold text-gray-400 mb-2">Your Company Here</h4>
                  <p className="text-gray-400 text-sm mb-3">$10,000 Investment</p>
                  <Button 
                    onClick={() => handleSponsorCheckout('Supporting', 10000)}
                    className="bg-alianza-earth-gradient text-white hover:opacity-90 px-4 py-2 text-sm font-semibold transition-all"
                  >
                    Purchase Sponsorship
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        
        {/* Friendship Sponsors */}
        <div className="mb-20">
          <h3 className="text-4xl font-bebas tracking-wide text-center mb-12 luxury-heading">Friendship Sponsors</h3>
          <div className="grid md:grid-cols-4 lg:grid-cols-6 gap-6">
            {[1, 2, 3, 4, 5, 6].map((index) => (
              <Card key={index} className="glass-morphism p-6 text-center premium-shadow transition-shadow border-2 border-dashed border-alianza-brown/30 scale-animation">
                <CardContent className="pt-4">
                  <div className="w-16 h-16 bg-gray-200 rounded-lg mx-auto mb-3 flex items-center justify-center">
                    <span className="text-sm font-bold text-gray-500">LOGO</span>
                  </div>
                  <h4 className="text-sm font-semibold text-gray-400">Your Company</h4>
                  <p className="text-xs text-gray-400 mt-1 mb-3">$5,000</p>
                  <Button 
                    onClick={() => handleSponsorCheckout('Friendship', 5000)}
                    className="bg-alianza-earth-gradient text-white hover:opacity-90 px-3 py-1 text-xs font-semibold transition-all w-full"
                  >
                    Purchase Sponsorship
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        
        {/* Become a Sponsor Section */}
        <div className="glass-morphism p-12 rounded-2xl text-center text-white bg-alianza-earth-gradient premium-shadow">
          <h3 className="text-5xl font-bebas tracking-wide mb-8 premium-text-shadow">Become a Sponsor</h3>
          <p className="text-2xl mb-10 text-white/90">Join us in supporting the Hispanic community and showcase your commitment to diversity and inclusion.</p>
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white bg-opacity-20 p-6 rounded-lg">
              <h4 className="text-xl font-bebas tracking-wide mb-2">Presenting</h4>
              <p className="text-3xl font-bold mb-2">$25,000</p>
              <ul className="text-sm space-y-1 text-purple-100 mb-4">
                <li>• VIP Red Carpet exclusive access</li>
                <li>• 2 reserved tables for 10</li>
                <li>• Full page ad in gala program</li>
                <li>• 15 minute radio interview</li>
                <li>• Official presenter opportunities</li>
              </ul>
              <Button 
                onClick={() => handleSponsorCheckout('Presenting', 25000)}
                className="w-full bg-white text-purple-800 hover:bg-gray-100 font-semibold py-2 px-4 rounded transition-all"
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Purchase Presenting Sponsorship
              </Button>
            </div>
            
            <div className="bg-white bg-opacity-20 p-6 rounded-lg">
              <h4 className="text-xl font-bebas tracking-wide mb-2">Supporting</h4>
              <p className="text-3xl font-bold mb-2">$10,000</p>
              <ul className="text-sm space-y-1 text-purple-100 mb-4">
                <li>• 1 reserved table for 10</li>
                <li>• VIP reception with open bar</li>
                <li>• Full page ad in program</li>
                <li>• Digital screen recognition</li>
                <li>• Social media mentions</li>
              </ul>
              <Button 
                onClick={() => handleSponsorCheckout('Supporting', 10000)}
                className="w-full bg-white text-purple-800 hover:bg-gray-100 font-semibold py-2 px-4 rounded transition-all"
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Purchase Supporting Sponsorship
              </Button>
            </div>
            
            <div className="bg-white bg-opacity-20 p-6 rounded-lg">
              <h4 className="text-xl font-bebas tracking-wide mb-2">Friendship</h4>
              <p className="text-3xl font-bold mb-2">$5,000</p>
              <ul className="text-sm space-y-1 text-purple-100 mb-4">
                <li>• 5 tickets included</li>
                <li>• Full page ad in program</li>
                <li>• Digital screen recognition</li>
                <li>• Social media promotion</li>
                <li>• Event networking access</li>
              </ul>
              <Button 
                onClick={() => handleSponsorCheckout('Friendship', 5000)}
                className="w-full bg-white text-purple-800 hover:bg-gray-100 font-semibold py-2 px-4 rounded transition-all"
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Purchase Friendship Sponsorship
              </Button>
            </div>
          </div>
          <Button 
            className="bg-white text-alianza-primary hover:bg-gray-50 px-8 py-3 font-semibold hover:shadow-lg transform hover:scale-105 transition-all"
          >
            Contact Us About Sponsorship
          </Button>
        </div>

        {/* Individual Tickets & Contact Info */}
        <div className="mt-16 grid md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-xl shadow-lg">
            <h3 className="text-2xl font-bold mb-6 text-alianza-primary">Individual Tickets</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-semibold">Full Table (10 seats)</span>
                <span className="text-xl font-bold text-alianza-primary">$3,000</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-semibold">Individual Seat</span>
                <span className="text-xl font-bold text-alianza-primary">$200</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="font-semibold">Elected Official Package</span>
                <span className="text-xl font-bold text-alianza-primary">$1,500</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg">
            <h3 className="text-2xl font-bold mb-6 text-alianza-primary">Contact Information</h3>
            <div className="space-y-4">
              <div>
                <p className="font-semibold">Email:</p>
                <p className="text-gray-600">marcos@alianza.org</p>
              </div>
              <div>
                <p className="font-semibold">Phone:</p>
                <p className="text-gray-600">(813) 760-8786</p>
              </div>
              <div>
                <p className="font-semibold">Event Date & Time:</p>
                <p className="text-gray-600">October 10, 2025 | 6:00 PM</p>
              </div>
              <div>
                <p className="font-semibold">Venue:</p>
                <p className="text-gray-600">Winter Park Library & Events Center<br />1052 W Morse Blvd, Winter Park, FL 32789</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
