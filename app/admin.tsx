import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Alert,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFarmer, Farmer, FarmerStatus } from '@/contexts/FarmerContext';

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

export default function AdminScreen() {
  const router = useRouter();
  const { farmers, updateFarmerStatus, loadFarmers } = useFarmer();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFarmers();
    setRefreshing(false);
  };

  const handleStatusChange = (farmer: Farmer, newStatus: FarmerStatus) => {
    Alert.alert(
      'Confirm Status Change',
      `Change status of ${farmer.name} to ${STATUS_LABELS[newStatus]}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              await updateFarmerStatus(farmer.id, newStatus);
              Alert.alert('Success', `Status updated to ${STATUS_LABELS[newStatus]}`);
            } catch (error: any) {
              console.error('Error updating status:', error);
              Alert.alert(
                'Error',
                error.message || 'Failed to update status. Please check your connection.'
              );
            }
          },
        },
      ]
    );
  };

  const renderFarmerItem = ({ item }: { item: Farmer }) => (
    <View style={styles.farmerCard}>
      <View style={styles.cardHeader}>
        <View style={styles.farmerInfo}>
          <Text style={styles.farmerName}>{item.name}</Text>
          <Text style={styles.farmerId}>ID: {item.id}</Text>
        </View>
        <View
          style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] }]}
        >
          <Text style={styles.statusText}>{STATUS_LABELS[item.status]}</Text>
        </View>
      </View>

      <View style={styles.farmerDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Farm Size:</Text>
          <Text style={styles.detailValue}>{item.farmSize}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Crop Type:</Text>
          <Text style={styles.detailValue}>{item.cropType}</Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[
            styles.actionButton,
            styles.pendingButton,
            item.status === 'pending' && styles.actionButtonActive,
          ]}
          onPress={() => handleStatusChange(item, 'pending')}
        >
          <Text
            style={[
              styles.actionButtonText,
              item.status === 'pending' && styles.actionButtonTextActive,
            ]}
          >
            Pending
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            styles.certifiedButton,
            item.status === 'certified' && styles.actionButtonActive,
          ]}
          onPress={() => handleStatusChange(item, 'certified')}
        >
          <Text
            style={[
              styles.actionButtonText,
              item.status === 'certified' && styles.actionButtonTextActive,
            ]}
          >
            Certified
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            styles.declinedButton,
            item.status === 'declined' && styles.actionButtonActive,
          ]}
          onPress={() => handleStatusChange(item, 'declined')}
        >
          <Text
            style={[
              styles.actionButtonText,
              item.status === 'declined' && styles.actionButtonTextActive,
            ]}
          >
            Declined
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Admin Review</Text>
        <Text style={styles.subtitle}>
          Review and manage farmer certifications ({farmers.length} farmers)
        </Text>
      </View>

      {farmers.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No farmers registered yet</Text>
          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => router.push('/')}
          >
            <Text style={styles.linkButtonText}>← Back to Login</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={farmers}
          renderItem={renderFarmerItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListFooterComponent={
            <TouchableOpacity
              style={styles.footerButton}
              onPress={() => router.push('/')}
            >
              <Text style={styles.footerButtonText}>← Logout</Text>
            </TouchableOpacity>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    padding: 20,
    paddingTop: 40,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  listContent: {
    padding: 20,
    paddingBottom: 40,
  },
  farmerCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  farmerInfo: {
    flex: 1,
  },
  farmerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  farmerId: {
    fontSize: 12,
    color: '#999',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  farmerDetails: {
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F5F5F5',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F5F5F5',
  },
  actionButton: {
    flex: 1,
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#DDD',
  },
  pendingButton: {
    borderColor: '#FF9800',
  },
  certifiedButton: {
    borderColor: '#4CAF50',
  },
  declinedButton: {
    borderColor: '#F44336',
  },
  actionButtonActive: {
    backgroundColor: '#E3F2FD',
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  actionButtonTextActive: {
    color: '#2196F3',
    fontWeight: 'bold',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginBottom: 20,
  },
  linkButton: {
    padding: 12,
  },
  linkButtonText: {
    color: '#666',
    fontSize: 14,
  },
  footerButton: {
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  footerButtonText: {
    color: '#666',
    fontSize: 14,
  },
});
