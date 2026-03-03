import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Location } from '../types';
import { FONT_FAMILY } from '../theme/fonts';

interface LocationCardProps {
  location: Location;
  onSelect: (locationId: string) => void;
  isSelected?: boolean;
}

export const LocationCard: React.FC<LocationCardProps> = ({
  location,
  onSelect,
  isSelected = false,
}) => {
  return (
    <TouchableOpacity
      style={[styles.card, isSelected && styles.selectedCard]}
      onPress={() => onSelect(location.id)}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <Text style={styles.name}>{location.name}</Text>
        <Text style={styles.address}>{location.address}</Text>
        <View style={styles.infoRow}>
          <Text style={styles.hours}>{location.workingHours}</Text>
        </View>
        <Text style={styles.phone}>{location.phone}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedCard: {
    borderColor: '#4CAF50',
    borderWidth: 2,
    backgroundColor: '#f1f8f4',
  },
  content: {
    flex: 1,
  },
  name: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  address: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  infoRow: {
    marginBottom: 8,
  },
  hours: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#666',
  },
  phone: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#4CAF50',
    marginTop: 4,
  },
});
