import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "./utils";
import { Heart, PlusCircle, Home, Grid3X3, Phone, User, LogOut, Menu, X, UserPlus, UserRound, Building2, Bike, CheckCircle2 } from "lucide-react";
import { Button } from "./Components/ui/button";
import { Outlet } from "react-router-dom";
import { clearStoredToken, clearStoredUser, getStoredToken, getUserFromToken, getStoredUser, isTrialActive, trialDaysLeft, accessDaysLeft } from "./utils/auth";
//import { User as UserEntity } from "./Entities/User";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "./Components/ui/dropdown-menu";


interface UserType {
  full_name?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  avatarUrl?: string;
}

type LoginAccountType = "individual" | "dealer";

// Financing/Insurance/Inspections/Shipping aren't launched yet — keep the menu
// built and ready, just hidden from the live site until it's time to ship it.
const SHOW_SERVICES_MENU = false;

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<UserType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
;

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    const cached = getStoredUser();
    setUser(cached ?? getUserFromToken(token));
    setIsLoading(false);
  }, [location.pathname, location.search]);

  const storedUser = getStoredUser();
  const isSubscribed = !!storedUser?.hasActiveSubscription;
  const onTrial = !isSubscribed && isTrialActive(storedUser);
  const trialDays = trialDaysLeft(storedUser);
  const accessDays = accessDaysLeft(storedUser);

  const handleLogin = (accountType: LoginAccountType) => {
    const searchParams = new URLSearchParams({
      accountType,
      returnTo: `${location.pathname}${location.search}${location.hash}`,
    });

    navigate(`/login?${searchParams.toString()}`, { state: { accountType } });
  };

  const handleLogout = () => {
    clearStoredToken();
    clearStoredUser();
    setUser(null);
    navigate("/");
  };

