import { Card, CardContent } from "@/components/ui/card";
import { GraduationCap, Users, Globe } from "lucide-react";

export default function About() {
  return (
    <section className="py-20 bg-gradient-to-br from-alianza-cream via-orange-50 to-alianza-cream relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-1/4 left-1/6 w-96 h-96 bg-alianza-brown rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/6 w-64 h-64 bg-orange-400 rounded-full blur-3xl"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-20 floating-animation">
          <h1 className="text-5xl sm:text-6xl font-bebas tracking-wide mb-8 luxury-heading premium-text-shadow">About Us</h1>
          <p className="text-2xl text-alianza-brown/80 max-w-3xl mx-auto font-medium">Celebrating the rich cultural heritage and contributions of the Hispanic community</p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-16 items-center mb-20">
          <div className="scale-animation">
            <img 
              src="https://cityofwinterpark.org/wp-content/uploads/2021/06/WPEC-reservations-streetview-from-morse-boulevard-scaled.jpg" 
              alt="Traditional Hispanic cultural decorations and textiles" 
              className="rounded-2xl premium-shadow w-full h-auto"
            />
          </div>
          <div>
            <h3 className="text-4xl font-bebas tracking-wide luxury-heading mb-8">About the Gala</h3>
            <p className="text-alianza-brown/80 mb-8 leading-relaxed text-lg">
              Alianza Center's Fourth annual gala will be more than just an event; it will be an entertaining and uplifting experience that offers our allies the opportunity to demonstrate support for the Hispanic community and one of its premier organizations.
            </p>
            <p className="text-alianza-brown/80 mb-8 leading-relaxed text-lg">
              By supporting this gala, you will become part of a movement that recognizes and uplifts the voices of our community's new generations in growth, leadership and positive identity. We will meet at the glamorous event hall of the Winter Park Library & Event Center together with distinguished guests, celebrating the vibrant spirit of Hispanic culture.
            </p>
            <div className="glass-morphism premium-glow border-l-4 border-alianza-brown p-8 rounded-2xl">
              <h4 className="font-bebas text-xl tracking-wide luxury-heading mb-3">2025 Theme: "Tradiciones Que Inspiran"</h4>
              <p className="text-alianza-brown/80 text-lg">Celebrating traditions that inspire future generations</p>
            </div>
          </div>
        </div>
        
        <div className="grid md:grid-cols-3 gap-10 mb-20">
          <Card className="glass-morphism p-10 premium-shadow text-center border-0 scale-animation floating-animation">
            <CardContent className="pt-6">
              <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8 bg-alianza-earth-gradient premium-glow">
                <GraduationCap className="w-10 h-10 text-white" />
              </div>
              <h4 className="text-2xl font-bebas tracking-wide luxury-heading mb-6">Youth Development</h4>
              <p className="text-alianza-brown/80 text-lg leading-relaxed">With your support, we fund summer camps, after-school programs like The Wetland Ambassadors at Roberto Clemente Middle School, and other youth activities and workshops.</p>
            </CardContent>
          </Card>
          
          <Card className="glass-morphism p-10 premium-shadow text-center border-0 scale-animation floating-animation">
            <CardContent className="pt-6">
              <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8 bg-alianza-earth-gradient premium-glow">
                <Users className="w-10 h-10 text-white" />
              </div>
              <h4 className="text-2xl font-bebas tracking-wide luxury-heading mb-6">Community Building</h4>
              <p className="text-alianza-brown/80 text-lg leading-relaxed">Creating connections and fostering relationships within the Hispanic community and beyond.</p>
            </CardContent>
          </Card>
          
          <Card className="glass-morphism p-10 premium-shadow text-center border-0 scale-animation floating-animation">
            <CardContent className="pt-6">
              <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8 bg-alianza-earth-gradient premium-glow">
                <Globe className="w-10 h-10 text-white" />
              </div>
              <h4 className="text-2xl font-bebas tracking-wide luxury-heading mb-6">Cultural Preservation</h4>
              <p className="text-alianza-brown/80 text-lg leading-relaxed">Preserving and sharing Hispanic traditions, arts, and cultural heritage for future generations.</p>
            </CardContent>
          </Card>
        </div>
        
        {/* Event Program */}
        <div className="glass-morphism p-12 rounded-2xl premium-shadow">
          <h3 className="text-4xl font-bebas tracking-wide luxury-heading mb-12 text-center">Event Program</h3>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(to bottom right, #89366d, #8b3970)' }}>
                  <span className="text-white font-bold">7:00</span>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">Cocktail Reception</h4>
                  <p className="text-gray-600">Welcome drinks and networking</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(to bottom right, #89366d, #8b3970)' }}>
                  <span className="text-white font-bold">8:00</span>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">Dinner Service</h4>
                  <p className="text-gray-600">Authentic Hispanic cuisine</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(to bottom right, #89366d, #8b3970)' }}>
                  <span className="text-white font-bold">9:00</span>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">Cultural Performances</h4>
                  <p className="text-gray-600">Traditional music and dance</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(to bottom right, #89366d, #8b3970)' }}>
                  <span className="text-white font-bold text-xs">9:30</span>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">Awards Ceremony</h4>
                  <p className="text-gray-600">Recognizing community leaders</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(to bottom right, #89366d, #8b3970)' }}>
                  <span className="text-white font-bold text-xs">10:00</span>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">Dancing & Celebration</h4>
                  <p className="text-gray-600">Live music and dancing</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(to bottom right, #89366d, #8b3970)' }}>
                  <span className="text-white font-bold text-xs">11:00</span>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">Closing</h4>
                  <p className="text-gray-600">Final remarks and farewell</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
