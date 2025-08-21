import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Download } from "lucide-react";

export default function SummerPrograms() {
  const summerPrograms = [
    {
      year: "2025",
      title: "Summer Camp 2025",
      description: "Our upcoming summer program building on years of success, featuring enhanced cultural experiences and expanded educational opportunities for Hispanic youth.",
      videoId: "xsbdqeasfAw",
      videoUrl: "https://youtu.be/xsbdqeasfAw",
      highlights: [
        "Enhanced cultural immersion",
        "Advanced language programs", 
        "Leadership development",
        "Community partnership projects"
      ]
    },
    {
      year: "2024",
      title: "Summer Camp 2024",
      description: "Our most recent summer camp program showcasing cultural activities, educational workshops, and community building experiences for Hispanic youth.",
      videoId: "nMrfcosMZNw",
      videoUrl: "https://www.youtube.com/watch?v=nMrfcosMZNw",
      highlights: [
        "Cultural heritage workshops",
        "Language immersion activities", 
        "Art and music programs",
        "Community service projects"
      ]
    },
    {
      year: "2022", 
      title: "Summer Camp 2022",
      description: "A foundational year for our summer programming, bringing together young people to celebrate Hispanic culture and build lasting friendships.",
      videoId: "b2Ej1LGj8wM",
      videoUrl: "https://www.youtube.com/watch?v=b2Ej1LGj8wM",
      highlights: [
        "Traditional dance lessons",
        "Cooking classes with families",
        "Storytelling sessions", 
        "Sports and recreation"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-alianza-cream via-orange-50 to-alianza-cream relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-1/4 left-1/6 w-96 h-96 bg-alianza-brown rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/6 w-64 h-64 bg-orange-400 rounded-full blur-3xl"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
        <div className="text-center mb-20 floating-animation">
          <h1 className="text-5xl sm:text-6xl font-bebas tracking-wide mb-8 luxury-heading premium-text-shadow">
            Summer Programs
          </h1>
          <p className="text-2xl text-alianza-brown/80 max-w-3xl mx-auto font-medium mb-8">
            Educational and cultural programs that connect our youth with their heritage while building confidence, community, and lasting memories
          </p>
          
          {/* Download Report Button */}
          <div className="text-center mb-12">
            <a 
              href="/Youth-Leadership-Development-Summer-Program-Report-2025.pdf"
              download="Youth Leadership Development Summer Program Report 2025.pdf"
              className="inline-flex items-center"
            >
              <Button 
                className="bg-alianza-earth-gradient text-white hover:opacity-90 px-8 py-4 text-lg font-semibold hover:shadow-xl transform hover:scale-105 transition-all premium-shadow"
              >
                <Download className="w-5 h-5 mr-2" />
                Download 2025 Impact Summer Program Report
              </Button>
            </a>
          </div>
        </div>

        {/* Program Videos Section */}
        <div className="space-y-16 mb-20">
          {summerPrograms.map((program, index) => (
            <Card key={program.year} className="glass-morphism overflow-hidden premium-shadow border-0 scale-animation">
              <div className={`grid lg:grid-cols-2 gap-0 ${index % 2 === 1 ? 'lg:grid-flow-col-dense' : ''}`}>
                <div className={`${index % 2 === 1 ? 'lg:col-start-2' : ''}`}>
                  <a 
                    href={program.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block relative group cursor-pointer h-full"
                  >
                    <img 
                      src={`https://img.youtube.com/vi/${program.videoId}/maxresdefault.jpg`}
                      alt={program.title}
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
                </div>
                <CardContent className={`p-8 lg:p-12 flex flex-col justify-center ${index % 2 === 1 ? 'lg:col-start-1' : ''}`}>
                  <div className="mb-4">
                    <span className="text-3xl font-bold text-alianza-brown">{program.year}</span>
                    <span className="text-lg text-gray-500 ml-2">Program</span>
                  </div>
                  
                  <h3 className="text-2xl font-bold text-alianza-brown mb-3" style={{ fontFamily: 'Bebas Neue, sans-serif' }}>
                    {program.title}
                  </h3>
                  
                  <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
                    {program.description}
                  </p>
                  
                  <div>
                    <h4 className="font-semibold text-alianza-brown mb-3">Program Highlights:</h4>
                    <ul className="space-y-2">
                      {program.highlights.map((highlight, idx) => (
                        <li key={idx} className="flex items-center text-gray-600 dark:text-gray-300">
                          <div className="w-2 h-2 bg-alianza-brown rounded-full mr-3"></div>
                          {highlight}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </div>
            </Card>
          ))}
        </div>

        {/* Call to Action */}
        <div className="mt-16 p-8 rounded-xl text-center text-white" style={{ background: 'linear-gradient(to right, #89366d, #8b3970)' }}>
          <h3 className="text-3xl font-bold mb-4" style={{ fontFamily: 'Bebas Neue, sans-serif' }}>Join Our 2025 Program</h3>
          <p className="text-xl mb-6 text-purple-100">
            Experience the amazing summer camp activities showcased in our videos. Build friendships, celebrate culture, and create lasting memories.
          </p>
          <div className="text-center">
            <span className="text-lg font-semibold">Contact us for 2025 summer program information</span>
          </div>
        </div>
      </div>
    </div>
  );
}