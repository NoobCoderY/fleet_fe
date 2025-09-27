import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { Truck, Save, ArrowLeft } from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '@/utils/constant';

interface VehicleForm {
  name: string;
  capacityKg: string;
  tyres: string;
}

const AddVehicle = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<VehicleForm>({
    name: '',
    capacityKg: '',
    tyres: '',
  });

  const [errors, setErrors] = useState<Partial<VehicleForm>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<VehicleForm> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Vehicle name is required';
    }

    if (
      !formData.capacityKg ||
      isNaN(Number(formData.capacityKg)) ||
      Number(formData.capacityKg) <= 0
    ) {
      newErrors.capacityKg = 'Please enter a valid capacity in KG';
    }

    if (
      !formData.tyres ||
      isNaN(Number(formData.tyres)) ||
      Number(formData.tyres) <= 0
    ) {
      newErrors.tyres = 'Please enter a valid number of tyres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/vehicles`, {
        name: formData.name,
        capacityKg: Number(formData.capacityKg),
        tyres: Number(formData.tyres),
      });

      const vehicleData = response.data;

      toast({
        title: 'Vehicle Added Successfully!',
        description: `${formData.name} has been added to your fleet.`,
        duration: 3000,
      });

      setFormData({ name: '', capacityKg: '', tyres: '' });
      setErrors({});
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add vehicle. Please try again.',
        variant: 'destructive',
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof VehicleForm, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className='min-h-screen bg-background py-8'>
      <div className='max-w-2xl mx-auto px-4 sm:px-6 lg:px-8'>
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
              <Truck className='h-8 w-8 text-white' />
            </div>
            <h1 className='text-4xl font-bold text-foreground'>
              Add New Vehicle
            </h1>
            <p className='text-lg text-muted-foreground'>
              Add a new vehicle to your fleet management system
            </p>
          </div>
        </div>

        {/* Form Card */}
        <Card className='card-elegant animate-slide-up'>
          <CardHeader>
            <CardTitle className='text-2xl text-center text-foreground'>
              Vehicle Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmit}
              className='space-y-6'
            >
              {/* Vehicle Name */}
              <div className='space-y-2'>
                <Label
                  htmlFor='name'
                  className='text-sm font-medium text-foreground'
                >
                  Vehicle Name *
                </Label>
                <Input
                  id='name'
                  type='text'
                  placeholder='e.g., Truck Alpha-01, Van Beta-03'
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className={`input-professional ${
                    errors.name
                      ? 'border-destructive focus:border-destructive'
                      : ''
                  }`}
                />
                {errors.name && (
                  <p className='text-sm text-destructive'>{errors.name}</p>
                )}
              </div>

              {/* Capacity */}
              <div className='space-y-2'>
                <Label
                  htmlFor='capacity'
                  className='text-sm font-medium text-foreground'
                >
                  Capacity (KG) *
                </Label>
                <Input
                  id='capacity'
                  type='number'
                  placeholder='e.g., 1000, 5000, 10000'
                  value={formData.capacityKg}
                  onChange={(e) =>
                    handleInputChange('capacityKg', e.target.value)
                  }
                  className={`input-professional ${
                    errors.capacityKg
                      ? 'border-destructive focus:border-destructive'
                      : ''
                  }`}
                />
                {errors.capacityKg && (
                  <p className='text-sm text-destructive'>
                    {errors.capacityKg}
                  </p>
                )}
              </div>

              {/* Tyres */}
              <div className='space-y-2'>
                <Label
                  htmlFor='tyres'
                  className='text-sm font-medium text-foreground'
                >
                  Number of Tyres *
                </Label>
                <Input
                  id='tyres'
                  type='number'
                  placeholder='e.g., 4, 6, 8, 10'
                  value={formData.tyres}
                  onChange={(e) => handleInputChange('tyres', e.target.value)}
                  className={`input-professional ${
                    errors.tyres
                      ? 'border-destructive focus:border-destructive'
                      : ''
                  }`}
                />
                {errors.tyres && (
                  <p className='text-sm text-destructive'>{errors.tyres}</p>
                )}
              </div>

              {/* Submit Button */}
              <div className='pt-6'>
                <Button
                  type='submit'
                  disabled={loading}
                  className='w-full btn-logistics font-semibold py-3 text-lg'
                >
                  {loading ? (
                    <div className='flex items-center space-x-2'>
                      <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white'></div>
                      <span>Adding Vehicle...</span>
                    </div>
                  ) : (
                    <div className='flex items-center space-x-2'>
                      <Save className='h-5 w-5' />
                      <span>Add Vehicle to Fleet</span>
                    </div>
                  )}
                </Button>
              </div>

              <div className='text-center pt-4'>
                <p className='text-sm text-muted-foreground'>
                  * Required fields
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AddVehicle;
