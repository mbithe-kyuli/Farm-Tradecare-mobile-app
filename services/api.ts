import { Platform } from 'react-native';
import { Farmer, FarmerStatus } from '@/contexts/FarmerContext';

// API Base URL configuration for Expo Go
// For Android emulator: use 10.0.2.2 to access localhost
// For iOS simulator: localhost works fine
// For physical devices: You MUST use your computer's IP address (not localhost!)
//   To find your IP: Windows (ipconfig) or Mac/Linux (ifconfig)
//   Look for IPv4 Address in your active network adapter
//   Example: 'http://192.168.1.100:3000/api'
const getApiBaseUrl = () => {
  if (__DEV__) {
    // Development mode
    if (Platform.OS === 'android') {
      // Android emulator - uses 10.0.2.2 to access host machine's localhost
      return 'http://10.0.2.2:3000/api';
    } else if (Platform.OS === 'ios') {
      // iOS simulator - localhost works directly
      // For physical iOS device via Expo Go, you need your computer's IP
      // TODO: Replace 'localhost' with your computer's IP address for physical devices
      // Example: return 'http://192.168.1.100:3000/api';
      return 'http://localhost:3000/api';
    } else {
      // Web or other platforms
      return 'http://localhost:3000/api';
    }
  } else {
    // Production - replace with your production API URL
    return 'https://your-api-domain.com/api';
  }
};

// IMPORTANT: For Expo Go on physical devices, you need your computer's IP address
// Your computer's IP: 192.168.100.20 (found via ipconfig)
// Option 1: Use your IP directly (works for physical devices via Expo Go)
const API_BASE_URL = 'http://192.168.100.20:3000/api';

// Option 2: Use platform detection (works for emulators/simulators)
// const API_BASE_URL = getApiBaseUrl();

export interface RegisterFarmerData {
  name: string;
  farmSize: string;
  cropType: string;
}

export interface UpdateStatusData {
  status: FarmerStatus;
}

/**
 * Register a new farmer
 * POST /api/farmers
 */
export const registerFarmer = async (data: RegisterFarmerData): Promise<Farmer> => {
  try {
    const response = await fetch(`${API_BASE_URL}/farmers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const farmer: Farmer = await response.json();
    return farmer;
  } catch (error) {
    console.error('API Error - registerFarmer:', error);
    throw error;
  }
};

/**
 * Get all farmers (admin)
 * GET /api/farmers
 */
export const getAllFarmers = async (): Promise<Farmer[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/farmers`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const farmers: Farmer[] = await response.json();
    return farmers;
  } catch (error) {
    console.error('API Error - getAllFarmers:', error);
    throw error;
  }
};

/**
 * Update farmer status (admin)
 * PATCH /api/farmers/:id/status
 */
export const updateFarmerStatus = async (
  id: string,
  status: FarmerStatus
): Promise<Farmer> => {
  try {
    const response = await fetch(`${API_BASE_URL}/farmers/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const farmer: Farmer = await response.json();
    return farmer;
  } catch (error) {
    console.error('API Error - updateFarmerStatus:', error);
    throw error;
  }
};

/**
 * Get farmer status by ID
 * GET /api/farmers/:id/status
 */
export const getFarmerStatus = async (id: string): Promise<Farmer> => {
  try {
    const response = await fetch(`${API_BASE_URL}/farmers/${id}/status`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const farmer: Farmer = await response.json();
    return farmer;
  } catch (error) {
    console.error('API Error - getFarmerStatus:', error);
    throw error;
  }
};

/**
 * Test API connection
 */
export const testApiConnection = async (): Promise<boolean> => {
  try {
    const baseUrl = API_BASE_URL.replace('/api', '');
    const response = await fetch(`${baseUrl}/`, {
      method: 'GET',
    });
    return response.ok;
  } catch (error) {
    console.error('API Connection Test Failed:', error);
    return false;
  }
};
