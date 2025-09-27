import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import {
  Truck,
  Calendar,
  MapPin,
  TrendingUp,
  Plus,
  Search,
  BarChart3,
  Settings,
} from 'lucide-react';
import fleetHero from '@/assets/fleet-hero.jpg';
import axios from 'axios';
import { API_BASE_URL } from '@/utils/constant';
import { BookingListResponse } from '@/types/api';

const Dashboard = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [recentBookings, setRecentBookings] = useState<BookingListResponse[]>(
    []
  );
  const [loading, setLoading] = useState(true);

  const fetchRecentBookings = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/bookings/all?limit=3`);

      let bookings = [];
      if (Array.isArray(response.data.bookings)) {
        bookings = response.data.bookings;
      }

      setRecentBookings(bookings);
    } catch (error) {
      
      toast({
        title: 'Error',
        description: 'Failed to load recent bookings',
        variant: 'destructive',
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchRecentBookings();
  }, [fetchRecentBookings]);

  return (
    <div className='min-h-screen bg-background'>
      {/* Hero Section */}
      <section className='relative bg-gradient-to-r from-primary via-primary-glow to-logistics-green text-primary-foreground'>
        <div className='absolute inset-0 bg-black/20'></div>
        <div
          className='absolute inset-0 bg-cover bg-center opacity-20'
          style={{ backgroundImage: `url(${fleetHero})` }}
        ></div>
        <div className='relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24'>
          <div className='text-center space-y-6 animate-fade-in'>
            <h1 className='text-5xl md:text-6xl font-bold mb-6'>
              Professional Fleet
              <br />
              <span className='text-transparent bg-gradient-to-r from-white to-gray-200 bg-clip-text'>
                Management
              </span>
            </h1>
            <p className='text-xl md:text-2xl text-gray-200 max-w-3xl mx-auto'>
              Streamline your logistics operations with our comprehensive
              vehicle booking and fleet management platform
            </p>
            <div className='flex flex-col sm:flex-row gap-4 justify-center mt-8'>
              <Button
                size='lg'
                className='bg-white text-primary hover:bg-gray-100 font-semibold px-8 py-3'
                onClick={() => navigate('/search')}
              >
                <Search className='mr-2 h-5 w-5' />
                Search Vehicles
              </Button>
              <Button
                size='lg'
                variant='outline'
                className='bg-white text-primary hover:bg-gray-100 font-semibold px-8 py-3 hover:text-primary'
                onClick={() => navigate('/add-vehicle')}
              >
                <Plus className='mr-2 h-5 w-5' />
                Add Vehicle
              </Button>
              <Button
                size='lg'
                variant='outline'
                className='bg-white text-primary hover:bg-gray-100 font-semibold px-8 py-3 hover:text-primary'
                onClick={() => navigate('/admin-dashboard')}
              >
                <Settings className='mr-2 h-5 w-5' />
                Admin Dashboard
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Bookings */}
      <section className='py-16'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='flex justify-between items-center mb-8'>
            <h2 className='text-3xl font-bold text-foreground'>
              Recent Bookings
            </h2>
            <Button
              variant='outline'
              className='hover:bg-primary hover:text-primary-foreground'
              onClick={() => navigate('/admin-dashboard')}
            >
              <BarChart3 className='mr-2 h-4 w-4' />
              View All
            </Button>
          </div>

          {loading ? (
            <div className='flex justify-center py-8'>
              <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary'></div>
            </div>
          ) : recentBookings.length === 0 ? (
            <Card className='card-vehicle'>
              <CardContent className='p-8 text-center'>
                <Calendar className='h-12 w-12 text-muted-foreground mx-auto mb-4' />
                <h3 className='text-lg font-semibold text-foreground mb-2'>
                  No Recent Bookings
                </h3>
                <p className='text-muted-foreground'>
                  No bookings found. Start by creating a new booking.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className='grid gap-4'>
              {recentBookings.map((booking, index) => (
                <Card
                  key={booking._id}
                  className='card-vehicle animate-slide-up'
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <CardContent className='p-6'>
                    <div className='flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0'>
                      <div className='flex items-center space-x-4'>
                        <div className='bg-primary/10 p-3 rounded-lg'>
                          <Truck className='h-6 w-6 text-primary' />
                        </div>
                        <div>
                          <h3 className='font-semibold text-foreground'>
                            {booking?.vehicleId?.name || 'Unknown Vehicle'}
                          </h3>
                          <p className='text-sm text-muted-foreground'>
                            Booking ID: {booking._id}
                          </p>
                        </div>
                      </div>

                      <div className='flex flex-col md:flex-row md:items-center space-y-2 md:space-y-0 md:space-x-6'>
                        <div className='text-center md:text-left'>
                          <p className='text-sm font-medium text-foreground'>
                            {booking.fromPincode} → {booking.toPincode}
                          </p>
                          <p className='text-xs text-muted-foreground'>Route</p>
                        </div>
                        <div className='text-center md:text-left'>
                          <p className='text-sm font-medium text-foreground'>
                            {new Date(booking.startTime).toLocaleString(
                              'en-US',
                              {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              }
                            )}
                          </p>
                          <p className='text-xs text-muted-foreground'>
                            Start Time
                          </p>
                        </div>
                        <div className='text-center md:text-left'>
                          <p className='text-sm font-medium text-foreground'>
                            {new Date(booking.endTime).toLocaleString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                          <p className='text-xs text-muted-foreground'>
                            End Time
                          </p>
                        </div>
                        <div className='text-center md:text-left'>
                          <p className='text-sm font-medium text-foreground'>
                            {booking.customerId}
                          </p>
                          <p className='text-xs text-muted-foreground'>
                            Customer
                          </p>
                        </div>
                        <div className='text-center md:text-left'>
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                              booking.status === 'confirmed'
                                ? 'bg-primary/10 text-primary'
                                : booking.status === 'cancelled'
                                ? 'bg-destructive/10 text-destructive'
                                : booking.status === 'completed'
                                ? 'bg-success/10 text-success'
                                : 'bg-muted/10 text-muted-foreground'
                            }`}
                          >
                            {booking.status.charAt(0).toUpperCase() +
                              booking.status.slice(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
