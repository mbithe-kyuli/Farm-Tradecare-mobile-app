import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as api from '@/services/api';

export type UserRole = 'farmer' | 'admin' | null;
export type FarmerStatus = 'pending' | 'certified' | 'declined';

export interface Farmer {
  id: string;
  name: string;
  farmSize: string;
  cropType: string;
  status: FarmerStatus;
}

interface FarmerContextType {
  role: UserRole;
  currentFarmerId: string | null;
  farmers: Farmer[];
  setRole: (role: UserRole) => void;
  setCurrentFarmerId: (id: string | null) => void;
  registerFarmer: (name: string, farmSize: string, cropType: string) => Promise<Farmer>;
  updateFarmerStatus: (id: string, status: FarmerStatus) => void;
  getFarmerById: (id: string) => Farmer | undefined;
  loadFarmers: () => Promise<void>;
}

const FarmerContext = createContext<FarmerContextType | undefined>(undefined);

// Only use AsyncStorage for UI preferences (role, currentFarmerId)
// Farmer data is now stored in backend via API
const ROLE_KEY = '@user_role';
const CURRENT_FARMER_KEY = '@current_farmer_id';

export function FarmerProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<UserRole>(null);
  const [currentFarmerId, setCurrentFarmerIdState] = useState<string | null>(null);
  const [farmers, setFarmers] = useState<Farmer[]>([]);

  // Load initial data
  useEffect(() => {
    loadFarmers();
    loadRole();
    loadCurrentFarmer();
  }, []);

  const loadFarmers = async () => {
    try {
      // Fetch all farmers from backend API
      const farmersData = await api.getAllFarmers();
      setFarmers(farmersData);
    } catch (error) {
      console.error('Error loading farmers from API:', error);
      // If API fails, set empty array (user should start backend server)
      // In production, you might want to show an error message
      setFarmers([]);
    }
  };

  const loadRole = async () => {
    try {
      const savedRole = await AsyncStorage.getItem(ROLE_KEY);
      if (savedRole) {
        setRoleState(savedRole as UserRole);
      }
    } catch (error) {
      console.error('Error loading role:', error);
    }
  };

  const loadCurrentFarmer = async () => {
    try {
      const savedId = await AsyncStorage.getItem(CURRENT_FARMER_KEY);
      if (savedId) {
        setCurrentFarmerIdState(savedId);
      }
    } catch (error) {
      console.error('Error loading current farmer:', error);
    }
  };

  const setRole = async (newRole: UserRole) => {
    setRoleState(newRole);
    try {
      if (newRole) {
        await AsyncStorage.setItem(ROLE_KEY, newRole);
      } else {
        await AsyncStorage.removeItem(ROLE_KEY);
      }
    } catch (error) {
      console.error('Error saving role:', error);
    }
  };

  const setCurrentFarmerId = async (id: string | null) => {
    setCurrentFarmerIdState(id);
    try {
      if (id) {
        await AsyncStorage.setItem(CURRENT_FARMER_KEY, id);
      } else {
        await AsyncStorage.removeItem(CURRENT_FARMER_KEY);
      }
    } catch (error) {
      console.error('Error saving current farmer:', error);
    }
  };

  const registerFarmer = async (
    name: string,
    farmSize: string,
    cropType: string
  ): Promise<Farmer> => {
    try {
      // Register farmer via API
      const newFarmer = await api.registerFarmer({ name, farmSize, cropType });
      
      // Update local state with the new farmer
      setFarmers([...farmers, newFarmer]);
      
      return newFarmer;
    } catch (error) {
      console.error('Error registering farmer:', error);
      throw error; // Re-throw to let the UI handle the error
    }
  };

  const updateFarmerStatus = async (id: string, status: FarmerStatus) => {
    try {
      // Update status via API
      const updatedFarmer = await api.updateFarmerStatus(id, status);
      
      // Update local state with the updated farmer
      setFarmers(farmers.map((farmer) =>
        farmer.id === id ? updatedFarmer : farmer
      ));
    } catch (error) {
      console.error('Error updating farmer status:', error);
      throw error; // Re-throw to let the UI handle the error
    }
  };

  const getFarmerById = (id: string): Farmer | undefined => {
    return farmers.find((farmer) => farmer.id === id);
  };

  return (
    <FarmerContext.Provider
      value={{
        role,
        currentFarmerId,
        farmers,
        setRole,
        setCurrentFarmerId,
        registerFarmer,
        updateFarmerStatus,
        getFarmerById,
        loadFarmers,
      }}
    >
      {children}
    </FarmerContext.Provider>
  );
}

export function useFarmer() {
  const context = useContext(FarmerContext);
  if (context === undefined) {
    throw new Error('useFarmer must be used within a FarmerProvider');
  }
  return context;
}
