import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { 
  Shield, 
  BarChart3, 
  Users, 
  Calendar, 
  DollarSign, 
  Settings,
  ArrowRight,
  LogIn,
  Home
} from "lucide-react";

export default function TeamLogin() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();

  const alianzaTeamEmails = [
    "marcos@alianza.org",
    "admin@alianza.org", 
    "team@alianza.org",
    "kevin@topdoerr.com"
  ];
  
  const isAlianzaTeam = alianzaTeamEmails.includes(user?.email || "") ||
    user?.email?.includes("@alianzacenter.org") || 
    user?.email?.includes("@topdoerr.com");

  useEffect(() => {
    if (!isLoading && isAuthenticated && !isAlianzaTeam) {
      toast({
        title: "Access Restricted",
        description: "This area is for Alianza team members only",
        variant: "destructive",
      });
    }
  }, [isAuthenticated, isAlianzaTeam, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-orange-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-alianza-cream via-orange-50 to-alianza-cream relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-1/4 left-1/6 w-96 h-96 bg-alianza-brown rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/6 w-64 h-64 bg-orange-400 rounded-full blur-3xl"></div>
      </div>
      
      <div className="container mx-auto px-4 py-20 relative z-10">
        {/* Header */}
        <div className="text-center mb-20 floating-animation">
          <div className="flex items-center justify-center mb-8">
            <img 
              src="https://alianza.org/wp-content/uploads/alianza_logo.svg" 
              alt="Alianza Center Logo" 
              className="h-20 w-auto mr-4 scale-animation"
            />
          </div>
          <h1 className="text-5xl sm:text-6xl font-bebas tracking-wide luxury-heading premium-text-shadow mb-6">
            Alianza Center Team Portal
          </h1>
          <p className="text-2xl text-alianza-brown/80 max-w-3xl mx-auto font-medium">
            Hispanic Heritage Gala 2025 Management System
          </p>
        </div>

        {!isAuthenticated ? (
          // Login Section
          <div className="max-w-md mx-auto">
            <Card className="shadow-lg">
              <CardHeader className="text-center">
                <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-2xl">Sign in with TopDoerr AI Technologies</CardTitle>
                <p className="text-gray-600 mt-2">
                  Access the team dashboard with your authorized account
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={() => window.location.href = "/api/login"}
                  className="w-full bg-gradient-to-r from-primary to-pink-600 hover:opacity-90 transition-all"
                  size="lg"
                >
                  <LogIn className="w-5 h-5 mr-2" />
                  Sign in with Replit
                </Button>
                <div className="text-center">
                  <Link href="/">
                    <Button variant="ghost" className="text-gray-600">
                      <Home className="w-4 h-4 mr-2" />
                      Back to Gala Website
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : !isAlianzaTeam ? (
          // Access Denied Section
          <div className="max-w-md mx-auto">
            <Card className="shadow-lg border-orange-200">
              <CardHeader className="text-center">
                <div className="mx-auto w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-orange-600" />
                </div>
                <CardTitle className="text-2xl text-orange-800">Access Restricted</CardTitle>
                <p className="text-orange-600 mt-2">
                  This portal is restricted to Alianza Center team members only
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-orange-50 p-4 rounded-lg">
                  <p className="text-sm text-orange-700 mb-2">
                    <strong>Current account:</strong> {user?.email}
                  </p>
                  <p className="text-sm text-orange-700">
                    Please contact your system administrator if you believe this is an error.
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    onClick={() => window.location.href = "/api/logout"}
                    variant="outline"
                    className="flex-1"
                  >
                    Sign Out
                  </Button>
                  <Link href="/" className="flex-1">
                    <Button variant="ghost" className="w-full">
                      Back to Website
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          // Authenticated Team Member Dashboard
          <div className="max-w-4xl mx-auto">
            {/* Welcome Section */}
            <Card className="mb-8 shadow-lg bg-gradient-to-r from-primary/5 to-pink-50">
              <CardContent className="p-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      Welcome, {user?.firstName || user?.email?.split('@')[0]}!
                    </h2>
                    <p className="text-gray-600 mb-4">
                      You have access to the Alianza Center team management tools
                    </p>
                    <Badge className="bg-green-100 text-green-800">
                      ✓ Alianza Team Member
                    </Badge>
                  </div>
                  <div className="hidden md:block">
                    <div className="w-20 h-20 bg-gradient-to-br from-primary to-pink-600 rounded-full flex items-center justify-center">
                      <Users className="w-10 h-10 text-white" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Dashboard Options */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <Link href="/dashboard">
                <Card className="hover:shadow-xl transition-all duration-300 cursor-pointer group">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <BarChart3 className="w-6 h-6 text-blue-600" />
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors" />
                    </div>
                    <CardTitle className="text-xl">Full Analytics Dashboard</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">
                      Complete event management system with real-time analytics, ticket sales, donations, and auction management
                    </p>
                    <div className="space-y-1 text-sm text-gray-500">
                      <div>• Revenue & ticket analytics</div>
                      <div>• Live & silent auction management</div>
                      <div>• Attendee check-in system</div>
                      <div>• Event settings & configuration</div>
                    </div>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/admin">
                <Card className="hover:shadow-xl transition-all duration-300 cursor-pointer group">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                        <Settings className="w-6 h-6 text-purple-600" />
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors" />
                    </div>
                    <CardTitle className="text-xl">Admin Control Panel</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">
                      Quick access administrative tools and overview of key management functions
                    </p>
                    <div className="space-y-1 text-sm text-gray-500">
                      <div>• Quick action buttons</div>
                      <div>• System overview cards</div>
                      <div>• Direct dashboard access</div>
                      <div>• Administrative shortcuts</div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <Card>
                <CardContent className="p-4 text-center">
                  <DollarSign className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-gray-900">Revenue</div>
                  <div className="text-sm text-gray-600">Tracking</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-gray-900">Attendees</div>
                  <div className="text-sm text-gray-600">Management</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Calendar className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-gray-900">Events</div>
                  <div className="text-sm text-gray-600">Planning</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <BarChart3 className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-gray-900">Analytics</div>
                  <div className="text-sm text-gray-600">Reports</div>
                </CardContent>
              </Card>
            </div>

            {/* Footer Actions */}
            <div className="text-center">
              <div className="flex justify-center gap-4">
                <Link href="/">
                  <Button variant="outline">
                    <Home className="w-4 h-4 mr-2" />
                    Gala Website
                  </Button>
                </Link>
                <Button 
                  onClick={() => window.location.href = "/api/logout"}
                  variant="outline"
                >
                  Sign Out
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}