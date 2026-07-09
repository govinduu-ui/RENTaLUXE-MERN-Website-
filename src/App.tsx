import React, { useState, useEffect } from 'react';
import { Car, Reservation } from './types.ts';
import ErrorToast from './components/ErrorToast.tsx';
import LoginModal from './components/LoginModal.tsx';
import RegisterModal from './components/RegisterModal.tsx';
import VehicleCard from './components/VehicleCard.tsx';
import ReservationModal from './components/ReservationModal.tsx';
import AdminPanel from './components/AdminPanel.tsx';

export default function App() {
  const [activeTab, setActiveTab] = useState<'Home' | 'Bookings' | 'Admin'>('Home');
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Sedan' | 'SUV' | 'Luxury' | 'Hatch' | 'GT-Coupe' | 'Sports-Coupe' | 'Coupe'>('All');

  const [user, setUser] = useState<{ id: string; name: string; email: string; role: 'admin' | 'user' } | null>(null);
  const [token, setToken] = useState<string>('');

  const [cars, setCars] = useState<Car[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);

  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isReserveOpen, setIsReserveOpen] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [errorVisible, setErrorVisible] = useState(false);
  useEffect(() => {
    const savedUser = localStorage.getItem('luxury_drive_user');
    const savedToken = localStorage.getItem('luxury_drive_token');
    if (savedUser && savedToken) {
      try {
        setUser(JSON.parse(savedUser));
        setToken(savedToken);
      } catch {
        localStorage.removeItem('luxury_drive_user');
        localStorage.removeItem('luxury_drive_token');
      }
    }
  }, []);

  const fetchCars = async () => {
    try {
      const res = await fetch('/api/cars');
      if (res.ok) {
        const data = await res.json();
        setCars(data);
      }
    } catch {
      triggerError('Failed to connect to backend server. Re-trying...');
    }
  };

  const fetchReservations = async (userToken: string = token) => {
    if (!userToken) return;
    try {
      const res = await fetch('/api/reservations', {
        headers: { 'Authorization': `Bearer ${userToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setReservations(data.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      }
    } catch {
    }
  };

  useEffect(() => {
    fetchCars();
  }, []);

  useEffect(() => {
    if (token) {
      fetchReservations();
    } else {
      setReservations([]);
    }
  }, [token]);

  const triggerError = (msg: string) => {
    setErrorMsg(msg);
    setErrorVisible(true);
  };

  const handleLoginSuccess = (userToken: string, loggedUser: any) => {
    setUser(loggedUser);
    setToken(userToken);
    localStorage.setItem('luxury_drive_user', JSON.stringify(loggedUser));
    localStorage.setItem('luxury_drive_token', userToken);
    fetchReservations(userToken);
    fetchCars(); // Refresh availability statuses
  };

  const handleLogout = () => {
    setUser(null);
    setToken('');
    localStorage.removeItem('luxury_drive_user');
    localStorage.removeItem('luxury_drive_token');
    setReservations([]);
    setActiveTab('Home');
    alert('Logged out successfully.');
  };

  const handleReserveClick = (car: Car) => {
    if (!token) {
      triggerError('not authorized');
      setIsLoginOpen(true);
      return;
    }
    setSelectedCar(car);
    setIsReserveOpen(true);
  };

  const handleTabChange = (tab: 'Home' | 'Bookings' | 'Admin') => {
    if (tab === 'Bookings' && !token) {
      triggerError('not authorized');
      setIsLoginOpen(true);
      return;
    }
    if (tab === 'Admin' && (!token || user?.role !== 'admin')) {
      triggerError('not authorized: admin access required');
      setIsLoginOpen(true);
      return;
    }
    setActiveTab(tab);
  };

  const handleCancelReservation = async (resId: string) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) {
      return;
    }

    try {
      const response = await fetch(`/api/reservations/${resId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'Cancelled' })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error);
      }

      alert('Reservation cancelled successfully.');
      fetchReservations();
      fetchCars(); // Restores availability
    } catch (err: any) {
      triggerError(err.message || 'Failed to cancel booking.');
    }
  };

  const filteredCars = cars.filter(car => {
    if (categoryFilter === 'All') return true;
    return car.type === categoryFilter;
  });

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col justify-between font-sans">
      
      {/* 2. Top Navigation Bar */}
      <nav className="sticky top-0 z-40 bg-white border-b border-[#eceef0] shadow-sm select-none">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
          
          {/* Brand/Logo */}
          <button 
            onClick={() => setActiveTab('Home')}
            className="text-xl font-headline font-extrabold text-primary flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[26px]">directions_car</span>
            RENTaLUXE
          </button>

          {/* Nav Links */}
          <div className="hidden md:flex gap-8 items-center">
            <button
              onClick={() => handleTabChange('Home')}
              className={`text-sm font-bold pb-1 cursor-pointer transition-colors border-b-2 
                ${activeTab === 'Home' 
                  ? 'border-primary text-primary' 
                  : 'border-transparent text-[#45483d] hover:text-[#191c1e]'
                }`}
            >
              Home
            </button>
            <button
              onClick={() => handleTabChange('Bookings')}
              className={`text-sm font-bold pb-1 cursor-pointer transition-colors border-b-2 
                ${activeTab === 'Bookings' 
                  ? 'border-primary text-primary' 
                  : 'border-transparent text-[#45483d] hover:text-[#191c1e]'
                }`}
            >
              My Bookings
            </button>
            
            {/* Show admin dashboard option only for admin roles */}
            {user?.role === 'admin' && (
              <button
                onClick={() => handleTabChange('Admin')}
                className={`text-sm font-bold pb-1 cursor-pointer transition-colors border-b-2 flex items-center gap-1
                  ${activeTab === 'Admin' 
                    ? 'border-primary text-primary' 
                    : 'border-transparent text-amber-600 hover:text-amber-800'
                  }`}
              >
                <span className="material-symbols-outlined text-[16px]">admin_panel_settings</span>
                Admin Dashboard
              </button>
            )}
          </div>

          {/* Auth Controls */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-bold text-slate-900">{user.name}</div>
                  <div className="text-[10px] font-bold text-primary uppercase">{user.role} role</div>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 border border-slate-200 text-[#191c1e] font-bold text-xs rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsLoginOpen(true)}
                  className="px-4 py-2 text-primary font-bold text-xs hover:underline cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  onClick={() => setIsRegisterOpen(true)}
                  className="px-4 py-2 bg-primary text-on-primary font-bold text-xs rounded-lg hover:bg-primary-hover shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  Register
                </button>
              </div>
            )}
          </div>

        </div>
      </nav>

      {/* 3. Main Body Container */}
      <main className="max-w-7xl mx-auto px-6 py-8 flex-grow w-full">
        
        {/* --- VIEW: HOME (Vehicle Browser) --- */}
        {activeTab === 'Home' && (
          <div className="space-y-10">
            
            {/* Hero Banner mockup matching screenshot context */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white p-6 md:p-8 rounded-2xl border border-[#eceef0] shadow-sm">
              <div className="lg:col-span-5 space-y-4">
                <span className="text-[10px] font-extrabold tracking-widest bg-primary/10 text-primary px-3.5 py-1.5 rounded-full uppercase select-none">
                  Chauffeur & Self-Drive Rentals
                </span>
                <h1 className="font-headline text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#191c1e] leading-[1.1]">
                  Experience the pinnacle of automotive luxury.
                </h1>
                <p className="text-[#45483d] text-sm md:text-base leading-relaxed max-w-xl">
                  Curated collection of world-class sedans and SUVs for the discerning traveler. Simplify your premium travel booking on-the-fly.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#45483d]">
                    <span className="material-symbols-outlined text-primary text-[16px] select-none">verified_user</span>
                    <span>Fully Insured Fleet</span>
                  </div>
                  <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#45483d]">
                    <span className="material-symbols-outlined text-primary text-[16px] select-none">support_agent</span>
                    <span>24/7 Roadside Assist</span>
                  </div>
                </div>
              </div>

              {/* Silver Luxury Sedan Image representation */}
              <div className="lg:col-span-7 rounded-xl overflow-hidden aspect-[16/10] shadow-md border border-slate-100">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCaUHP25yTH16m6bI4-KpGr7_IPgkDaA3BZ5Z_xoVSpamiUndmNYxsWTiRAZISRVky65_2aNSbRSZAKBYM1GYODnsc-qAzIapT7em7AY8W9D9Ah9D-cez04HgTTDMaI9bKEawc_6b0svqivyAeC1mA83Y0fKxBZ7xtpBwounzLNfysTXUhS34F83PC9KvYiFAZ_yR75kQ3P9ZUNHoXYXtdf8O8NJFd8a_HueOdEDR9tSwPxMJjGqkvNAjpuHCrmvrpW1UdY225D_8w"
                  alt="A sleek metallic silver high-end luxury sedan parked in front of modern glass skyscraper"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover hover:scale-102 transition-transform duration-700"
                />
              </div>
            </div>

            {/* Catalog header with Filter Categories */}
            <div className="space-y-4 pt-4 border-t border-slate-200/60">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h2 className="font-headline text-2xl font-black text-[#191c1e]">
                    Our Curated Premium Fleet
                  </h2>
                  <p className="text-[#45483d] text-xs">
                    Choose from elite sedans, coupes, and rugged luxury SUVs.
                  </p>
                </div>

                {/* Category filters */}
                <div className="flex flex-wrap gap-2">
                  {(['All', 'Sedan', 'SUV', 'Luxury', 'Hatch', 'GT-Coupe', 'Sports-Coupe', 'Coupe'] as const).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer select-none
                        ${categoryFilter === cat
                          ? 'bg-primary text-on-primary border-primary shadow-sm'
                          : 'bg-white text-[#45483d] border-[#c6c8ba] hover:bg-slate-50'
                        }`}
                    >
                      {cat === 'All' ? 'Browse All' : cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cars Grid list */}
              {filteredCars.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300">
                  <span className="material-symbols-outlined text-slate-300 text-5xl select-none">directions_car</span>
                  <p className="text-sm text-[#76786c] mt-3 font-semibold">No vehicles found matching this category.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCars.map((car) => (
                    <VehicleCard
                      key={car.id}
                      car={car}
                      onReserve={handleReserveClick}
                    />
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* --- VIEW: BOOKINGS LOGS (User Reservations View) --- */}
        {activeTab === 'Bookings' && token && (
          <div className="bg-white p-6 rounded-xl border border-[#eceef0] shadow-sm max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="font-headline text-xl font-bold text-[#191c1e]">
                  My Active Reservations
                </h2>
                <p className="text-xs text-[#76786c]">
                  Track status of your premium vehicle bookings.
                </p>
              </div>
              <button 
                onClick={() => fetchReservations()}
                className="p-2 hover:bg-slate-100 rounded-lg text-[#45483d] transition-colors cursor-pointer flex items-center gap-1 text-xs font-bold"
                title="Sync bookings log"
              >
                <span className="material-symbols-outlined text-[18px]">sync</span>
                Refresh
              </button>
            </div>

            {reservations.length === 0 ? (
              <div className="p-12 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
                <span className="material-symbols-outlined text-slate-300 text-5xl select-none">history</span>
                <h3 className="text-sm font-extrabold text-[#191c1e] mt-4">No reservations created yet</h3>
                <p className="text-xs text-[#76786c] mt-1 mb-4">Go to the vehicle listings, choose a luxury model, and rent it instantly!</p>
                <button
                  onClick={() => setActiveTab('Home')}
                  className="px-4 py-2 bg-primary text-on-primary font-bold text-xs rounded-lg hover:bg-primary-hover shadow-sm cursor-pointer select-none"
                >
                  Browse Fleet
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {reservations.map((res) => {
                  const associatedCar = cars.find(c => c.id === res.carId);
                  return (
                    <div
                      key={res.id}
                      className="p-5 border border-slate-100 rounded-xl bg-slate-50 flex flex-col md:flex-row md:items-center md:justify-between gap-5"
                    >
                      {/* Car specs & details left */}
                      <div className="flex gap-4 items-start md:items-center">
                        {associatedCar && (
                          <img
                            src={associatedCar.imageUrl}
                            alt={associatedCar.name}
                            referrerPolicy="no-referrer"
                            className="h-16 w-16 md:h-20 md:w-20 object-cover rounded-lg border border-slate-200 flex-shrink-0"
                          />
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-extrabold text-[#191c1e]">
                              {associatedCar?.name || 'Luxury Vehicle'}
                            </h3>
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase select-none
                              ${res.status === 'Pending' ? 'bg-amber-100 text-amber-800 border border-amber-200' : ''}
                              ${res.status === 'Approved' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : ''}
                              ${res.status === 'Completed' ? 'bg-blue-100 text-blue-800 border border-blue-200' : ''}
                              ${res.status === 'Cancelled' ? 'bg-rose-100 text-rose-800 border border-rose-200' : ''}
                            `}>
                              {res.status}
                            </span>
                          </div>

                          <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-1">
                            <span className="font-semibold text-slate-800 flex items-center gap-0.5">
                              <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                              {res.startDate}
                            </span>
                            <span>to</span>
                            <span className="font-semibold text-slate-800 flex items-center gap-0.5">
                              <span className="material-symbols-outlined text-[14px]">event_busy</span>
                              {res.endDate}
                            </span>
                          </div>

                          {res.customRequests.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {res.customRequests.map((req, idx) => (
                                <span key={idx} className="bg-primary/5 text-primary text-[9px] px-2 py-0.5 rounded border border-primary/10 font-bold">
                                  {req.split(' (+')[0]}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Cancel Booking & Pricing right */}
                      <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 pt-4 md:pt-0 border-t md:border-t-0 border-slate-200/60">
                        <div>
                          <div className="text-[10px] text-left md:text-right text-slate-400 uppercase font-bold select-none">Total Fare:</div>
                          <div className="text-lg font-black text-primary">₹{res.totalCost.toLocaleString('en-IN')}</div>
                        </div>

                        {/* Allow cancellation only if booking is Pending or Approved */}
                        {(res.status === 'Pending' || res.status === 'Approved') ? (
                          <button
                            onClick={() => handleCancelReservation(res.id)}
                            className="h-8 px-4 border border-rose-200 hover:bg-rose-50 text-[#ba1a1a] font-bold text-xs rounded-md shadow-sm transition-all cursor-pointer select-none flex items-center gap-0.5"
                          >
                            <span className="material-symbols-outlined text-[14px] select-none">cancel</span>
                            Cancel Booking
                          </button>
                        ) : (
                          <div className="text-[10px] font-bold text-slate-400 italic py-1 bg-slate-100 px-3 rounded select-none">
                            {res.status === 'Completed' ? 'Rental Completed' : 'Booking Cancelled'}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* --- VIEW: ADMIN PANEL --- */}
        {activeTab === 'Admin' && token && user?.role === 'admin' && (
          <AdminPanel
            authToken={token}
            triggerError={triggerError}
            onRefreshData={() => {
              fetchCars();
              fetchReservations();
            }}
            cars={cars}
            reservations={reservations}
          />
        )}

      </main>

      {/* 4. Footer */}
      <footer className="bg-slate-950 text-slate-400 py-8 border-t border-slate-900 select-none text-xs">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1 text-slate-200 font-bold">
              <span className="material-symbols-outlined text-[16px]">directions_car</span>
              <span>RENTaLUXE</span>
            </div>
            <p>
              Premium Online Vehicle Renting & Reservation Portal. Experience seamless luxury travel booking.
            </p>
          </div>
          <div className="text-slate-500">
            © 2026 RENTaLUXE. All rights reserved.
          </div>
        </div>
      </footer>

      {/* --- MODALS & OVERLAYS --- */}
      
      {/* Red Error Toast (matching 'not authorized' screenshot styling) */}
      <ErrorToast
        message={errorMsg}
        visible={errorVisible}
        onHide={() => setErrorVisible(false)}
      />

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onSuccess={handleLoginSuccess}
        onToggleRegister={() => {
          setIsLoginOpen(false);
          setIsRegisterOpen(true);
        }}
        triggerError={triggerError}
      />

      {/* Register Modal */}
      <RegisterModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onSuccess={handleLoginSuccess}
        onToggleLogin={() => {
          setIsRegisterOpen(false);
          setIsLoginOpen(true);
        }}
        triggerError={triggerError}
      />

      {/* Reservation Modal */}
      <ReservationModal
        isOpen={isReserveOpen}
        car={selectedCar}
        onClose={() => {
          setIsReserveOpen(false);
          setSelectedCar(null);
        }}
        onSuccess={(newRes) => {
          alert(`Success! Vehicle reservation created successfully (Booking ID: ${newRes.id}). Check details in My Bookings!`);
          fetchReservations();
          fetchCars(); // update car availability in local state
          setActiveTab('Bookings');
        }}
        triggerError={triggerError}
        authToken={token}
      />

    </div>
  );
}
