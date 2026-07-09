export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
}

export interface Car {
  id: string;
  name: string;
  type: 'Sedan' | 'SUV' | 'Luxury' | 'Hatch' | 'GT-Coupe' | 'Sports-Coupe' | 'Coupe';
  price: number;
  transmission: 'Automatic' | 'Manual';
  fuel: 'Petrol' | 'Diesel' | 'Electric';
  imageUrl: string;
  available: boolean;
  specs: string[];
}

export interface Reservation {
  id: string;
  carId: string;
  userId: string;
  userName: string;
  userEmail: string;
  startDate: string;
  endDate: string;
  totalCost: number;
  status: 'Pending' | 'Approved' | 'Completed' | 'Cancelled';
  customRequests: string[];
  createdAt: string;
}

export interface DBStatus {
  databaseMode: string;
  envVarDetected: boolean;
  serverTime: string;
  studentCredits: string;
}
