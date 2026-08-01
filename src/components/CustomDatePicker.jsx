import React from 'react';
import { CalendarDays } from 'lucide-react';

const CustomDatePicker = ({ value, onChange }) => {
  return (
    <div className="relative flex items-center group w-full">
      <CalendarDays size={16} className="absolute left-2 text-white/80 group-hover:text-white transition-colors pointer-events-none z-10" />
      <input 
        type="date" 
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onClick={(e) => { try { e.target.showPicker() } catch(err) {} }}
        style={{ colorScheme: 'dark' }}
        className="w-full bg-[#1f375b] border border-[#1f375b] rounded py-1 pl-8 pr-2 text-sm outline-none focus:ring-1 focus:ring-white/20 text-white cursor-pointer font-medium
        [&::-webkit-calendar-picker-indicator]:opacity-0 
        [&::-webkit-calendar-picker-indicator]:absolute 
        [&::-webkit-calendar-picker-indicator]:w-full
        [&::-webkit-calendar-picker-indicator]:cursor-pointer"
      />
    </div>
  );
};

export default CustomDatePicker;
