import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'user';
  createdAt: string;
}

export interface Car {
  id: string;
  name: string;
  type: 'Sedan' | 'SUV' | 'Luxury' | 'Hatch' | 'GT-Coupe' | 'Sports-Coupe' | 'Coupe';
  price: number; // Price per day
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

const DEFAULT_CARS: Car[] = [
  {
    id: 'car-1',
    name: 'BMW M4',
    type: 'Coupe',
    price: 12000,
    transmission: 'Automatic',
    fuel: 'Petrol',
    imageUrl: 'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?auto=format&fit=crop&q=80&w=800',
    available: true,
    specs: ['M TwinPower Turbo Inline 6-Cylinder', 'Adaptive M Suspension', 'Carbon Fiber Roof', 'Harman Kardon Surround Sound']
  },
  {
    id: 'car-2',
    name: 'VW Polo GT',
    type: 'Hatch',
    price: 4000,
    transmission: 'Automatic',
    fuel: 'Petrol',
    imageUrl: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&q=80&w=800',
    available: true,
    specs: ['1.0L TSI Turbo Engine', '7-Speed DSG Transmission', 'Sporty GT Styling', 'Agile City Performance']
  },
  {
    id: 'car-3',
    name: 'Mercedes-AMG GT',
    type: 'GT-Coupe',
    price: 18000,
    transmission: 'Automatic',
    fuel: 'Petrol',
    imageUrl: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&q=80&w=800',
    available: true,
    specs: ['V8 Biturbo Engine', 'Carbon Fibre Chassis', 'AMG Performance Exhaust', 'Burmester Surround Sound']
  },
  {
    id: 'car-4',
    name: 'Porsche Panamera',
    type: 'Sports-Coupe',
    price: 16000,
    transmission: 'Automatic',
    fuel: 'Petrol',
    imageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=800',
    available: true,
    specs: ['Twin-Turbo V6', 'Adaptive Air Suspension', 'Porsche Active Aerodynamics', 'Sport Chrono Package']
  },
  {
    id: 'car-5',
    name: 'Porsche 911 Carrera',
    type: 'Coupe',
    price: 25000,
    transmission: 'Automatic',
    fuel: 'Petrol',
    imageUrl: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&q=80&w=800',
    available: true,
    specs: ['Rear-Engine Layout', 'Sport Chrono Package', 'Active Aerodynamics', 'PCM Navigation']
  },
  {
    id: 'car-6',
    name: 'Tesla Model S Plaid',
    type: 'Sedan',
    price: 20000,
    transmission: 'Automatic',
    fuel: 'Electric',
    imageUrl: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=800',
    available: true,
    specs: ['Tri-Motor AWD', '1020 Horsepower', 'Yoke Steering Option', 'Autopilot Enabled']
  }
];

const DEFAULT_USERS: User[] = [
  {
    id: 'user-admin',
    name: 'Admin Instructor',
    email: 'admin@rentaluxe.com',
    passwordHash: 'admin123', // Simple text hash for student project ease!
    role: 'admin',
    createdAt: new Date().toISOString()
  },
  {
    id: 'user-student',
    name: 'College Student',
    email: 'student@rentaluxe.com',
    passwordHash: 'student123',
    role: 'user',
    createdAt: new Date().toISOString()
  }
];

const UserSchema = new mongoose.Schema<User>({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  createdAt: { type: String, required: true }
});

const CarSchema = new mongoose.Schema<Car>({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['Sedan', 'SUV', 'Luxury'], required: true },
  price: { type: Number, required: true },
  transmission: { type: String, enum: ['Automatic', 'Manual'], required: true },
  fuel: { type: String, enum: ['Petrol', 'Diesel', 'Electric'], required: true },
  imageUrl: { type: String, required: true },
  available: { type: Boolean, default: true },
  specs: [{ type: String }]
});

