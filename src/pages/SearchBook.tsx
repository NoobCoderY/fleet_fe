import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import {
  Search,
  ArrowLeft,
  MapPin,
  Clock,
  Truck,
  CalendarIcon,
  Package,
  Settings,
} from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '@/utils/constant';
import { VehicleWithDuration, CreateBookingRequest } from '@/types/api';

interface SearchForm {
  capacityRequired: string;
  fromPincode: string;
  toPincode: string;
  startDate: Date | undefined;
  startTime: string;
}

const SearchBook = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [searchResults, setSearchResults] = useState<VehicleWithDuration[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const [formData, setFormData] = useState<SearchForm>({
    capacityRequired: '',
    fromPincode: '',
    toPincode: '',
    startDate: undefined,
    startTime: '',
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof SearchForm, string>>
  >({});

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof SearchForm, string>> = {};

    if (
      !formData.capacityRequired ||
      isNaN(Number(formData.capacityRequired)) ||
      Number(formData.capacityRequired) <= 0
    ) {
      newErrors.capacityRequired = 'Please enter a valid capacity requirement';
    }

    if (!formData.fromPincode || !/^\d{6}$/.test(formData.fromPincode)) {
      newErrors.fromPincode = 'Please enter a valid 6-digit from pincode';
    }

    if (!formData.toPincode || !/^\d{6}$/.test(formData.toPincode)) {
      newErrors.toPincode = 'Please enter a valid 6-digit to pincode';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Please select a start date';
    }

    if (!formData.startTime) {
      newErrors.startTime = 'Please enter a start time';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setHasSearched(false);

    try {
      const startDateTime =
        formData.startDate && formData.startTime
          ? new Date(
              `${format(formData.startDate, 'yyyy-MM-dd')}T${
                formData.startTime
              }:00`
            )
          : null;

      if (!startDateTime) {
        throw new Error('Invalid date/time combination');
      }

      const queryParams = new URLSearchParams({
        capacityRequired: formData.capacityRequired,
        fromPincode: formData.fromPincode,
        toPincode: formData.toPincode,
        startTime: startDateTime.toISOString(),
      });

      const response = await axios.get(
        `${API_BASE_URL}/vehicles/available?${queryParams.toString()}`
      );

      let vehicles = [];
      if (Array.isArray(response.data)) {
        vehicles = response.data;
      }

      setSearchResults(vehicles);
      toast({
        title: 'Search Complete',
        description: `Found ${vehicles.length} available vehicles.`,
        duration: 3000,
      });

      setHasSearched(true);
    } catch (error) {
      
      let errorMessage = 'Unable to search for vehicles. Please try again.';

      if (axios.isAxiosError(error)) {
        console.log('Axios Error Response:', error.response?.data);
        console.log('Axios Error Status:', error.response?.status);

        if (error.response?.status === 400) {
          errorMessage =
            error.response.data?.message || 'Invalid search parameters.';
        } else if (error.response?.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        } else if (!error.response) {
          errorMessage =
            'Network error. Please check your connection and ensure the server is running.';
        } else {
          errorMessage =
            error.response.data?.message ||
            `Server returned ${error.response.status} error.`;
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      toast({
        title: 'Search Failed',
        description: errorMessage,
        variant: 'destructive',
        duration: 5000,
      });

      setSearchResults([]);
      setHasSearched(true);
    } finally {
      setLoading(false);
    }
  };

  const handleBookVehicle = async (vehicle: VehicleWithDuration) => {
    setBooking(true);

    try {
      const startDateTime =
        formData.startDate && formData.startTime
          ? new Date(
              `${format(formData.startDate, 'yyyy-MM-dd')}T${
                formData.startTime
              }:00`
            )
          : null;

      if (!startDateTime) {
        throw new Error('Invalid date/time combination');
      }

      const bookingData = {
        vehicleId: vehicle._id,
        customerId: 'CUST001',
        fromPincode: formData.fromPincode,
        toPincode: formData.toPincode,
        startTime: startDateTime.toISOString(),
      };

      const response = await axios.post(
        `${API_BASE_URL}/bookings`,
        bookingData
      );

    
      if (response.status === 200 || response.status === 201) {
     
        toast({
          title: 'Booking Confirmed!',
          description: `Successfully booked ${vehicle.name} for your route.`,
          duration: 5000,
        });
      } else {
        throw new Error('Unexpected response status');
      }
    } catch (error) {
  

      let errorMessage =
        'Vehicle became unavailable or booking failed. Please try again.';

      if (axios.isAxiosError(error)) {
        console.log('Booking Axios Error Response:', error.response?.data);
        console.log('Booking Axios Error Status:', error.response?.status);

        if (error.response?.status === 400) {
          errorMessage =
            error.response.data?.message || 'Invalid booking parameters.';
        } else if (error.response?.status === 409) {
          errorMessage =
            'Vehicle is no longer available for the selected time.';
        } else if (error.response?.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        } else if (!error.response) {
          errorMessage =
            'Network error. Please check your connection and ensure the server is running.';
        } else {
          errorMessage =
            error.response.data?.message ||
            `Server returned ${error.response.status} error.`;
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      toast({
        title: 'Booking Failed',
        description: errorMessage,
        variant: 'destructive',
        duration: 5000,
      });
    } finally {
      setBooking(false);
    }
  };

  const handleInputChange = (
    field: keyof SearchForm,
    value: string | Date | undefined
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className='min-h-screen bg-background py-8'>
      <div className='max-w-6xl mx-auto px-4 sm:px-6 lg:px-8'>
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
              <Search className='h-8 w-8 text-white' />
            </div>
            <h1 className='text-4xl font-bold text-foreground'>
              Search & Book Vehicles
            </h1>
            <p className='text-lg text-muted-foreground'>
              Find available vehicles for your logistics needs
            </p>
          </div>
        </div>

        {/* Search Form */}
        <Card className='card-elegant animate-slide-up mb-8'>
          <CardHeader>
            <CardTitle className='text-2xl text-center text-foreground'>
              Search Available Vehicles
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSearch}
              className='space-y-6'
            >
              <div className='grid md:grid-cols-2 gap-6'>
                {/* Capacity Required */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='capacity'
                    className='text-sm font-medium text-foreground'
                  >
                    Capacity Required (KG) *
                  </Label>
                  <Input
                    id='capacity'
                    type='number'
                    placeholder='e.g., 1000'
                    value={formData.capacityRequired}
                    onChange={(e) =>
                      handleInputChange('capacityRequired', e.target.value)
                    }
                    className={`input-professional ${
                      errors.capacityRequired ? 'border-destructive' : ''
                    }`}
                  />
                  {errors.capacityRequired && (
                    <p className='text-sm text-destructive'>
                      {errors.capacityRequired}
                    </p>
                  )}
                </div>

                {/* From Pincode */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='fromPincode'
                    className='text-sm font-medium text-foreground'
                  >
                    From Pincode *
                  </Label>
                  <Input
                    id='fromPincode'
                    type='text'
                    placeholder='e.g., 400001'
                    maxLength={6}
                    value={formData.fromPincode}
                    onChange={(e) =>
                      handleInputChange(
                        'fromPincode',
                        e.target.value.replace(/\D/g, '')
                      )
                    }
                    className={`input-professional ${
                      errors.fromPincode ? 'border-destructive' : ''
                    }`}
                  />
                  {errors.fromPincode && (
                    <p className='text-sm text-destructive'>
                      {errors.fromPincode}
                    </p>
                  )}
                </div>

                {/* To Pincode */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='toPincode'
                    className='text-sm font-medium text-foreground'
                  >
                    To Pincode *
                  </Label>
                  <Input
                    id='toPincode'
                    type='text'
                    placeholder='e.g., 400002'
                    maxLength={6}
                    value={formData.toPincode}
                    onChange={(e) =>
                      handleInputChange(
                        'toPincode',
                        e.target.value.replace(/\D/g, '')
                      )
                    }
                    className={`input-professional ${
                      errors.toPincode ? 'border-destructive' : ''
                    }`}
                  />
                  {errors.toPincode && (
                    <p className='text-sm text-destructive'>
                      {errors.toPincode}
                    </p>
                  )}
                </div>

                {/* Start Time */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='startTime'
                    className='text-sm font-medium text-foreground'
                  >
                    Start Time *
                  </Label>
                  <Input
                    id='startTime'
                    type='time'
                    value={formData.startTime}
                    onChange={(e) =>
                      handleInputChange('startTime', e.target.value)
                    }
                    className={`input-professional ${
                      errors.startTime ? 'border-destructive' : ''
                    }`}
                  />
                  {errors.startTime && (
                    <p className='text-sm text-destructive'>
                      {errors.startTime}
                    </p>
                  )}
                </div>
              </div>

              {/* Start Date */}
              <div className='space-y-2'>
                <Label className='text-sm font-medium text-foreground'>
                  Start Date *
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant='outline'
                      className={cn(
                        'w-full justify-start text-left font-normal input-professional',
                        !formData.startDate && 'text-muted-foreground',
                        errors.startDate && 'border-destructive'
                      )}
                    >
                      <CalendarIcon className='mr-2 h-4 w-4' />
                      {formData.startDate
                        ? format(formData.startDate, 'PPP')
                        : 'Select start date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className='w-auto p-0'
                    align='start'
                  >
                    <Calendar
                      mode='single'
                      selected={formData.startDate}
                      onSelect={(date) => handleInputChange('startDate', date)}
                      disabled={(date) => date < new Date()}
                      initialFocus
                      className='pointer-events-auto'
                    />
                  </PopoverContent>
                </Popover>
                {errors.startDate && (
                  <p className='text-sm text-destructive'>{errors.startDate}</p>
                )}
              </div>

              {/* Search Button */}
              <Button
                type='submit'
                disabled={loading}
                className='w-full btn-hero font-semibold py-3 text-lg'
              >
                {loading ? (
                  <div className='flex items-center space-x-2'>
                    <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white'></div>
                    <span>Searching Vehicles...</span>
                  </div>
                ) : (
                  <div className='flex items-center space-x-2'>
                    <Search className='h-5 w-5' />
                    <span>Search Available Vehicles</span>
                  </div>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Search Results */}
        {hasSearched && (
          <div className='animate-slide-up'>
            <h2 className='text-2xl font-bold text-foreground mb-6'>
              Available Vehicles ({searchResults.length} found)
            </h2>

            {searchResults.length === 0 ? (
              <Card className='card-vehicle'>
                <CardContent className='p-8 text-center'>
                  <Truck className='h-12 w-12 text-muted-foreground mx-auto mb-4' />
                  <h3 className='text-lg font-semibold text-foreground mb-2'>
                    No Vehicles Available
                  </h3>
                  <p className='text-muted-foreground'>
                    No vehicles match your search criteria. Try adjusting your
                    requirements.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className='grid gap-6'>
                {searchResults.map((vehicle, index) => (
                  <Card
                    key={vehicle._id}
                    className='card-vehicle animate-bounce-in'
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <CardContent className='p-6'>
                      <div className='flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0'>
                        <div className='flex items-center space-x-4'>
                          <div className='bg-primary/10 p-4 rounded-lg'>
                            <Truck className='h-8 w-8 text-primary' />
                          </div>
                          <div>
                            <h3 className='text-xl font-semibold text-foreground'>
                              {vehicle.name}
                            </h3>
                            <p className='text-sm text-muted-foreground'>
                              Vehicle ID: {vehicle._id}
                            </p>
                          </div>
                        </div>

                        <div className='grid grid-cols-2 lg:flex lg:items-center lg:space-x-8 gap-4 lg:gap-0'>
                          <div className='text-center lg:text-left'>
                            <div className='flex items-center space-x-2'>
                              <Package className='h-4 w-4 text-logistics-green' />
                              <span className='text-sm font-medium text-foreground'>
                                {vehicle.capacityKg.toLocaleString()} KG
                              </span>
                            </div>
                            <p className='text-xs text-muted-foreground'>
                              Capacity
                            </p>
                          </div>

                          <div className='text-center lg:text-left'>
                            <div className='flex items-center space-x-2'>
                              <Settings className='h-4 w-4 text-accent' />
                              <span className='text-sm font-medium text-foreground'>
                                {vehicle.tyres} Tyres
                              </span>
                            </div>
                            <p className='text-xs text-muted-foreground'>
                              Configuration
                            </p>
                          </div>

                          <div className='text-center lg:text-left'>
                            <div className='flex items-center space-x-2'>
                              <Clock className='h-4 w-4 text-warning' />
                              <span className='text-sm font-medium text-foreground'>
                                {vehicle.estimatedRideDurationHours}h
                              </span>
                            </div>
                            <p className='text-xs text-muted-foreground'>
                              Est. Duration
                            </p>
                          </div>

                          <div className='col-span-2 lg:col-span-1'>
                            <Button
                              onClick={() => handleBookVehicle(vehicle)}
                              disabled={booking}
                              className='w-full btn-logistics font-semibold'
                            >
                              {booking ? (
                                <div className='flex items-center space-x-2'>
                                  <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white'></div>
                                  <span>Booking...</span>
                                </div>
                              ) : (
                                <div className='flex items-center space-x-2'>
                                  <MapPin className='h-4 w-4' />
                                  <span>Book Now</span>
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
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchBook;
