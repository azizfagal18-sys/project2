import { Home, Search, Plus, Heart, User } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth-store';
import { useState } from 'react';
import { AuthModal } from '@/components/auth/auth-modal';

export function MobileNav() {
  const [location, setLocation] = useLocation();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { user } = useAuthStore();

  const isActive = (path: string) => {
    if (path === '/' && location === '/') return true;
    if (path !== '/' && location.startsWith(path)) return true;
    return false;
  };

  const handleProfileClick = () => {
    if (user) {
      setLocation('/profile');
    } else {
      setShowAuthModal(true);
    }
  };

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-gray-700 z-40 md:hidden">
        <div className="grid grid-cols-5 h-16">
          <Button
            variant="ghost"
            className={`flex flex-col items-center justify-center h-full ${
              isActive('/') ? 'text-blue-500' : 'text-gray-500'
            }`}
            asChild
          >
            <Link href="/">
              <Home className="w-5 h-5" />
              <span className="text-xs mt-1">Home</span>
            </Link>
          </Button>

          <Button
            variant="ghost"
            className="flex flex-col items-center justify-center h-full text-gray-500"
            onClick={() => {
              const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement;
              searchInput?.focus();
            }}
          >
            <Search className="w-5 h-5" />
            <span className="text-xs mt-1">Search</span>
          </Button>

          <Button
            variant="ghost"
            className={`flex flex-col items-center justify-center h-full ${
              isActive('/upload') ? 'text-blue-500' : 'text-gray-500'
            }`}
            asChild
          >
            <Link href="/upload">
              <Plus className="w-5 h-5" />
              <span className="text-xs mt-1">Upload</span>
            </Link>
          </Button>

          <Button
            variant="ghost"
            className="flex flex-col items-center justify-center h-full text-gray-500"
          >
            <Heart className="w-5 h-5" />
            <span className="text-xs mt-1">Favorites</span>
          </Button>

          <Button
            variant="ghost"
            className={`flex flex-col items-center justify-center h-full ${
              isActive('/profile') ? 'text-blue-500' : 'text-gray-500'
            }`}
            onClick={handleProfileClick}
          >
            <User className="w-5 h-5" />
            <span className="text-xs mt-1">Profile</span>
          </Button>
        </div>
      </div>

      <AuthModal open={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </>
  );
}
