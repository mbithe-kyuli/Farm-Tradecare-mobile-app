import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFarmer, FarmerStatus } from '@/contexts/FarmerContext';
import * as api from '@/services/api';

const STATUS_COLORS: Record<FarmerStatus, string> = {
  pending: '#FF9800',
  certified: '#4CAF50',
  declined: '#F44336',
};

const STATUS_LABELS: Record<FarmerStatus, string> = {
  pending: 'Pending',
  certified: 'Certified',
  declined: 'Declined',
};

export default function DashboardScreen() {
  const router = useRouter();
  const { currentFarmerId, farmers, getFarmerById, setCurrentFarmerId, loadFarmers } = useFarmer();
  const [farmerId, setFarmerId] = useState(currentFarmerId || '');
  const [farmer, setFarmer] = useState(getFarmerById(farmerId) || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (farmerId && farmers.length > 0) {
      const foundFarmer = getFarmerById(farmerId);
      setFarmer(foundFarmer || null);
    }
  }, [farmerId, farmers]);

  const handleCheckStatus = async () => {
    if (!farmerId.trim()) {
      Alert.alert('Error', 'Please enter a farmer ID');
      return;
    }

    const trimmedId = farmerId.trim();
    
    // First try to find in local state
    let foundFarmer = getFarmerById(trimmedId);
    
    if (!foundFarmer) {
      // If not found locally, fetch from API
      setLoading(true);
      try {
        foundFarmer = await api.getFarmerStatus(trimmedId);
        setFarmer(foundFarmer);
        setCurrentFarmerId(foundFarmer.id);
        // Refresh farmers list to include this one
        await loadFarmers();
      } catch (error: any) {
        console.error('Error fetching farmer status:', error);
        Alert.alert(
          'Error',
          error.message?.includes('404') || error.message?.includes('Not found')
            ? 'No farmer found with this ID'
            : 'Failed to fetch farmer status. Please check your connection.'
        );
        setFarmer(null);
      } finally {
        setLoading(false);
      }
    } else {
      // Found in local state
      setFarmer(foundFarmer);
      setCurrentFarmerId(foundFarmer.id);
    }
  };

  const handleLogout = () => {
    setCurrentFarmerId(null);
    router.push('/');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Farmer Status Dashboard</Text>
          <Text style={styles.subtitle}>Check your certification status</Text>
        </View>

        <View style={styles.searchSection}>
          <Text style={styles.label}>Farmer ID:</Text>
          <View style={styles.searchRow}>
            <TextInput
              style={styles.input}
              placeholder="Enter your farmer ID"
              value={farmerId}
              onChangeText={setFarmerId}
              placeholderTextColor="#999"
            />
            <TouchableOpacity
              style={[styles.searchButton, loading && styles.searchButtonDisabled]}
              onPress={handleCheckStatus}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.searchButtonText}>Check</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {farmer ? (
          <View style={styles.detailsCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Farmer Details</Text>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: STATUS_COLORS[farmer.status] },
                ]}
              >
                <Text style={styles.statusText}>{STATUS_LABELS[farmer.status]}</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>ID:</Text>
              <Text style={styles.detailValue}>{farmer.id}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Name:</Text>
              <Text style={styles.detailValue}>{farmer.name}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Farm Size:</Text>
              <Text style={styles.detailValue}>{farmer.farmSize}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Crop Type:</Text>
              <Text style={styles.detailValue}>{farmer.cropType}</Text>
            </View>

            <View style={styles.statusMessage}>
              {farmer.status === 'pending' && (
                <Text style={styles.messageText}>
                  ⏳ Your application is under review. Please check back later.
                </Text>
              )}
              {farmer.status === 'certified' && (
                <Text style={[styles.messageText, styles.successMessage]}>
                  ✅ Congratulations! Your farm has been certified.
                </Text>
              )}
              {farmer.status === 'declined' && (
                <Text style={[styles.messageText, styles.errorMessage]}>
                  ❌ Your application has been declined. Please contact support for more information.
                </Text>
              )}
            </View>
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              {farmerId ? 'No farmer found with this ID' : 'Enter a farmer ID to check status'}
            </Text>
          </View>
        )}

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/register')}
          >
            <Text style={styles.actionButtonText}>Register New Farmer</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.linkButton} onPress={handleLogout}>
            <Text style={styles.linkButtonText}>← Back to Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    padding: 20,
    paddingTop: 40,
  },
  header: {
    marginBottom: 30,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  searchSection: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
  },
  searchButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    minWidth: 80,
    alignItems: 'center',
  },
  searchButtonDisabled: {
    opacity: 0.6,
  },
  searchButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  detailsCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  detailLabel: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  statusMessage: {
    marginTop: 15,
    padding: 15,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  messageText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  successMessage: {
    color: '#4CAF50',
  },
  errorMessage: {
    color: '#F44336',
  },
  emptyState: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  actions: {
    marginTop: 10,
  },
  actionButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  actionButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  linkButton: {
    padding: 12,
    alignItems: 'center',
  },
  linkButtonText: {
    color: '#666',
    fontSize: 14,
  },
});
