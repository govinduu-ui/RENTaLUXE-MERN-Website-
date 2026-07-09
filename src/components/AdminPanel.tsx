import React, { useState, useEffect } from 'react';
import { Car, Reservation } from '../types.ts';

interface AdminPanelProps {
  authToken: string;
  triggerError: (msg: string) => void;
  onRefreshData: () => void;
  cars: Car[];
  reservations: Reservation[];
}

export default function AdminPanel({
  authToken,
  triggerError,
  onRefreshData,
  cars,
  reservations
}: AdminPanelProps) {
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState<'Sedan' | 'SUV' | 'Luxury'>('Sedan');
  const [price, setPrice] = useState<number>(5000);
  const [transmission, setTransmission] = useState<'Automatic' | 'Manual'>('Automatic');
  const [fuel, setFuel] = useState<'Petrol' | 'Diesel' | 'Electric'>('Petrol');
  const [imageUrl, setImageUrl] = useState('');
  const [available, setAvailable] = useState(true);
  const [specsText, setSpecsText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingCar) {
      setName(editingCar.name);
      setType(editingCar.type);
      setPrice(editingCar.price);
      setTransmission(editingCar.transmission);
      setFuel(editingCar.fuel);
      setImageUrl(editingCar.imageUrl);
      setAvailable(editingCar.available);
      setSpecsText(editingCar.specs.join(', '));
    } else {
      setName('');
      setType('Sedan');
      setPrice(5000);
      setTransmission('Automatic');
      setFuel('Petrol');
      setImageUrl('');
      setAvailable(true);
      setSpecsText('');
    }
  }, [editingCar]);

  const handleUpdateStatus = async (resId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/reservations/${resId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      onRefreshData();
    } catch (err: any) {
      triggerError(err.message || 'Failed to update reservation status.');
    }
  };

  const handleSaveCar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !imageUrl || !price) {
      triggerError('Please fill out name, pricing, and image URL.');
      return;
    }

    const specs = specsText
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const payload = {
      name,
      type,
      price: Number(price),
      transmission,
      fuel,
      imageUrl,
      available,
      specs
    };

    setSubmitting(true);
    try {
      let response;
      if (editingCar) {
        response = await fetch(`/api/cars/${editingCar.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        response = await fetch('/api/cars', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
          },
          body: JSON.stringify(payload)
        });
      }

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setEditingCar(null);
      setName('');
      setImageUrl('');
      setSpecsText('');
      onRefreshData();
      alert(editingCar ? 'Vehicle updated successfully!' : 'New vehicle added to database!');
    } catch (err: any) {
      triggerError(err.message || 'Failed to save vehicle details.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCar = async (carId: string) => {
    if (!window.confirm('Are you absolutely sure you want to delete this vehicle from the inventory? This cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/cars/${carId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      onRefreshData();
      alert('Vehicle successfully deleted from inventory.');
    } catch (err: any) {
      triggerError(err.message || 'Failed to delete vehicle.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* 1. Reservation Logs (Admin View) */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-xl border border-[#eceef0] shadow-sm">
          <h2 className="font-headline text-lg font-bold text-[#191c1e] mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary select-none">book_online</span>
            Active Platform Reservations ({reservations.length})
          </h2>

          {reservations.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
              <span className="material-symbols-outlined text-slate-300 text-4xl select-none">history</span>
              <p className="text-sm text-[#76786c] mt-2 font-medium">No user reservations found in the database.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reservations.map((res) => {
                const associatedCar = cars.find(c => c.id === res.carId);
                return (
                  <div
                    key={res.id}
                    className="p-4 border border-slate-100 rounded-lg bg-slate-50 hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-sm"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-[#191c1e] text-base">
                          {associatedCar?.name || 'Unknown Vehicle'}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase select-none
                          ${res.status === 'Pending' ? 'bg-amber-100 text-amber-800 border border-amber-200' : ''}
                          ${res.status === 'Approved' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : ''}
                          ${res.status === 'Completed' ? 'bg-blue-100 text-blue-800 border border-blue-200' : ''}
                          ${res.status === 'Cancelled' ? 'bg-rose-100 text-rose-800 border border-rose-200' : ''}
                        `}>
                          {res.status}
                        </span>
                      </div>

                      <div className="text-[#76786c] text-xs">
                        Ordered By: <strong className="text-slate-800">{res.userName}</strong> ({res.userEmail})
                      </div>

                      <div className="text-slate-600 text-xs flex items-center gap-1.5 flex-wrap">
                        <span className="flex items-center gap-0.5 font-semibold text-slate-800">
                          <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                          {res.startDate}
                        </span>
                        <span>to</span>
                        <span className="flex items-center gap-0.5 font-semibold text-slate-800">
                          <span className="material-symbols-outlined text-[14px]">event_busy</span>
                          {res.endDate}
                        </span>
                      </div>

                      {res.customRequests.length > 0 && (
                        <div className="mt-2 space-y-0.5">
                          <div className="text-[10px] font-bold text-primary uppercase select-none">Add-ons:</div>
                          <div className="flex flex-wrap gap-1">
                            {res.customRequests.map((req, idx) => (
                              <span key={idx} className="bg-primary/5 text-primary text-[10px] px-2 py-0.5 rounded border border-primary/10 font-medium">
                                {req.split(' (+')[0]}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col items-start md:items-end justify-between gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-200/60">
                      <div>
                        <div className="text-[10px] text-right text-slate-400 select-none uppercase font-bold">Total Fare Paid:</div>
                        <div className="text-lg font-black text-primary">₹{res.totalCost.toLocaleString('en-IN')}</div>
                      </div>

                      {/* Admin Decision Operations */}
                      <div className="flex gap-1.5">
                        {res.status === 'Pending' && (
                          <button
                            onClick={() => handleUpdateStatus(res.id, 'Approved')}
                            className="h-8 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-md shadow-sm active:scale-95 transition-all cursor-pointer flex items-center gap-0.5"
                          >
                            <span className="material-symbols-outlined text-[14px] select-none">check_circle</span>
                            Approve
                          </button>
                        )}
                        {res.status === 'Approved' && (
                          <button
                            onClick={() => handleUpdateStatus(res.id, 'Completed')}
                            className="h-8 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-md shadow-sm active:scale-95 transition-all cursor-pointer flex items-center gap-0.5"
                          >
                            <span className="material-symbols-outlined text-[14px] select-none">task_alt</span>
                            Complete
                          </button>
                        )}
                        {res.status !== 'Cancelled' && res.status !== 'Completed' && (
                          <button
                            onClick={() => handleUpdateStatus(res.id, 'Cancelled')}
                            className="h-8 px-3 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-md active:scale-95 transition-all cursor-pointer flex items-center gap-0.5"
                          >
                            <span className="material-symbols-outlined text-[14px] select-none">cancel</span>
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 2. Vehicle Fleet Controller (Admin View) */}
      <div className="space-y-6">
        
        {/* Form: Add/Edit Vehicle */}
        <div className="bg-white p-6 rounded-xl border border-[#eceef0] shadow-sm">
          <h2 className="font-headline text-lg font-bold text-[#191c1e] mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary select-none">
              {editingCar ? 'edit_note' : 'add_circle'}
            </span>
            {editingCar ? 'Edit Vehicle Details' : 'Add New Vehicle'}
          </h2>

          <form onSubmit={handleSaveCar} className="space-y-4 text-sm">
            
            {/* Name */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600" htmlFor="admin-car-name">Vehicle Model Name</label>
              <input
                id="admin-car-name"
                type="text"
                placeholder="e.g. Mercedes-Benz C-Class"
                className="w-full h-10 px-3 border border-[#c6c8ba] rounded-lg focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            {/* Type & Price Row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600" htmlFor="admin-car-type">Category</label>
                <select
                  id="admin-car-type"
                  className="w-full h-10 px-2 bg-white border border-[#c6c8ba] rounded-lg focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                >
                  <option value="Sedan">Sedan</option>
                  <option value="SUV">SUV</option>
                  <option value="Luxury">Luxury</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600" htmlFor="admin-car-price">Price / Day (₹)</label>
                <input
                  id="admin-car-price"
                  type="number"
                  placeholder="₹5000"
                  className="w-full h-10 px-3 border border-[#c6c8ba] rounded-lg focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  required
                />
              </div>
            </div>

            {/* Transmission & Fuel Row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600" htmlFor="admin-car-trans">Transmission</label>
                <select
                  id="admin-car-trans"
                  className="w-full h-10 px-2 bg-white border border-[#c6c8ba] rounded-lg focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value as any)}
                >
                  <option value="Automatic">Automatic</option>
                  <option value="Manual">Manual</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600" htmlFor="admin-car-fuel">Fuel Type</label>
                <select
                  id="admin-car-fuel"
                  className="w-full h-10 px-2 bg-white border border-[#c6c8ba] rounded-lg focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                  value={fuel}
                  onChange={(e) => setFuel(e.target.value as any)}
                >
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Electric">Electric</option>
                </select>
              </div>
            </div>

            {/* Image URL */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600" htmlFor="admin-car-img">Vehicle Image URL</label>
              <input
                id="admin-car-img"
                type="url"
                placeholder="https://images.unsplash.com/..."
                className="w-full h-10 px-3 border border-[#c6c8ba] rounded-lg focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                required
              />
            </div>

            {/* Specs Tags */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600" htmlFor="admin-car-specs">Bullet Features (comma-separated)</label>
              <input
                id="admin-car-specs"
                type="text"
                placeholder="Heated Seats, AWD, Autopilot"
                className="w-full h-10 px-3 border border-[#c6c8ba] rounded-lg focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                value={specsText}
                onChange={(e) => setSpecsText(e.target.value)}
              />
            </div>

            {/* Available Toggle */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="admin-car-avail"
                className="rounded border-[#c6c8ba] text-primary focus:ring-primary h-4 w-4"
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
              />
              <label htmlFor="admin-car-avail" className="text-xs font-bold text-slate-700 cursor-pointer select-none">
                Available for Active Renting
              </label>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 pt-2">
              {editingCar && (
                <button
                  type="button"
                  onClick={() => setEditingCar(null)}
                  className="flex-1 h-10 border border-slate-300 rounded-lg font-semibold text-xs text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="flex-grow h-10 bg-primary text-on-primary font-bold text-xs rounded-lg hover:bg-primary-hover active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1 disabled:opacity-50 select-none"
              >
                <span className="material-symbols-outlined text-[16px] select-none">save</span>
                {submitting ? 'Saving...' : editingCar ? 'Save Changes' : 'Add Vehicle'}
              </button>
            </div>

          </form>
        </div>

        {/* List of current Vehicles for quick edit/delete */}
        <div className="bg-white p-6 rounded-xl border border-[#eceef0] shadow-sm">
          <h2 className="font-headline text-lg font-bold text-[#191c1e] mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary select-none font-bold">directions_car</span>
            Active Inventory Fleet ({cars.length})
          </h2>

          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            {cars.map((car) => (
              <div
                key={car.id}
                className="p-3 border border-slate-100 bg-slate-50 rounded-lg flex items-center justify-between gap-3 text-xs hover:border-slate-200 transition-all"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={car.imageUrl}
                    alt={car.name}
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 object-cover rounded-md border border-slate-200"
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 truncate">{car.name}</div>
                    <div className="text-slate-500 font-mono">₹{car.price}/day • {car.type}</div>
                  </div>
                </div>

                <div className="flex gap-1">
                  <button
                    onClick={() => setEditingCar(car)}
                    className="p-1.5 hover:bg-slate-200 text-slate-700 rounded transition-colors cursor-pointer"
                    title="Edit vehicle"
                  >
                    <span className="material-symbols-outlined text-[16px] select-none">edit</span>
                  </button>
                  <button
                    onClick={() => handleDeleteCar(car.id)}
                    className="p-1.5 hover:bg-rose-100 text-[#ba1a1a] rounded transition-colors cursor-pointer"
                    title="Delete vehicle"
                  >
                    <span className="material-symbols-outlined text-[16px] select-none">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
