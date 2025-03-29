
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { 
  Menu, 
  X, 
  LogOut, 
  User, 
  Home, 
  Layers, 
  DollarSign, 
  LineChart, 
  Database, 
  Users,
  BarChart2,
  FileOutput
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";

const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const location = useLocation();
  const { user, signOut } = useAuth();

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  // Primary navigation items
  const mainNavItems = [
    { name: "Home", path: "/", icon: <Home className="mr-2 h-4 w-4" /> },
    { name: "Features", path: "/features", icon: <Layers className="mr-2 h-4 w-4" /> },
    { name: "Pricing", path: "/pricing", icon: <DollarSign className="mr-2 h-4 w-4" /> },
  ];

  // Tool-related navigation items
  const toolNavItems = [
    { name: "Analyze", path: "/analyze", icon: <LineChart className="mr-2 h-4 w-4" /> },
    { name: "Batch Analyze", path: "/batch", icon: <Database className="mr-2 h-4 w-4" /> },
    { name: "Competitors", path: "/competitors", icon: <BarChart2 className="mr-2 h-4 w-4" /> },
  ];

  // Account-related navigation items shown when logged in
  const accountNavItems = [
    { name: "Teams", path: "/teams", icon: <Users className="mr-2 h-4 w-4" /> },
    { name: "Exports", path: "/exports", icon: <FileOutput className="mr-2 h-4 w-4" /> },
  ];

  const handleSignOut = async () => {
    await signOut();
    setMobileMenuOpen(false);
  };

  const ListItem = React.forwardRef<
    React.ElementRef<"a">,
    React.ComponentPropsWithoutRef<"a">
  >(({ className, title, children, ...props }, ref) => {
    return (
      <li>
        <NavigationMenuLink asChild>
          <a
            ref={ref}
            className={cn(
              "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
              className
            )}
            {...props}
          >
            <div className="text-sm font-medium leading-none">{title}</div>
            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
              {children}
            </p>
          </a>
        </NavigationMenuLink>
      </li>
    );
  });
  ListItem.displayName = "ListItem";

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 backdrop-blur-sm bg-webanalyzer-blue-dark/90 shadow-md">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl">
            <span className="text-webanalyzer-purple-light">WebAnalyzer</span>
            <span className="text-white">Pro</span>
          </Link>
        </div>

        <div className="hidden md:flex items-center justify-center flex-1 px-4">
          <NavigationMenu>
            <NavigationMenuList>
              {/* Main navigation */}
              {mainNavItems.map((item) => (
                <NavigationMenuItem key={item.path}>
                  <Link 
                    to={item.path} 
                    className={cn(
                      navigationMenuTriggerStyle(),
                      "bg-transparent hover:bg-white/10 transition-colors",
                      isActive(item.path) ? "text-white font-medium" : "text-gray-400"
                    )}
                  >
                    {item.name}
                  </Link>
                </NavigationMenuItem>
              ))}

              {/* Tools dropdown */}
              <NavigationMenuItem>
                <NavigationMenuTrigger 
                  className={cn(
                    "bg-transparent hover:bg-white/10 transition-colors",
                    isActive("/analyze") || isActive("/batch") || isActive("/competitors")
                      ? "text-white font-medium"
                      : "text-gray-400"
                  )}
                >
                  Tools
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
                    {toolNavItems.map((item) => (
                      <ListItem
                        key={item.path}
                        title={item.name}
                        href={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <div className="flex items-center">
                          {item.icon}
                          <span>Analyze your content with {item.name.toLowerCase()}</span>
                        </div>
                      </ListItem>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              {/* Account navigation for logged in users */}
              {user && (
                <NavigationMenuItem>
                  <NavigationMenuTrigger 
                    className={cn(
                      "bg-transparent hover:bg-white/10 transition-colors",
                      isActive("/teams") || isActive("/exports")
                        ? "text-white font-medium"
                        : "text-gray-400"
                    )}
                  >
                    Account
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="grid w-[400px] gap-3 p-4">
                      {accountNavItems.map((item) => (
                        <ListItem
                          key={item.path}
                          title={item.name}
                          href={item.path}
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <div className="flex items-center">
                            {item.icon}
                            <span>Manage your {item.name.toLowerCase()}</span>
                          </div>
                        </ListItem>
                      ))}
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              )}
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-400">
                {user.email}
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleSignOut}
                className="hover:bg-white/10 text-gray-300 hover:text-white"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            </div>
          ) : (
            <Link to="/auth">
              <Button 
                variant="outline" 
                size="sm"
                className="border-webanalyzer-purple-dark hover:bg-webanalyzer-purple-dark/50 text-white"
              >
                <User className="mr-2 h-4 w-4" />
                Sign In
              </Button>
            </Link>
          )}
        </div>

        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon" className="text-white">
              <Menu className="h-6 w-6" />
              <span className="sr-only">Toggle menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="bg-webanalyzer-blue-dark border-r border-white/10">
            <div className="flex items-center justify-between mb-8">
              <Link
                to="/"
                className="flex items-center gap-2 font-bold text-xl"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="text-webanalyzer-purple-light">WebAnalyzer</span>
                <span className="text-white">Pro</span>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(false)}
                className="text-white"
              >
                <X className="h-6 w-6" />
                <span className="sr-only">Close menu</span>
              </Button>
            </div>
            <nav className="flex flex-col gap-1">
              <div className="py-2">
                <div className="text-xs uppercase text-gray-500 font-semibold mb-2 px-2">Main</div>
                {mainNavItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center text-base py-2 px-2 rounded-md ${
                      isActive(item.path)
                        ? "text-white font-medium bg-white/10"
                        : "text-gray-400 hover:text-white hover:bg-white/5"
                    } transition-colors`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.icon}
                    {item.name}
                  </Link>
                ))}
              </div>
              
              <div className="py-2">
                <div className="text-xs uppercase text-gray-500 font-semibold mb-2 px-2">Tools</div>
                {toolNavItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center text-base py-2 px-2 rounded-md ${
                      isActive(item.path)
                        ? "text-white font-medium bg-white/10"
                        : "text-gray-400 hover:text-white hover:bg-white/5"
                    } transition-colors`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.icon}
                    {item.name}
                  </Link>
                ))}
              </div>

              {user && (
                <div className="py-2">
                  <div className="text-xs uppercase text-gray-500 font-semibold mb-2 px-2">Account</div>
                  {accountNavItems.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center text-base py-2 px-2 rounded-md ${
                        isActive(item.path)
                          ? "text-white font-medium bg-white/10"
                          : "text-gray-400 hover:text-white hover:bg-white/5"
                      } transition-colors`}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.icon}
                      {item.name}
                    </Link>
                  ))}
                </div>
              )}
            </nav>
            <div className="mt-6 pt-6 border-t border-white/10">
              {user ? (
                <>
                  <div className="text-sm text-gray-400 py-2">
                    {user.email}
                  </div>
                  <Button 
                    variant="outline" 
                    onClick={handleSignOut}
                    className="w-full mt-2 border-webanalyzer-purple-dark hover:bg-webanalyzer-purple-dark/50 text-white"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                  </Button>
                </>
              ) : (
                <Link to="/auth" onClick={() => setMobileMenuOpen(false)}>
                  <Button 
                    variant="outline" 
                    className="w-full border-webanalyzer-purple-dark hover:bg-webanalyzer-purple-dark/50 text-white"
                  >
                    <User className="mr-2 h-4 w-4" />
                    Sign In
                  </Button>
                </Link>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
};

export default Navbar;