const isActive = (pageName: string): boolean => {
  if (pageName === "Home") {
    return location.pathname === "/" || location.pathname.toLowerCase() === "/home";
  }
  return location.pathname.toLowerCase() === `/${pageName.toLowerCase()}`;
};


  return (
    <div className="min-h-screen bg-white">
      {/* Top Header Bar */}
      <div className="bg-gray-900 text-white text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-10">
            <div className="flex items-center space-x-6">
              <Link to="/ask-ai" className="hover:text-gray-300 transition-colors">🏍️ Ask our AI: Find Your Perfect Ride</Link>
              <Link to="/contact-us" className="hidden md:inline hover:text-gray-300 transition-colors">Contact Us</Link>
            </div>
            <div className="flex items-center space-x-4">
              {!isLoading && (
                <>
                  {user ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="text-white hover:bg-gray-800 flex items-center">
                          {((user as any).avatarUrl) ? (
                            <img src={(user as any).avatarUrl} alt="avatar" className="w-6 h-6 rounded-full mr-2 object-cover" />
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-gray-200 text-gray-700 mr-2 flex items-center justify-center text-xs font-semibold">
                              {(() => {
                                const name = (user as any).full_name || ((user as any).firstName ? `${(user as any).firstName} ${(user as any).lastName || ''}`.trim() : (user as any).email || 'U');
                                return name ? name.split(' ').map((n: string) => n[0]).slice(0,2).join('').toUpperCase() : 'U';
                              })()}
                            </div>
                          )}
                          <span className="mr-1">{(user as any).full_name || `${(user as any).firstName || ''} ${(user as any).lastName || ''}`.trim() || (user as any).email}</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {!isSubscribed && accessDays > 0 && (
                          <div className="px-3 py-2 text-xs font-medium text-amber-700 bg-amber-50 rounded-t-md border-b border-amber-100">
                            Access expires in {accessDays} day{accessDays !== 1 ? "s" : ""}
                          </div>
                        )}
                        {!isSubscribed && accessDays === 0 && onTrial && (
                          <div className="px-3 py-2 text-xs font-medium text-amber-700 bg-amber-50 rounded-t-md border-b border-amber-100">
                            Trial: {trialDays > 0 ? `${trialDays} day${trialDays !== 1 ? "s" : ""} left` : "expires today"}
                          </div>
                        )}
                        <DropdownMenuItem>
                          <User className="w-4 h-4 mr-2" />
                          My Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to="/my-listings" className="flex items-center w-full">
                            <Bike className="w-4 h-4 mr-2" />
                            My Garage
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Heart className="w-4 h-4 mr-2" />
                          Saved Motorcycles
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={handleLogout}>
                          <LogOut className="w-4 h-4 mr-2" />
                          Logout
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm" onClick={() => handleLogin("individual")} className="text-white hover:bg-gray-800">
                        <UserRound className="w-4 h-4 mr-2" />
                        Login as Individual
                      </Button>
                      <span className="text-gray-400">|</span>
                      <Button variant="ghost" size="sm" onClick={() => handleLogin("dealer")} className="text-white hover:bg-gray-800">
                        <Building2 className="w-4 h-4 mr-2" />
                        Login as Dealer
                      </Button>
                      <span className="text-gray-400">|</span>
                      <Link to="/register" className="flex items-center text-sm text-white hover:bg-gray-800 px-3 py-1.5 rounded-md transition-colors">
                        <UserPlus className="w-4 h-4 mr-2" />
                        Register
                      </Link>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-red-600 to-red-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">M</span>
              </div>
              <span className="text-2xl font-bold text-gray-900">Motos Marketplace</span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-6">
              <Link 
                to="/"
                className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
                  isActive("Home") 
                    ? "bg-red-50 text-red-600" 
                    : "text-gray-700 hover:text-red-600 hover:bg-gray-50"
                }`}
              >
                <Home className="w-4 h-4" />
                <span>Home</span>
              </Link>             
              <Link 
                to={createPageUrl("Browse")}
                className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
                  isActive("Browse") 
                    ? "bg-red-50 text-red-600" 
                    : "text-gray-700 hover:text-red-600 hover:bg-gray-50"
                }`}
              >
                <Grid3X3 className="w-4 h-4" />
                <span>Buy Motorcycles</span>
              </Link>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="text-gray-700 hover:text-red-600 hover:bg-gray-50">
                    Sell Your Motorcycle
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem asChild>
                    <Link to={createPageUrl("Sell")} className="flex items-center w-full">
                      <PlusCircle className="w-4 h-4 mr-2" />
                      List Your Bike
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/trade-in" className="flex items-center w-full">
                      📊 Get Trade-In Value
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/selling-tips" className="flex items-center w-full">
                      📋 Selling Tips
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {isSubscribed ? (
                <Link
                  to="/subscribe"
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-green-50 text-green-700 font-medium text-sm hover:bg-green-100 transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  Subscribed
                </Link>
              ) : (
                <Link
                  to="/subscribe"
                  className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors font-medium ${
                    isActive("subscribe")
                      ? "bg-red-50 text-red-600"
                      : "text-gray-700 hover:text-red-600 hover:bg-gray-50"
                  }`}
                >
                  Subscription
                </Link>
              )}

              <Link
                to="/about-us"
                className="text-gray-700 hover:text-red-600 hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors font-medium"
              >
                About Us
              </Link>

              <Link
                to="/blog"
                className="text-gray-700 hover:text-red-600 hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors font-medium"
              >
                Guides
              </Link>

              {SHOW_SERVICES_MENU && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="text-gray-700 hover:text-red-600 hover:bg-gray-50">
                      Services
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem asChild>
                      <Link to="/coming-soon?feature=Financing" className="flex items-center w-full">
                        💰 Financing
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/coming-soon?feature=Insurance" className="flex items-center w-full">
                        🛡️ Insurance
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/coming-soon?feature=Inspections" className="flex items-center w-full">
                        🔧 Inspections
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/coming-soon?feature=Shipping" className="flex items-center w-full">
                        🚚 Shipping
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </nav>

            {/* Desktop Action Buttons */}
            <div className="hidden md:flex items-center space-x-4">
              <Button variant="ghost" size="icon" className="text-gray-600 hover:text-red-600">
                <Heart className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-gray-600 hover:text-red-600">
                <Phone className="w-5 h-5" />
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white">
            <div className="px-4 pt-2 pb-3 space-y-1">
              <Link 
                to={createPageUrl("Home")}
                className={`flex items-center px-3 py-2 rounded-lg ${
                  isActive("Home") ? "bg-red-50 text-red-600" : "text-gray-700"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Home className="w-5 h-5 mr-3" />
                Home
              </Link>
              
              <Link 
                to={createPageUrl("Browse")}
                className={`flex items-center px-3 py-2 rounded-lg ${
                  isActive("Browse") ? "bg-red-50 text-red-600" : "text-gray-700"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Grid3X3 className="w-5 h-5 mr-3" />
                Buy Motorcycles
              </Link>
              
              <Link 
                to={createPageUrl("Sell")}
                className={`flex items-center px-3 py-2 rounded-lg ${
                  isActive("Sell") ? "bg-red-50 text-red-600" : "text-gray-700"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <PlusCircle className="w-5 h-5 mr-3" />
                Sell Your Motorcycle
              </Link>

              <Link
                to="/register"
                className={`flex items-center px-3 py-2 rounded-lg ${
                  isActive("register") ? "bg-red-50 text-red-600" : "text-gray-700"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <UserPlus className="w-5 h-5 mr-3" />
                Register
              </Link>

              {isSubscribed ? (
                <Link
                  to="/subscribe"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-50 text-green-700 font-medium text-sm hover:bg-green-100 transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  Subscribed — Manage
                </Link>
              ) : (
                <Link
                  to="/subscribe"
                  className={`flex items-center px-3 py-2 rounded-lg ${
                    isActive("subscribe") ? "bg-red-50 text-red-600" : "text-gray-700"
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Subscription
                </Link>
              )}

              <div className="border-t border-gray-200 my-2"></div>

              <div className="px-3 py-2 text-gray-600">
                <div className="text-sm font-medium mb-2">Resources</div>
                <div className="space-y-1 text-sm">
                  <Link to="/trade-in" className="block py-1" onClick={() => setMobileMenuOpen(false)}>📊 Get Trade-In Value</Link>
                  <Link to="/selling-tips" className="block py-1" onClick={() => setMobileMenuOpen(false)}>📋 Selling Tips</Link>
                </div>
              </div>

              {SHOW_SERVICES_MENU && (
                <div className="px-3 py-2 text-gray-600">
                  <div className="text-sm font-medium mb-2">Services</div>
                  <div className="space-y-1 text-sm">
                    <Link to="/coming-soon?feature=Financing" className="block py-1" onClick={() => setMobileMenuOpen(false)}>💰 Financing</Link>
                    <Link to="/coming-soon?feature=Insurance" className="block py-1" onClick={() => setMobileMenuOpen(false)}>🛡️ Insurance</Link>
                    <Link to="/coming-soon?feature=Inspections" className="block py-1" onClick={() => setMobileMenuOpen(false)}>🔧 Inspections</Link>
                    <Link to="/coming-soon?feature=Shipping" className="block py-1" onClick={() => setMobileMenuOpen(false)}>🚚 Shipping</Link>
                  </div>
                </div>
              )}

              <div className="border-t border-gray-200 my-2"></div>

              <Link
                to="/about-us"
                className="flex items-center px-3 py-2 rounded-lg text-gray-700"
                onClick={() => setMobileMenuOpen(false)}
              >
                ℹ️ About Us
              </Link>

              <Link
                to="/blog"
                className="flex items-center px-3 py-2 rounded-lg text-gray-700"
                onClick={() => setMobileMenuOpen(false)}
              >
                📚 Guides
              </Link>

              <Link
                to="/contact-us"
                className="flex items-center px-3 py-2 rounded-lg text-gray-700"
                onClick={() => setMobileMenuOpen(false)}
              >
                📞 Contact Us
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
           <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-500">
          <span>&copy; {new Date().getFullYear()} Motos Marketplace. All rights reserved.</span>
          <div className="flex items-center gap-5">
            <Link to="/about-us" className="hover:text-gray-700 transition-colors">About Us</Link>
            <Link to="/blog" className="hover:text-gray-700 transition-colors">Guides</Link>
            <Link to="/privacy-policy" className="hover:text-gray-700 transition-colors">Privacy Policy</Link>
            <Link to="/terms-of-service" className="hover:text-gray-700 transition-colors">Terms of Service</Link>
            <Link to="/contact-us" className="hover:text-gray-700 transition-colors">Contact Us</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
