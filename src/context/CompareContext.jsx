import { createContext, useContext, useState } from 'react';

const CompareContext = createContext(null);

export function CompareProvider({ children }) {
  const [selected, setSelected] = useState([]);

  const toggleVehicle = (vehicle) => {
    setSelected((prev) => {
      if (prev.some((v) => v.id === vehicle.id)) {
        return prev.filter((v) => v.id !== vehicle.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), vehicle];
      }
      return [...prev, vehicle];
    });
  };

  const removeVehicle = (id) => {
    setSelected((prev) => prev.filter((v) => v.id !== id));
  };

  const clearCompare = () => setSelected([]);

  const isSelected = (id) => selected.some((v) => v.id === id);

  return (
    <CompareContext.Provider value={{ selected, toggleVehicle, removeVehicle, clearCompare, isSelected }}>
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider');
  return ctx;
}
