import React, { useState, useEffect } from 'react';
import { Car, Reservation } from '../types.ts';

interface ReservationModalProps {
  isOpen: boolean;
  car: Car | null;
  onClose: () => void;
  onSuccess: (newRes: Reservation) => void;
  triggerError: (msg: string) => void;
  authToken: string;
}

export default function ReservationModal({
  isOpen,
  car,
  onClose,
  onSuccess,
  triggerError,
  authToken
}: ReservationModalProps) {
  const getTodayStr = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const getTomorrowStr = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const [startDate, setStartDate] = useState(getTodayStr());
  const [endDate, setEndDate] = useState(getTomorrowStr());
  const [gpsSelected, setGpsSelected] = useState(false);
  const [insuranceSelected, setInsuranceSelected] = useState(false);
  const [extraDriverSelected, setExtraDriverSelected] = useState(false);
  const [childSeatSelected, setChildSeatSelected] = useState(false);
  const [loading, setLoading] = useState(false);

  const [days, setDays] = useState(1);
  const [basePrice, setBasePrice] = useState(0);
  const [addOnsPrice, setAddOnsPrice] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    if (!car) return;

    const start = new Date(startDate);
    const end = new Date(endDate);
    
    let diffDays = 1;
    if (end > start) {
      const diffTime = Math.abs(end.getTime() - start.getTime());
      diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    setDays(diffDays);

    const base = car.price * diffDays;
    setBasePrice(base);

    let addonsDaily = 0;
    if (gpsSelected) addonsDaily += 250;
    if (insuranceSelected) addonsDaily += 500;
    if (extraDriverSelected) addonsDaily += 200;
    if (childSeatSelected) addonsDaily += 150;

    const addonsTotal = addonsDaily * diffDays;
    setAddOnsPrice(addonsTotal);
    setTotalPrice(base + addonsTotal);
  }, [startDate, endDate, gpsSelected, insuranceSelected, extraDriverSelected, childSeatSelected, car]);

  if (!isOpen || !car) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!startDate || !endDate) {
      triggerError('Please select both reservation dates.');
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      triggerError('Drop-off date cannot be before Pick-up date!');
      return;
    }

    const customRequests: string[] = [];
    if (gpsSelected) customRequests.push('GPS Navigation System (+₹250/day)');
    if (insuranceSelected) customRequests.push('Full Insurance Collision Waiver (+₹500/day)');
    if (extraDriverSelected) customRequests.push('Additional Driver Authorized (+₹200/day)');
    if (childSeatSelected) customRequests.push('Child Safety Booster Seat (+₹150/day)');

    setLoading(true);
    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          carId: car.id,
          startDate,
          endDate,
          customRequests
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to complete reservation.');
      }

      onSuccess(data);
      onClose();
    } catch (err: any) {
      triggerError(err.message || 'Failed to book.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#191c1e]/50 backdrop-blur-md flex items-center justify-center p-5 overflow-y-auto">
      <div className="w-full max-w-[550px] bg-white rounded-xl shadow-2xl p-6 relative animate-in fade-in zoom-in duration-200 border border-slate-100 my-8">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-[#45483d] hover:text-[#191c1e] transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined select-none">close</span>
        </button>

        {/* Header */}
        <div className="mb-5">
          <span className="text-[10px] uppercase font-extrabold tracking-wider bg-primary/10 text-primary px-3 py-1 rounded-full">
            Luxury Booking Checkout
          </span>
          <h2 className="font-headline text-2xl font-bold text-[#191c1e] mt-2 mb-1">
            Reserve {car.name}
          </h2>
          <p className="text-xs text-[#76786c]">
            Daily Rate: ₹{car.price.toLocaleString('en-IN')} INR
          </p>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Dates Selection */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#45483d] ml-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-primary">calendar_today</span>
                Pick-up Date
              </label>
              <input
                type="date"
                min={getTodayStr()}
                className="w-full h-11 px-3 bg-white border border-[#c6c8ba] rounded-lg focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none text-sm text-[#191c1e]"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#45483d] ml-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-primary">event_busy</span>
                Drop-off Date
              </label>
              <input
                type="date"
                min={startDate}
                className="w-full h-11 px-3 bg-white border border-[#c6c8ba] rounded-lg focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none text-sm text-[#191c1e]"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Premium Add-ons / Checklist */}
          <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <h4 className="text-xs font-bold text-[#191c1e] uppercase tracking-wide flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px] text-primary">add_circle</span>
              Optional Project Add-ons (Per Day Fee)
            </h4>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <label className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-100 hover:border-primary/30 cursor-pointer transition-all select-none">
                <input
                  type="checkbox"
                  className="rounded border-[#c6c8ba] text-primary focus:ring-primary h-4 w-4"
                  checked={gpsSelected}
                  onChange={(e) => setGpsSelected(e.target.checked)}
                />
                <div className="text-left">
                  <div className="text-xs font-semibold text-[#191c1e]">GPS System</div>
                  <div className="text-[10px] text-[#76786c]">+₹250/day</div>
                </div>
              </label>

              <label className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-100 hover:border-primary/30 cursor-pointer transition-all select-none">
                <input
                  type="checkbox"
                  className="rounded border-[#c6c8ba] text-primary focus:ring-primary h-4 w-4"
                  checked={insuranceSelected}
                  onChange={(e) => setInsuranceSelected(e.target.checked)}
                />
                <div className="text-left">
                  <div className="text-xs font-semibold text-[#191c1e]">Full Insurance</div>
                  <div className="text-[10px] text-[#76786c]">+₹500/day</div>
                </div>
              </label>

              <label className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-100 hover:border-primary/30 cursor-pointer transition-all select-none">
                <input
                  type="checkbox"
                  className="rounded border-[#c6c8ba] text-primary focus:ring-primary h-4 w-4"
                  checked={extraDriverSelected}
                  onChange={(e) => setExtraDriverSelected(e.target.checked)}
                />
                <div className="text-left">
                  <div className="text-xs font-semibold text-[#191c1e]">Extra Driver</div>
                  <div className="text-[10px] text-[#76786c]">+₹200/day</div>
                </div>
              </label>

              <label className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-100 hover:border-primary/30 cursor-pointer transition-all select-none">
                <input
                  type="checkbox"
                  className="rounded border-[#c6c8ba] text-primary focus:ring-primary h-4 w-4"
                  checked={childSeatSelected}
                  onChange={(e) => setChildSeatSelected(e.target.checked)}
                />
                <div className="text-left">
                  <div className="text-xs font-semibold text-[#191c1e]">Child Seat</div>
                  <div className="text-[10px] text-[#76786c]">+₹150/day</div>
                </div>
              </label>
            </div>
          </div>

          {/* Fare Summary Breakdown */}
          <div className="bg-primary/5 p-4 rounded-xl border border-primary/10 space-y-2 text-sm">
            <div className="flex justify-between font-medium text-[#45483d]">
              <span>Rental Duration:</span>
              <span className="text-[#191c1e] font-bold">{days} {days === 1 ? 'Day' : 'Days'}</span>
            </div>
            <div className="flex justify-between font-medium text-[#45483d]">
              <span>Base Vehicle Rate:</span>
              <span>₹{basePrice.toLocaleString('en-IN')}</span>
            </div>
            {addOnsPrice > 0 && (
              <div className="flex justify-between font-medium text-[#45483d]">
                <span>Add-ons Surcharge:</span>
                <span>₹{addOnsPrice.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between items-end pt-2 border-t border-primary/20 text-[#191c1e]">
              <span className="font-bold text-base">Grand Total (INR):</span>
              <span className="font-extrabold text-lg text-primary">
                ₹{totalPrice.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Buttons Row */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 h-11 border border-[#c6c8ba] text-[#191c1e] font-semibold text-sm rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 h-11 bg-primary text-on-primary font-bold text-sm rounded-lg shadow-lg shadow-primary/20 hover:bg-primary-hover active:scale-[0.98] transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            >
              {loading ? 'Confirming Reservation...' : 'Confirm Booking'}
              <span className="material-symbols-outlined text-[18px]">verified</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
