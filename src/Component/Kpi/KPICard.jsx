import React from 'react';
import { useNavigate } from 'react-router-dom';

const KpiCard = ({ title, value, subValue, icon: Icon, colorClass, linkTo }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (linkTo) {
      navigate(linkTo);
    }
  };

  return (
    <div 
      onClick={handleClick}
      className={`bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 cursor-pointer relative overflow-hidden group transform hover:-translate-y-1`}
    >
      <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-10 group-hover:scale-125 transition-transform duration-500 ${colorClass}`}></div>
      
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div>
          <h3 className="text-gray-500 text-sm font-medium mb-1">{title}</h3>
          <h2 className="text-3xl font-bold text-gray-800">{value}</h2>
        </div>
        <div className={`p-3 rounded-xl ${colorClass} bg-opacity-10 text-${colorClass.split('-')[1]}-600`}>
          <Icon size={24} />
        </div>
      </div>
      
      {subValue && (
        <div className="flex items-center text-sm relative z-10">
          <span className="text-gray-500">{subValue}</span>
        </div>
      )}
    </div>
  );
};

export default KpiCard;
