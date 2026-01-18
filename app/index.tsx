import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useFarmer } from '@/contexts/FarmerContext';

export default function LoginScreen() {
  const router = useRouter();
  const { setRole, setCurrentFarmerId } = useFarmer();

  const handleRoleSelect = (role: 'farmer' | 'admin') => {
    setRole(role);
    setCurrentFarmerId(null);
    
    if (role === 'admin') {
      router.push('/admin');
    } else {
      // Farmer can either register or check status
      router.push('/register');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Farm Tradecare</Text>
        <Text style={styles.subtitle}>Farmer Certification Portal</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.label}>Select your role to continue:</Text>

        <TouchableOpacity
          style={[styles.button, styles.farmerButton]}
          onPress={() => handleRoleSelect('farmer')}
        >
          <Text style={styles.buttonText}>👨‍🌾 I'm a Farmer</Text>
          <Text style={styles.buttonSubtext}>Register or check status</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.adminButton]}
          onPress={() => handleRoleSelect('admin')}
        >
          <Text style={styles.buttonText}>👨‍💼 I'm an Admin</Text>
          <Text style={styles.buttonSubtext}>Review and manage farmers</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Tradecare Africa Limited</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 20,
    justifyContent: 'space-between',
  },
  header: {
    marginTop: 80,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 40,
  },
  label: {
    fontSize: 18,
    color: '#333',
    marginBottom: 30,
    textAlign: 'center',
    fontWeight: '500',
  },
  button: {
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  farmerButton: {
    backgroundColor: '#4CAF50',
  },
  adminButton: {
    backgroundColor: '#2196F3',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  buttonSubtext: {
    color: '#FFF',
    fontSize: 14,
    opacity: 0.9,
  },
  footer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#999',
  },
});
