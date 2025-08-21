import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Heart } from "lucide-react";
import DonationPayment from "@/components/donation-payment";
import type { Donation } from "@shared/schema";

export default function DonationBanner() {
  const [isDonationFormOpen, setIsDonationFormOpen] = useState(false);
  const { data: donations } = useQuery<Donation[]>({ queryKey: ["/api/donations"] });
  
  const totalRaised = donations?.reduce((sum, donation) => sum + donation.amount, 0) || 0;
  const goal = 120000;
  const progressPercentage = Math.min((totalRaised / goal) * 100, 100);

  return (
    <section className="py-20 bg-gradient-to-b from-alianza-cream to-orange-50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-alianza-brown rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/3 right-1/4 w-64 h-64 bg-orange-400 rounded-full blur-3xl"></div>
      </div>
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <Card className="glass-morphism premium-shadow border-0 relative overflow-hidden scale-animation">
          {/* Decorative gradient border */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-alianza-earth-gradient"></div>
          
          <CardContent className="p-10 sm:p-16 text-center">
            <div className="flex justify-center mb-8 floating-animation">
              <div className="w-20 h-20 rounded-full flex items-center justify-center bg-alianza-earth-gradient premium-glow">
                <Heart className="w-10 h-10 text-white" />
              </div>
            </div>
            
            <h2 className="text-4xl sm:text-5xl font-bebas tracking-wide mb-6 luxury-heading premium-text-shadow">
              Join Us in Our Mission
            </h2>
            
            <p className="text-xl text-alianza-brown/80 mb-10 max-w-2xl mx-auto leading-relaxed">
              Your contribution will help us continue our work in the community.
            </p>
            
            <div className="mb-10">
              <div className="flex items-baseline justify-center gap-3 mb-6">
                <span className="text-5xl sm:text-6xl font-bold luxury-heading">
                  ${totalRaised.toLocaleString()}
                </span>
                <span className="text-xl text-alianza-brown/70">
                  raised toward our ${goal.toLocaleString()} goal
                </span>
              </div>
              
              <div className="max-w-lg mx-auto">
                <Progress 
                  value={progressPercentage} 
                  className="h-4 bg-alianza-cream/50 premium-glow"
                />
                <div className="flex justify-between text-sm text-alianza-brown/70 mt-3">
                  <span className="font-semibold">{progressPercentage.toFixed(0)}% funded</span>
                  <span className="font-semibold">${(goal - totalRaised).toLocaleString()} to go</span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Button 
                size="lg"
                onClick={() => setIsDonationFormOpen(true)}
                className="premium-button text-white px-10 py-4 text-lg font-semibold bg-alianza-earth-gradient premium-shadow scale-animation"
              >
                Make a Donation
              </Button>
              <Button 
                variant="outline"
                size="lg"
                className="premium-button px-10 py-4 text-lg font-semibold glass-morphism border-alianza-brown/30 text-alianza-brown hover:bg-alianza-brown/5 scale-animation"
              >
                Learn More
              </Button>
            </div>
            
            <div className="mt-10 pt-8 border-t border-alianza-brown/20">
              <p className="text-base text-alianza-brown/70 font-medium">
                Your donation supports scholarship programs and community initiatives
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {isDonationFormOpen && (
        <DonationPayment onClose={() => setIsDonationFormOpen(false)} />
      )}
    </section>
  );
}