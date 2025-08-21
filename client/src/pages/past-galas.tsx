import { Card, CardContent } from "@/components/ui/card";
import gala2024Video from "@assets/Untitled design_1754355138599.mp4";

export default function PastGalas() {
  const pastGalas = [
    {
      year: "2024",
      theme: "Tradición y Transformación",
      description: "Tradition and Transformation - A spectacular evening celebrating our cultural heritage while embracing innovation and growth in our community",
      attendees: 320,
      raised: "$95,000",
      video: gala2024Video,
      type: "video"
    },
    {
      year: "2023",
      theme: "Celebrando Nuestras Raíces", 
      description: "Celebrating Our Roots - A night honoring traditional Hispanic heritage",
      attendees: 280,
      raised: "$85,000",
      image: "https://img.youtube.com/vi/nksYD2Dvb6Y/maxresdefault.jpg",
      video: "https://youtu.be/nksYD2Dvb6Y?si=Qc3H0kBEcZYCqCY6",
      type: "image"
    },
    {
      year: "2022", 
      theme: "Unidos en la Diversidad",
      description: "United in Diversity - Showcasing the rich tapestry of Hispanic cultures",
      attendees: 265,
      raised: "$78,500",
      image: "https://i.postimg.cc/ZnDPXS1F/Whats-App-Image-2025-08-09-at-17-37-33.jpg",
      type: "image"
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-alianza-cream via-orange-50 to-alianza-cream relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-1/4 left-1/6 w-96 h-96 bg-alianza-brown rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/6 w-64 h-64 bg-orange-400 rounded-full blur-3xl"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-20 floating-animation">
          <h1 className="text-5xl sm:text-6xl font-bebas tracking-wide mb-8 luxury-heading premium-text-shadow">Flashbacks</h1>
          <p className="text-2xl text-alianza-brown/80 max-w-3xl mx-auto font-medium">
            A look back at our previous celebrations and the impact we've made together
          </p>
        </div>

        <div className="space-y-16">
          {pastGalas.map((gala, index) => (
            <Card key={gala.year} className="glass-morphism overflow-hidden premium-shadow border-0 scale-animation">
              <div className={`grid lg:grid-cols-2 gap-0 ${index % 2 === 1 ? 'lg:grid-flow-col-dense' : ''}`}>
                <div className={`${index % 2 === 1 ? 'lg:col-start-2' : ''}`}>
                  {gala.type === "video" ? (
                    <video 
                      src={gala.video}
                      controls
                      className="w-full h-64 lg:h-full object-cover"
                      poster={gala.image}
                    >
                      Your browser does not support the video tag.
                    </video>
                  ) : gala.video ? (
                    <a 
                      href={gala.video}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block relative group cursor-pointer h-full"
                    >
                      <img 
                        src={gala.image}
                        alt={`${gala.year} Hispanic Heritage Gala`}
                        className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z"/>
                          </svg>
                        </div>
                      </div>
                    </a>
                  ) : (
                    <img 
                      src={gala.image}
                      alt={`${gala.year} Hispanic Heritage Gala`}
                      className="w-full h-64 lg:h-full object-cover"
                    />
                  )}
                </div>
                <CardContent className={`p-8 lg:p-12 flex flex-col justify-center ${index % 2 === 1 ? 'lg:col-start-1' : ''}`}>
                  <div className="mb-4">
                    <span className="text-3xl font-bold text-alianza-brown">{gala.year}</span>
                    <span className="text-lg text-gray-500 ml-2">Gala</span>
                  </div>
                  
                  <h3 className="text-2xl font-bold text-alianza-brown mb-3">
                    {gala.theme}
                  </h3>
                  
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    {gala.description}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="bg-alianza-cream border border-alianza-brown/20 p-4 rounded-lg text-center">
                      <div className="text-2xl font-bold text-alianza-brown">{gala.attendees}</div>
                      <div className="text-sm text-gray-600">Attendees</div>
                    </div>
                    <div className="bg-alianza-cream border border-alianza-brown/20 p-4 rounded-lg text-center">
                      <div className="text-2xl font-bold text-alianza-brown">{gala.raised}</div>
                      <div className="text-sm text-gray-600">Raised</div>
                    </div>
                  </div>
                </CardContent>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-16 p-8 rounded-xl text-center text-white" style={{ background: 'linear-gradient(to right, #89366d, #8b3970)' }}>
          <h3 className="text-3xl font-bold mb-4">Join Us This Year</h3>
          <p className="text-xl mb-6 text-purple-100">
            Be part of our 4th Annual Hispanic Heritage Gala & Award and help us create another memorable evening
          </p>
          <div className="text-center">
            <span className="text-lg font-semibold">October 10, 2025 • Winter Park Library & Events Center</span>
          </div>
        </div>
      </div>
    </section>
  );
}