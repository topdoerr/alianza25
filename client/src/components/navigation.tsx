import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";

export default function Navigation() {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { path: "/about", label: "About Us" },
    { path: "/past-galas", label: "Past Galas" },
    { path: "/summer-programs", label: "Summer Programs" },
    { path: "/silent-auction", label: "Silent Auction" },
    { path: "/sponsors", label: "Become a Sponsor" },
  ];

  const isActive = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="glass-morphism backdrop-blur-lg border-b border-white/20 sticky top-0 z-50 premium-shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-18">
          <div className="flex items-center">
            <Link href="/" className="flex items-center">
              <img 
                src="https://alianza.org/wp-content/uploads/alianza_logo.svg" 
                alt="Alianza Logo" 
                className="h-8 w-auto"
              />
              <span className="ml-3 font-bold text-alianza-brown text-[12px]">Hispanic Heritage Gala</span>
            </Link>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className={`font-medium transition-colors ${
                  isActive(item.path)
                    ? "text-alianza-brown"
                    : "text-gray-700 hover:text-alianza-brown"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link href="/team">
              <Button 
                variant="outline"
                className="border-alianza-brown text-alianza-brown hover:bg-alianza-brown hover:text-white transition-all mr-2"
              >
                Team Portal
              </Button>
            </Link>
            <Button 
              onClick={() => window.location.href = '/seats'}
              className="bg-alianza-gradient text-white hover:opacity-90 hover:shadow-lg transition-all"
            >
              Reserve a table
            </Button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Button>
          </div>
        </div>
      </div>
      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className={`block px-3 py-2 font-medium transition-colors ${
                  isActive(item.path)
                    ? "text-[#89366d]"
                    : "text-gray-700 hover:text-[#89366d]"
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <div className="px-3 py-2 space-y-2">
              <Link href="/team" onClick={() => setIsMobileMenuOpen(false)}>
                <Button 
                  variant="outline" 
                  className="w-full border-alianza-brown text-alianza-brown hover:bg-alianza-brown hover:text-white"
                >
                  Team Portal
                </Button>
              </Link>
              <Button 
                onClick={() => {
                  window.location.href = '/seats';
                  setIsMobileMenuOpen(false);
                }}
                className="w-full bg-alianza-gradient text-white hover:opacity-90"
              >
                Reserve a table
              </Button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
