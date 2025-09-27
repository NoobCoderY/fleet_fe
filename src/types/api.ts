export interface CreateBookingRequest {
  vehicleId: string;
  fromPincode: string;
  toPincode: string;
  startTime: string;
  customerId: string;
}

export interface BookingResponse {
  _id: string;
  vehicleId: string;
  customerId: string;
  fromPincode: string;
  toPincode: string;
  startTime: Date;
  endTime: Date;
  estimatedRideDurationHours: number;
  distance?: {
    text: string;
    value: number; // in meters
  };
  estimatedCost?: number; // in INR
  status: 'confirmed' | 'cancelled' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

export interface CancelBookingParams {
  id: string;
}

export interface BookingListResponse {
  _id: string;
  distance: {
    text: string;
    value: number; 
  };
  duration: {
    text: string;
    value: number; 
  };
  vehicleId: {
    _id: string;
    name: string;
    capacityKg: number;
    tyres: number;
    createdAt: string;
    updatedAt: string;
    __v: number;
    id: string;
  };
  customerId: string;
  fromPincode: string;
  toPincode: string;
  startTime: string;
  endTime: string;
  estimatedRideDurationHours: number;
  estimatedCost: number;
  status: 'confirmed' | 'cancelled' | 'completed' | 'pending';
  createdAt: string;
  updatedAt: string;
  __v: number;
  id: string;
}


export interface CreateVehicleRequest {
  name: string;
  capacityKg: number;
  tyres: number;
}

export interface SearchVehiclesQuery {
  capacityRequired: string;
  fromPincode: string;
  toPincode: string;
  startTime: string;
}

export interface VehicleResponse {
  _id: string;
  name: string;
  capacityKg: number;
  tyres: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface VehicleWithDuration extends VehicleResponse {
  estimatedRideDurationHours: number;
}


export interface BookingFilters {
  page: number;
  limit: number;
  fromPincode: string;
  toPincode: string;
  status: string;
}
