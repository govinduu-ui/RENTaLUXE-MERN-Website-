import React from 'react';
import { Car } from '../types.ts';

interface VehicleCardProps {
  key?: any;
  car: Car;
  onReserve: (car: Car) => void;
}

export default function VehicleCard({ car, onReserve }: VehicleCardProps) {
  return (
    <div className="bg-white border border-[#eceef0] rounded-xl shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col group">
      
      {/* Aspect 3:2 Car Image Container */}
      <div className="relative aspect-[3/2] overflow-hidden bg-slate-100">
        <img
          src={car.imageUrl}
          alt={car.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Category Badge */}
        <span className="absolute top-3 left-3 bg-white/90 backdrop-blur text-primary text-xs font-bold px-3 py-1 rounded-full shadow-sm">
          {car.type}
        </span>

        {/* Availability Overlay/Badge */}
        {!car.available && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-[1px]">
            <span className="bg-[#ba1a1a] text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-md">
              Currently Rented
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex-grow flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-headline text-lg font-bold text-[#191c1e] group-hover:text-primary transition-colors">
              {car.name}
            </h3>
          </div>

          {/* Core Specs Quick Row */}
          <div className="flex gap-4 mb-4 text-xs font-semibold text-[#76786c]">
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px] select-none">settings</span>
              <span>{car.transmission}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px] select-none">local_gas_station</span>
              <span>{car.fuel}</span>
            </div>
          </div>

          {/* Specs List */}
          <div className="flex flex-wrap gap-1.5 mb-5">
            {car.specs.slice(0, 3).map((spec, i) => (
              <span
                key={i}
                className="bg-slate-50 text-[10px] font-medium text-[#45483d] px-2 py-0.5 rounded border border-slate-100"
              >
                {spec}
              </span>
            ))}
            {car.specs.length > 3 && (
              <span className="bg-slate-50 text-[10px] font-medium text-primary px-2 py-0.5 rounded border border-slate-100">
                +{car.specs.length - 3} more
              </span>
            )}
          </div>
        </div>

        {/* Pricing & Reservation Row */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div>
            <span className="text-xs text-[#76786c]">Per day rate</span>
            <div className="text-lg font-extrabold text-[#191c1e]">
              ₹{car.price.toLocaleString('en-IN')}{' '}
              <span className="text-xs font-normal text-[#76786c]">INR</span>
            </div>
          </div>

          <button
            onClick={() => onReserve(car)}
            disabled={!car.available}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all duration-200 flex items-center gap-1 cursor-pointer select-none
              ${car.available 
                ? 'bg-primary text-on-primary hover:bg-primary-hover active:scale-[0.97] shadow-sm'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
              }`}
          >
            {car.available ? 'Reserve Now' : 'Unavailable'}
            {car.available && <span className="material-symbols-outlined text-[14px]">arrow_forward</span>}
          </button>
        </div>
      </div>

    </div>
  );
}
