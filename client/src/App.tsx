import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import About from "@/pages/about";
import Sponsors from "@/pages/sponsors";
import PastGalas from "@/pages/past-galas";
import SummerPrograms from "@/pages/summer-programs";
import SilentAuction from "@/pages/silent-auction";
import Dashboard from "@/pages/dashboard";
import Admin from "@/pages/admin";
import LiveAuction from "@/pages/live-auction";
import Checkout from "@/pages/checkout";
import Confirmation from "@/pages/confirmation";
import TableBooking from "@/pages/table-booking";
import NotFound from "@/pages/not-found";
import LoginTest from "@/pages/login-test";
import TeamLogin from "@/pages/team-login";
// Temporarily disabled voice components for deployment
// import StripeTest from "@/components/stripe-test";
// import StripeDebugger from "@/components/stripe-debug";
import Navigation from "@/components/navigation";
import Footer from "@/components/footer";



function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/about" component={About} />
      <Route path="/past-galas" component={PastGalas} />
      <Route path="/summer-programs" component={SummerPrograms} />
      <Route path="/silent-auction" component={SilentAuction} />
      <Route path="/sponsors" component={Sponsors} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/admin" component={Admin} />
      <Route path="/live-auction" component={LiveAuction} />
      <Route path="/seat-selection" component={TableBooking} />
      <Route path="/seats" component={TableBooking} />
      <Route path="/table-booking" component={TableBooking} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/confirmation" component={Confirmation} />
      <Route path="/login-test" component={LoginTest} />
      <Route path="/team" component={TeamLogin} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-gray-50">
          <Navigation />
          <main>
            <Router />
          </main>
          <Footer />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
