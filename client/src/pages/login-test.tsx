import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

export default function LoginTest() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <Card className="w-96">
        <CardHeader>
          <CardTitle>Authentication Test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <strong>Status:</strong>{" "}
            <Badge variant={isAuthenticated ? "default" : "destructive"}>
              {isAuthenticated ? "Authenticated" : "Not Authenticated"}
            </Badge>
          </div>
          
          {user && (
            <div className="space-y-2">
              <div><strong>Email:</strong> {user.email}</div>
              <div><strong>Name:</strong> {user.firstName} {user.lastName}</div>
              <div>
                <strong>Alianza Team:</strong>{" "}
                <Badge variant={user.isAlianzaTeam ? "default" : "secondary"}>
                  {user.isAlianzaTeam ? "Yes" : "No"}
                </Badge>
              </div>
            </div>
          )}
          
          <div className="flex flex-col gap-2">
            {!isAuthenticated ? (
              <Button onClick={() => window.location.href = "/api/login"}>
                Login with Replit
              </Button>
            ) : (
              <>
                <Link href="/admin">
                  <Button className="w-full">Go to Admin Panel</Button>
                </Link>
                <Link href="/dashboard">
                  <Button className="w-full">Go to Dashboard</Button>
                </Link>
                <Button 
                  variant="outline" 
                  onClick={() => window.location.href = "/api/logout"}
                >
                  Logout
                </Button>
              </>
            )}
            <Link href="/">
              <Button variant="ghost" className="w-full">Back to Home</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}