const ReservationSchema = new mongoose.Schema<Reservation>({
  id: { type: String, required: true, unique: true },
  carId: { type: String, required: true },
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  totalCost: { type: Number, required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Completed', 'Cancelled'], default: 'Pending' },
  customRequests: [{ type: String }],
  createdAt: { type: String, required: true }
});

let UserModel: mongoose.Model<User>;
let CarModel: mongoose.Model<Car>;
let ReservationModel: mongoose.Model<Reservation>;

try {
  UserModel = mongoose.model<User>('User', UserSchema);
  CarModel = mongoose.model<Car>('Car', CarSchema);
  ReservationModel = mongoose.model<Reservation>('Reservation', ReservationSchema);
} catch {
  UserModel = mongoose.model<User>('User');
  CarModel = mongoose.model<Car>('Car');
  ReservationModel = mongoose.model<Reservation>('Reservation');
}

const JSON_DB_PATH = path.join(process.cwd(), 'db.json');

interface JSONDatabase {
  users: User[];
  cars: Car[];
  reservations: Reservation[];
}

class JSONDatabaseManager {
  private data: JSONDatabase = { users: [], cars: [], reservations: [] };

  constructor() {
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(JSON_DB_PATH)) {
        const raw = fs.readFileSync(JSON_DB_PATH, 'utf-8');
        this.data = JSON.parse(raw);
      } else {
        this.resetToDefaults();
      }
    } catch (e) {
      console.error('Error loading JSON DB, resetting...', e);
      this.resetToDefaults();
    }
  }

  public save() {
    try {
      fs.writeFileSync(JSON_DB_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to save JSON DB:', e);
    }
  }

  public resetToDefaults() {
    this.data = {
      users: [...DEFAULT_USERS],
      cars: [...DEFAULT_CARS],
      reservations: []
    };
    this.save();
    console.log('Database initialized/reset to default student project state.');
  }

  // Collection simulation
  get users() {
    return {
      find: async (query?: Partial<User>) => {
        this.load();
        if (!query) return this.data.users;
        return this.data.users.filter(u => 
          Object.entries(query).every(([k, v]) => u[k as keyof User] === v)
        );
      },
      findOne: async (query: Partial<User>) => {
        this.load();
        return this.data.users.find(u => 
          Object.entries(query).every(([k, v]) => u[k as keyof User] === v)
        ) || null;
      },
      create: async (user: User) => {
        this.load();
        this.data.users.push(user);
        this.save();
        return user;
      },
      updateOne: async (query: Partial<User>, update: Partial<User>) => {
        this.load();
        const user = this.data.users.find(u => 
          Object.entries(query).every(([k, v]) => u[k as keyof User] === v)
        );
        if (user) {
          Object.assign(user, update);
          this.save();
          return true;
        }
        return false;
      },
      deleteOne: async (query: Partial<User>) => {
        this.load();
        const initialLen = this.data.users.length;
        this.data.users = this.data.users.filter(u => 
          !Object.entries(query).every(([k, v]) => u[k as keyof User] === v)
        );
        this.save();
        return this.data.users.length < initialLen;
      }
    };
  }

  get cars() {
    return {
      find: async (query?: Partial<Car>) => {
        this.load();
        if (!query) return this.data.cars;
        return this.data.cars.filter(c => 
          Object.entries(query).every(([k, v]) => c[k as keyof Car] === v)
        );
      },
      findOne: async (query: Partial<Car>) => {
        this.load();
        return this.data.cars.find(c => 
          Object.entries(query).every(([k, v]) => c[k as keyof Car] === v)
        ) || null;
      },
      create: async (car: Car) => {
        this.load();
        this.data.cars.push(car);
        this.save();
        return car;
      },
      updateOne: async (query: Partial<Car>, update: Partial<Car>) => {
        this.load();
        const car = this.data.cars.find(c => 
          Object.entries(query).every(([k, v]) => c[k as keyof Car] === v)
        );
        if (car) {
          Object.assign(car, update);
          this.save();
          return true;
        }
        return false;
      },
      deleteOne: async (query: Partial<Car>) => {
        this.load();
        const initialLen = this.data.cars.length;
        this.data.cars = this.data.cars.filter(c => 
          !Object.entries(query).every(([k, v]) => c[k as keyof Car] === v)
        );
        this.save();
        return this.data.cars.length < initialLen;
      }
    };
  }

  get reservations() {
    return {
      find: async (query?: Partial<Reservation>) => {
        this.load();
        if (!query) return this.data.reservations;
        return this.data.reservations.filter(r => 
          Object.entries(query).every(([k, v]) => r[k as keyof Reservation] === v)
        );
      },
      findOne: async (query: Partial<Reservation>) => {
        this.load();
        return this.data.reservations.find(r => 
          Object.entries(query).every(([k, v]) => r[k as keyof Reservation] === v)
        ) || null;
      },
      create: async (res: Reservation) => {
        this.load();
        this.data.reservations.push(res);
        this.save();
        return res;
      },
      updateOne: async (query: Partial<Reservation>, update: Partial<Reservation>) => {
        this.load();
        const res = this.data.reservations.find(r => 
          Object.entries(query).every(([k, v]) => r[k as keyof Reservation] === v)
        );
        if (res) {
          Object.assign(res, update);
          this.save();
          return true;
        }
        return false;
      },
      deleteOne: async (query: Partial<Reservation>) => {
        this.load();
        const initialLen = this.data.reservations.length;
        this.data.reservations = this.data.reservations.filter(r => 
          !Object.entries(query).every(([k, v]) => r[k as keyof Reservation] === v)
        );
        this.save();
        return this.data.reservations.length < initialLen;
      }
    };
  }
}

