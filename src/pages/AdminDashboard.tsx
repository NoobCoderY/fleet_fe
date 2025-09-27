import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Truck,
  Calendar,
  Search,
  Filter,
  Trash2,
  Settings,
} from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '@/utils/constant';
import {
  BookingListResponse,
  VehicleResponse,
  BookingFilters,
} from '@/types/api';

const AdminDashboard = () => {
  const { toast } = useToast();
  const navigate = useNavigate();

  // Booking state
  const [bookings, setBookings] = useState<BookingListResponse[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [cancellingBooking, setCancellingBooking] = useState<string | null>(
    null
  );

  // Vehicle state
  const [vehicles, setVehicles] = useState<VehicleResponse[]>([]);
  const [loadingVehicles, setLoadingVehicles] = useState(true);

  // Filter state
  const [filters, setFilters] = useState<BookingFilters>({
    page: 1,
    limit: 10,
    fromPincode: '',
    toPincode: '',
    status: '',
  });

  const fetchBookings = useCallback(async () => {
    setLoadingBookings(true);
    try {
      const params = new URLSearchParams();
      params.append('page', filters.page.toString());
      params.append('limit', filters.limit.toString());

      if (filters.fromPincode)
        params.append('fromPincode', filters.fromPincode);
      if (filters.toPincode) params.append('toPincode', filters.toPincode);
      if (filters.status) params.append('status', filters.status);

      const response = await axios.get(
        `${API_BASE_URL}/bookings/all?${params.toString()}`
      );

      let bookingData = [];
      if (Array.isArray(response.data.bookings)) {
        bookingData = response.data.bookings;
      }

      setBookings(bookingData);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load bookings',
        variant: 'destructive',
        duration: 3000,
      });
    } finally {
      setLoadingBookings(false);
    }
  }, [filters, toast]);

  const fetchVehicles = useCallback(async () => {
    setLoadingVehicles(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/vehicles`);

      let vehicleData = [];
      if (Array.isArray(response.data)) {
        vehicleData = response.data;
      }

      setVehicles(vehicleData);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load vehicles',
        variant: 'destructive',
        duration: 3000,
      });
    } finally {
      setLoadingVehicles(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  const handleCancelBooking = async (bookingId: string) => {
    setCancellingBooking(bookingId);
    try {
      const response = await axios.delete(
        `${API_BASE_URL}/bookings/${bookingId}`
      );

      if (response.status === 200 || response.status === 204) {
        toast({
          title: 'Booking Cancelled',
          description: 'Booking has been successfully cancelled.',
          duration: 3000,
        });
        fetchBookings();
      } else {
        throw new Error('Failed to cancel booking');
      }
    } catch (error) {
      let errorMessage = 'Failed to cancel booking. Please try again.';
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          errorMessage = 'Booking not found.';
        } else if (error.response?.status === 400) {
          errorMessage =
            error.response.data?.message || 'Cannot cancel this booking.';
        }
      }

      toast({
        title: 'Cancellation Failed',
        description: errorMessage,
        variant: 'destructive',
        duration: 3000,
      });
    } finally {
      setCancellingBooking(null);
    }
  };

  const handleFilterChange = (
    key: keyof BookingFilters,
    value: string | number
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      page: 1,
      limit: 10,
      fromPincode: '',
      toPincode: '',
      status: '',
    });
  };

  return (
    <div className='min-h-screen bg-background py-8'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        {/* Header */}
        <div className='mb-8 animate-fade-in'>
          <Button
            variant='ghost'
            onClick={() => navigate('/')}
            className='mb-4 hover:bg-accent/50'
          >
            <ArrowLeft className='mr-2 h-4 w-4' />
            Back to Dashboard
          </Button>
          <div className='text-center space-y-2'>
            <div className='bg-gradient-to-r from-primary to-logistics-green p-4 rounded-full w-16 h-16 mx-auto flex items-center justify-center mb-4'>
              <Settings className='h-8 w-8 text-white' />
            </div>
            <h1 className='text-4xl font-bold text-foreground'>
              Admin Dashboard
            </h1>
            <p className='text-lg text-muted-foreground'>
              Manage bookings and vehicles
            </p>
          </div>
        </div>

        {/* Tabs */}
        <Tabs
          defaultValue='bookings'
          className='space-y-6'
        >
          <TabsList className='grid w-full grid-cols-2 lg:w-96 mx-auto'>
            <TabsTrigger
              value='bookings'
              className='flex items-center space-x-2'
            >
              <Calendar className='h-4 w-4' />
              <span>Bookings</span>
            </TabsTrigger>
            <TabsTrigger
              value='vehicles'
              className='flex items-center space-x-2'
            >
              <Truck className='h-4 w-4' />
              <span>Vehicles</span>
            </TabsTrigger>
          </TabsList>

          {/* Bookings Tab */}
          <TabsContent
            value='bookings'
            className='space-y-6'
          >
            <Card className='card-elegant'>
              <CardHeader>
                <CardTitle className='flex items-center space-x-2'>
                  <Filter className='h-5 w-5' />
                  <span>Filter Bookings</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='fromPincode'>From Pincode</Label>
                    <Input
                      id='fromPincode'
                      placeholder='e.g., 400001'
                      value={filters.fromPincode}
                      onChange={(e) =>
                        handleFilterChange('fromPincode', e.target.value)
                      }
                      maxLength={6}
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='toPincode'>To Pincode</Label>
                    <Input
                      id='toPincode'
                      placeholder='e.g., 400002'
                      value={filters.toPincode}
                      onChange={(e) =>
                        handleFilterChange('toPincode', e.target.value)
                      }
                      maxLength={6}
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='status'>Status</Label>
                    <Select
                      value={filters.status}
                      onValueChange={(value) =>
                        handleFilterChange('status', value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder='Select status' />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='confirmed'>Confirmed</SelectItem>
                        <SelectItem value='cancelled'>Cancelled</SelectItem>
                        <SelectItem value='completed'>Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className='flex space-x-2'>
                  <Button
                    onClick={() => fetchBookings()}
                    className='flex items-center space-x-2'
                  >
                    <Search className='h-4 w-4' />
                    <span>Apply Filters</span>
                  </Button>
                  <Button
                    variant='outline'
                    onClick={clearFilters}
                  >
                    Clear Filters
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Bookings List */}
            <Card className='card-elegant'>
              <CardHeader>
                <CardTitle>All Bookings ({bookings.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingBookings ? (
                  <div className='flex justify-center py-8'>
                    <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary'></div>
                  </div>
                ) : bookings.length === 0 ? (
                  <div className='text-center py-8'>
                    <Calendar className='h-12 w-12 text-muted-foreground mx-auto mb-4' />
                    <h3 className='text-lg font-semibold text-foreground mb-2'>
                      No Bookings Found
                    </h3>
                    <p className='text-muted-foreground'>
                      No bookings match your filter criteria.
                    </p>
                  </div>
                ) : (
                  <div className='space-y-4'>
                    {bookings.map((booking) => (
                      <Card
                        key={booking._id}
                        className='card-vehicle'
                      >
                        <CardContent className='p-4'>
                          <div className='flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0'>
                            <div className='flex items-center space-x-4'>
                              <div className='bg-primary/10 p-3 rounded-lg'>
                                <Calendar className='h-6 w-6 text-primary' />
                              </div>
                              <div>
                                <h3 className='font-semibold text-foreground'>
                                  {booking?.vehicleId?.name ||
                                    'Unknown Vehicle'}
                                </h3>
                                <p className='text-sm text-muted-foreground'>
                                  ID: {booking._id}
                                </p>
                              </div>
                            </div>

                            <div className='grid grid-cols-2 lg:flex lg:items-center lg:space-x-4 gap-4 lg:gap-0'>
                              <div className='text-center lg:text-left'>
                                <p className='text-sm font-medium text-foreground'>
                                  {booking.fromPincode} → {booking.toPincode}
                                </p>
                                <p className='text-xs text-muted-foreground'>
                                  Route
                                </p>
                              </div>

                              <div className='text-center lg:text-left'>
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

                              <div className='text-center lg:text-left'>
                                <p className='text-sm font-medium text-foreground'>
                                  {new Date(booking.endTime).toLocaleString(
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
                                  End Time
                                </p>
                              </div>

                              <div className='text-center lg:text-left'>
                                <p className='text-sm font-medium text-foreground'>
                                  {booking.customerId}
                                </p>
                                <p className='text-xs text-muted-foreground'>
                                  Customer
                                </p>
                              </div>

                              <div className='text-center lg:text-left'>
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

                              <div className='col-span-2 lg:col-span-1'>
                                <Button
                                  variant='destructive'
                                  size='sm'
                                  onClick={() =>
                                    handleCancelBooking(booking._id)
                                  }
                                  disabled={
                                    cancellingBooking === booking._id ||
                                    booking.status === 'cancelled'
                                  }
                                  className='w-full lg:w-auto'
                                >
                                  {cancellingBooking === booking._id ? (
                                    <div className='flex items-center space-x-2'>
                                      <div className='animate-spin rounded-full h-3 w-3 border-b-2 border-white'></div>
                                      <span>Cancelling...</span>
                                    </div>
                                  ) : (
                                    <div className='flex items-center space-x-2'>
                                      <Trash2 className='h-3 w-3' />
                                      <span>Cancel</span>
                                    </div>
                                  )}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Vehicles Tab */}
          <TabsContent
            value='vehicles'
            className='space-y-6'
          >
            <Card className='card-elegant'>
              <CardHeader>
                <CardTitle>All Vehicles ({vehicles.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingVehicles ? (
                  <div className='flex justify-center py-8'>
                    <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary'></div>
                  </div>
                ) : vehicles.length === 0 ? (
                  <div className='text-center py-8'>
                    <Truck className='h-12 w-12 text-muted-foreground mx-auto mb-4' />
                    <h3 className='text-lg font-semibold text-foreground mb-2'>
                      No Vehicles Found
                    </h3>
                    <p className='text-muted-foreground'>
                      No vehicles are registered in the system.
                    </p>
                  </div>
                ) : (
                  <div className='grid gap-4'>
                    {vehicles.map((vehicle) => (
                      <Card
                        key={vehicle._id}
                        className='card-vehicle'
                      >
                        <CardContent className='p-4'>
                          <div className='flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0'>
                            <div className='flex items-center space-x-4'>
                              <div className='bg-primary/10 p-3 rounded-lg'>
                                <Truck className='h-6 w-6 text-primary' />
                              </div>
                              <div>
                                <h3 className='font-semibold text-foreground'>
                                  {vehicle.name}
                                </h3>
                                <p className='text-sm text-muted-foreground'>
                                  ID: {vehicle._id}
                                </p>
                              </div>
                            </div>

                            <div className='grid grid-cols-2 lg:flex lg:items-center lg:space-x-8 gap-4 lg:gap-0'>
                              <div className='text-center lg:text-left'>
                                <p className='text-sm font-medium text-foreground'>
                                  {vehicle.capacityKg.toLocaleString()} KG
                                </p>
                                <p className='text-xs text-muted-foreground'>
                                  Capacity
                                </p>
                              </div>

                              <div className='text-center lg:text-left'>
                                <p className='text-sm font-medium text-foreground'>
                                  {vehicle.tyres}
                                </p>
                                <p className='text-xs text-muted-foreground'>
                                  Tyres
                                </p>
                              </div>

                              <div className='text-center lg:text-left'>
                                <p className='text-sm font-medium text-foreground'>
                                  {new Date(
                                    vehicle.createdAt
                                  ).toLocaleDateString()}
                                </p>
                                <p className='text-xs text-muted-foreground'>
                                  Added
                                </p>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
