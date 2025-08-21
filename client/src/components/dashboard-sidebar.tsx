import { Link, useLocation } from "wouter";
import { LayoutDashboard, Ticket, Heart, Users, Settings } from "lucide-react";

export default function DashboardSidebar() {
  const [location] = useLocation();

  const navItems = [
    { path: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { path: "/dashboard/tickets", label: "Tickets", icon: Ticket },
    { path: "/dashboard/donations", label: "Donations", icon: Heart },
    { path: "/dashboard/attendees", label: "Attendees", icon: Users },
    { path: "/dashboard/settings", label: "Settings", icon: Settings },
  ];

  const isActive = (path: string) => {
    if (path === "/dashboard" && location === "/dashboard") return true;
    if (path !== "/dashboard" && location.startsWith(path)) return true;
    return false;
  };

  return (
    <div className="w-64 bg-white shadow-lg min-h-screen">
      <div className="p-6 border-b">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-pink-400 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">HH</span>
          </div>
          <div className="ml-3">
            <h3 className="font-bold text-gray-900">Admin Panel</h3>
            <p className="text-sm text-gray-600">Gala Dashboard</p>
          </div>
        </div>
      </div>
      
      <nav className="p-4">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.path}>
                <Link
                  href={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                    isActive(item.path)
                      ? "text-pink-500 bg-pink-50"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