// Instantiate the JSON fallback
const localDb = new JSONDatabaseManager();

// --- Main DB Client with MongoDB support & JSON Fallback ---
class UnifiedDatabase {
  public isMongo = false;

  public async init() {
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
    if (mongoUri) {
      try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(mongoUri);
        this.isMongo = true;
        console.log('MongoDB successfully connected.');
        
        // Seed MongoDB if empty
        const carCount = await CarModel.countDocuments();
        if (carCount === 0) {
          console.log('Seeding default vehicles into MongoDB...');
          await CarModel.insertMany(DEFAULT_CARS);
          await UserModel.insertMany(DEFAULT_USERS);
        }
      } catch (err) {
        console.error('MongoDB connection failed. Falling back to JSON database.', err);
        this.isMongo = false;
        localDb.resetToDefaults();
      }
    } else {
      console.log('No MONGO_URI or MONGODB_URI provided. Using Local JSON Database (db.json).');
      this.isMongo = false;
    }
  }

  // Reset API
  public async reset() {
    if (this.isMongo) {
      await mongoose.connection.dropDatabase();
      await CarModel.insertMany(DEFAULT_CARS);
      await UserModel.insertMany(DEFAULT_USERS);
      console.log('MongoDB reset completed.');
    } else {
      localDb.resetToDefaults();
    }
  }

  get users() {
    if (this.isMongo) {
      return {
        find: async (query?: any) => UserModel.find(query || {}).lean(),
        findOne: async (query: any) => UserModel.findOne(query).lean(),
        create: async (data: any) => {
          const user = new UserModel(data);
          await user.save();
          return user.toObject();
        },
        updateOne: async (query: any, update: any) => {
          const res = await UserModel.updateOne(query, { $set: update });
          return res.modifiedCount > 0;
        },
        deleteOne: async (query: any) => {
          const res = await UserModel.deleteOne(query);
          return res.deletedCount > 0;
        }
      };
    } else {
      return localDb.users;
    }
  }

  get cars() {
    if (this.isMongo) {
      return {
        find: async (query?: any) => CarModel.find(query || {}).lean(),
        findOne: async (query: any) => CarModel.findOne(query).lean(),
        create: async (data: any) => {
          const car = new CarModel(data);
          await car.save();
          return car.toObject();
        },
        updateOne: async (query: any, update: any) => {
          const res = await CarModel.updateOne(query, { $set: update });
          return res.modifiedCount > 0;
        },
        deleteOne: async (query: any) => {
          const res = await CarModel.deleteOne(query);
          return res.deletedCount > 0;
        }
      };
    } else {
      return localDb.cars;
    }
  }

  get reservations() {
    if (this.isMongo) {
      return {
        find: async (query?: any) => ReservationModel.find(query || {}).lean(),
        findOne: async (query: any) => ReservationModel.findOne(query).lean(),
        create: async (data: any) => {
          const res = new ReservationModel(data);
          await res.save();
          return res.toObject();
        },
        updateOne: async (query: any, update: any) => {
          const res = await ReservationModel.updateOne(query, { $set: update });
          return res.modifiedCount > 0;
        },
        deleteOne: async (query: any) => {
          const res = await ReservationModel.deleteOne(query);
          return res.deletedCount > 0;
        }
      };
    } else {
      return localDb.reservations;
    }
  }
}

export const db = new UnifiedDatabase();
