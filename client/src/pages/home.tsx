import { useState, useEffect } from "react";
import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Music, ChefHat, Heart, Star, Award, Trophy, Gavel } from "lucide-react";
import { Link, useLocation } from "wouter";
// Removed old SeatSelection modal component
import CheckoutForm from "@/components/checkout-form";
import DonationBanner from "@/components/donation-banner";
import DonationPayment from "@/components/donation-payment";


export default function Home() {
  const [, setLocation] = useLocation();
  // Removed seat selection modal state
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  // Removed selectedSeats state - now handled in separate seat selection page
  const [isDonationFormOpen, setIsDonationFormOpen] = useState(false);
  
  // Countdown state
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const targetDate = new Date('2025-10-10T18:00:00').getTime();

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000)
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleSeatSelectionOpen = () => {
    setLocation("/table-booking");
  };

  // Removed old seat selection modal handlers

  const handleCheckoutClose = () => {
    setIsCheckoutOpen(false);
  };

  const handleDonationOpen = () => {
    setIsDonationFormOpen(true);
  };

  const handleDonationClose = () => {
    setIsDonationFormOpen(false);
  };

  const handleSponsorshipPayment = (amount: number, tier: string) => {
    console.log(`🎯 Sponsorship button clicked: ${tier} for $${amount}`);
    const params = new URLSearchParams({
      type: 'donation',
      amount: amount.toString(),
      description: `${tier} Sponsorship - Hispanic Heritage Gala 2025`
    });
    const url = `/checkout?${params.toString()}`;
    console.log(`🔄 Redirecting to: ${url}`);
    setLocation(url);
  };

  return (
    <>
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* YouTube Video Background */}
        <div className="absolute inset-0">
          <iframe
            src="https://www.youtube.com/embed/5wVAmXVzo3Y?autoplay=1&mute=1&loop=1&playlist=5wVAmXVzo3Y&controls=0&showinfo=0&rel=0&iv_load_policy=3&modestbranding=1&playsinline=1&enablejsapi=1&disablekb=1&fs=0&cc_load_policy=0&color=white&autohide=1"
            className="w-full h-full"
            style={{ 
              width: '120vw', 
              height: '67.5vw', // 16:9 aspect ratio scaled up
              minHeight: '120vh',
              minWidth: '213.33vh', // 16:9 aspect ratio scaled up
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              border: 'none',
              outline: 'none',
              pointerEvents: 'none'
            }}
            frameBorder="0"
            scrolling="no"
            allow="autoplay; encrypted-media"
            title="Hero Background Video"
          />
          {/* Fallback gradient background - only shows if video fails */}
          <div 
            className="absolute inset-0 fallback-bg" 
            style={{ 
              background: 'linear-gradient(135deg, #89366d 0%, #8b3970 100%)',
              opacity: 0,
              zIndex: -1
            }}
          ></div>
          {/* Light overlay to ensure text readability over video */}
          <div className="absolute inset-0" style={{ background: 'rgba(0, 0, 0, 0.4)', zIndex: 1 }}></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20" style={{ zIndex: 2 }}>
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bebas tracking-wide text-white mb-6 animate-fade-in">
              4th Annual Hispanic Heritage
              <span className="block text-blue-100">Gala & Award</span>
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto font-medium">
              Celebrating Our Heritage, Honoring Our Leaders.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <div className="text-center text-white">
                <p className="text-sm uppercase tracking-wide text-pink-200">Date</p>
                <p className="text-lg font-semibold">October 10, 2025</p>
              </div>
              <div className="hidden sm:block w-1 h-12 bg-pink-200"></div>
              <div className="text-center text-white">
                <p className="text-sm uppercase tracking-wide text-pink-200">Time</p>
                <p className="text-lg font-semibold">6:00 PM</p>
              </div>
              <div className="hidden sm:block w-1 h-12 bg-pink-200"></div>
              <div className="text-center text-white">
                <p className="text-sm uppercase tracking-wide text-pink-200">Venue</p>
                <p className="text-lg font-semibold">Winter Park Library & Events Center</p>
              </div>
            </div>

            {/* Countdown Timer */}
            <div className="mb-12">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 max-w-2xl mx-auto">
                <p className="text-white text-lg font-semibold mb-4 text-center">Event Countdown</p>
                <div className="grid grid-cols-4 gap-4 text-center">
                  <div className="bg-white/20 rounded-lg p-3">
                    <div className="text-2xl sm:text-3xl font-bold text-white">{timeLeft.days}</div>
                    <div className="text-sm text-blue-100">Days</div>
                  </div>
                  <div className="bg-white/20 rounded-lg p-3">
                    <div className="text-2xl sm:text-3xl font-bold text-white">{timeLeft.hours}</div>
                    <div className="text-sm text-blue-100">Hours</div>
                  </div>
                  <div className="bg-white/20 rounded-lg p-3">
                    <div className="text-2xl sm:text-3xl font-bold text-white">{timeLeft.minutes}</div>
                    <div className="text-sm text-blue-100">Minutes</div>
                  </div>
                  <div className="bg-white/20 rounded-lg p-3">
                    <div className="text-2xl sm:text-3xl font-bold text-white">{timeLeft.seconds}</div>
                    <div className="text-sm text-blue-100">Seconds</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={handleSeatSelectionOpen}
                className="bg-white hover:bg-gray-50 text-alianza-primary px-8 py-4 text-lg font-semibold hover:shadow-xl transform hover:scale-105 transition-all"
              >Reserve a table</Button>
              <Button 
                onClick={handleDonationOpen}
                className="bg-alianza-earth-gradient text-white hover:opacity-90 px-8 py-4 text-lg font-semibold hover:shadow-xl transform hover:scale-105 transition-all"
              >
                Make a Donation
              </Button>
            </div>
          </div>
        </div>
      </section>
      {/* Donation Banner - Right after hero */}
      <DonationBanner />
      {/* Event Details Section */}
      <section className="py-20 bg-alianza-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bebas tracking-wide mb-4 text-alianza-brown">Event Highlights</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">Experience an evening of culture, music, and celebration</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="text-center p-8 bg-gradient-to-br from-purple-50 to-white shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="pt-6">
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: 'linear-gradient(135deg, #89366d, #8b3970)' }}>
                  <Music className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bebas tracking-wide mb-4 text-alianza-brown">Live Performances</h3>
                <p className="text-gray-600">Enjoy traditional and contemporary Hispanic music and dance performances throughout the evening.</p>
              </CardContent>
            </Card>
            
            <Card className="text-center p-8 bg-gradient-to-br from-purple-50 to-white shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="pt-6">
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: 'linear-gradient(135deg, #89366d, #8b3970)' }}>
                  <ChefHat className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bebas tracking-wide mb-4 text-alianza-brown">Authentic Cuisine</h3>
                <p className="text-gray-600">Savor delicious traditional dishes from various Hispanic cultures prepared by renowned chefs.</p>
              </CardContent>
            </Card>
            
            <Card className="text-center p-8 bg-gradient-to-br from-purple-50 to-white shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="pt-6">
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: 'linear-gradient(135deg, #89366d, #8b3970)' }}>
                  <Heart className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bebas tracking-wide mb-4 text-alianza-brown">Community Impact</h3>
                <p className="text-gray-600">Support scholarship programs and community initiatives that empower Hispanic youth.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      {/* Sponsorship Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bebas tracking-wide mb-4" style={{ color: '#89366d' }}>
              Become a Sponsor
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Partner with us to support the Hispanic community and showcase your commitment to diversity and inclusion
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {/* Presenting Tier */}
            <Card className="relative overflow-hidden hover:shadow-xl transition-shadow border-2 border-alianza-brown bg-alianza-cream">
              <div className="absolute top-0 left-0 right-0 h-1 bg-alianza-earth-gradient"></div>
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center bg-alianza-earth-gradient shadow-lg">
                  <Star className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bebas tracking-wide mb-2 text-alianza-brown">
                  Presenting
                </h3>
                <div className="text-4xl font-bold mb-4 text-alianza-brown">
                  $25,000
                </div>
                <ul className="text-left space-y-3 mb-8 text-gray-600">
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full mr-3 bg-alianza-brown"></div>
                    VIP Red Carpet exclusive
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full mr-3 bg-alianza-brown"></div>
                    2 reserved tables for 10
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full mr-3 bg-alianza-brown"></div>
                    Full page ad in program
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full mr-3 bg-alianza-brown"></div>
                    15 minute radio interview
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full mr-3 bg-alianza-brown"></div>
                    Official presenter opportunities
                  </li>
                </ul>
                <Button 
                  className="w-full text-white font-semibold py-3 hover:shadow-lg transition-all bg-alianza-earth-gradient hover:opacity-90"
                  onClick={() => handleSponsorshipPayment(25000, 'Presenting')}
                >
                  Become a Presenting Sponsor
                </Button>
              </CardContent>
            </Card>

            {/* Supporting Tier */}
            <Card className="relative overflow-hidden hover:shadow-xl transition-shadow border-2 bg-gradient-to-br from-pink-50 to-purple-50" style={{ borderColor: '#89366d' }}>
              <div className="absolute top-0 left-0 right-0 h-1" style={{ background: 'linear-gradient(90deg, #89366d, #8b3970)' }}></div>
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #89366d, #8b3970)' }}>
                  <Award className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bebas tracking-wide mb-2" style={{ color: '#89366d' }}>
                  Supporting
                </h3>
                <div className="text-4xl font-bold mb-4" style={{ color: '#89366d' }}>
                  $10,000
                </div>
                <ul className="text-left space-y-3 mb-8 text-gray-600">
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full mr-3" style={{ backgroundColor: '#89366d' }}></div>
                    1 reserved table for 10
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full mr-3" style={{ backgroundColor: '#89366d' }}></div>
                    VIP reception with open bar
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full mr-3" style={{ backgroundColor: 'var(--alianza-pink)' }}></div>
                    Table for 8
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full mr-3" style={{ backgroundColor: 'var(--alianza-pink)' }}></div>
                    Program recognition
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 rounded-full mr-3" style={{ backgroundColor: 'var(--alianza-pink)' }}></div>
                    Networking access
                  </li>
                </ul>
                <Button 
                  variant="outline"
                  className="w-full font-semibold py-3 hover:bg-pink-50 transition-all"
                  style={{ borderColor: 'var(--alianza-pink)', color: 'var(--alianza-pink)' }}
                  onClick={() => handleSponsorshipPayment(10000, 'Supporting')}
                >
                  Become a Supporting Sponsor
                </Button>
              </CardContent>
            </Card>

            {/* Silver Tier */}
            <Card className="relative overflow-hidden hover:shadow-xl transition-shadow border-2 border-gray-300 bg-gradient-to-br from-blue-50 to-slate-50">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gray-400 to-gray-500"></div>
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full mx-auto mb-6 flex items-center justify-center">
                  <Trophy className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bebas tracking-wide text-gray-700 mb-2">Friendship</h3>
                <div className="text-4xl font-bold mb-4" style={{ color: 'var(--alianza-blue)' }}>$5,000</div>
                <ul className="text-left space-y-3 mb-8 text-gray-600">
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-gray-400 rounded-full mr-3"></div>
                    Logo in program
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-gray-400 rounded-full mr-3"></div>
                    Table for 6
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-gray-400 rounded-full mr-3"></div>
                    Event recognition
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-gray-400 rounded-full mr-3"></div>
                    Networking opportunities
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-gray-400 rounded-full mr-3"></div>
                    Digital materials
                  </li>
                </ul>
                <Button 
                  variant="outline"
                  className="w-full font-semibold py-3 border-gray-400 text-gray-700 hover:bg-gray-50 transition-all"
                  onClick={() => handleSponsorshipPayment(5000, 'Friendship')}
                >
                  Become a Friendship Sponsor
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="text-center">
            <p className="text-lg text-gray-600 mb-6">
              Ready to make a difference in the Hispanic community?
            </p>
            <Button 
              size="lg"
              className="bg-primary hover:bg-primary/90 text-white px-8 py-4 font-semibold hover:shadow-lg transform hover:scale-105 transition-all"
              onClick={() => setLocation('/sponsors')}
            >
              Contact Us About Sponsorship
            </Button>
          </div>
        </div>
      </section>
      {/* Modals */}
      <CheckoutForm
        isOpen={isCheckoutOpen}
        onClose={handleCheckoutClose}
        selectedSeats={[]}
      />
      {isDonationFormOpen && (
        <DonationPayment onClose={handleDonationClose} />
      )}
    </>
  );
}
