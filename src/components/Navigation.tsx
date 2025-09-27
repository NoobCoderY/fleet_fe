import { Button } from '@/components/ui/button';
import { Truck, Plus, Search, BarChart3, Menu, Settings } from 'lucide-react';
import { useState } from 'react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useNavigate, useLocation } from 'react-router-dom';

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const navigationItems = [
    { id: 'dashboard', path: '/', label: 'Dashboard', icon: BarChart3 },
    { id: 'search', path: '/search', label: 'Search & Book', icon: Search },
    {
      id: 'add-vehicle',
      path: '/add-vehicle',
      label: 'Add Vehicle',
      icon: Plus,
    },
    {
      id: 'admin-dashboard',
      path: '/admin-dashboard',
      label: 'Admin Dashboard',
      icon: Settings,
    },
  ];

  const getCurrentPage = () => {
    const currentPath = location.pathname;
    const currentItem = navigationItems.find(
      (item) => item.path === currentPath
    );
    return currentItem?.id || 'dashboard';
  };

  const currentPage = getCurrentPage();

  const NavItems = ({ mobile = false }) => (
    <div
      className={`${
        mobile ? 'flex flex-col space-y-4' : 'flex items-center space-x-1'
      }`}
    >
      {navigationItems.map(({ id, path, label, icon: Icon }) => (
        <Button
          key={id}
          variant={currentPage === id ? 'default' : 'ghost'}
          onClick={() => {
            navigate(path);
            if (mobile) setIsOpen(false);
          }}
          className={`${mobile ? 'w-full justify-start' : ''} ${
            currentPage === id ? 'btn-hero' : 'hover:bg-accent/50'
          }`}
        >
          <Icon className='h-4 w-4 mr-2' />
          {label}
        </Button>
      ))}
    </div>
  );

  return (
    <nav className='bg-card border-b border-border shadow-sm'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex justify-between items-center h-16'>
          {/* Logo */}
          <div className='flex items-center space-x-2'>
            <div className='bg-gradient-to-r from-primary to-primary-glow p-2 rounded-lg'>
              <Truck className='h-6 w-6 text-primary-foreground' />
            </div>
            <div>
              <h1 className='text-xl font-bold text-foreground'>FleetLink</h1>
              <p className='text-xs text-muted-foreground'>
                Logistics Management
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className='hidden md:block'>
            <NavItems />
          </div>

          {/* Mobile Navigation */}
          <div className='md:hidden'>
            <Sheet
              open={isOpen}
              onOpenChange={setIsOpen}
            >
              <SheetTrigger asChild>
                <Button
                  variant='ghost'
                  size='icon'
                >
                  <Menu className='h-5 w-5' />
                </Button>
              </SheetTrigger>
              <SheetContent
                side='right'
                className='w-80'
              >
                <div className='flex items-center space-x-2 mb-8'>
                  <div className='bg-gradient-to-r from-primary to-primary-glow p-2 rounded-lg'>
                    <Truck className='h-6 w-6 text-primary-foreground' />
                  </div>
                  <div>
                    <h1 className='text-xl font-bold'>FleetLink</h1>
                    <p className='text-sm text-muted-foreground'>
                      Logistics Management
                    </p>
                  </div>
                </div>
                <NavItems mobile />
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
