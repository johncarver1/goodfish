import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useCartStore } from '../store/useCartStore';
import { formatPrice } from '../utils/formatPrice';
import { FONT_FAMILY } from '../theme/fonts';

interface CartSummaryProps {
  onCheckout: () => void;
}

export const CartSummary: React.FC<CartSummaryProps> = ({ onCheckout }) => {
  const { items, getTotalAmount, getItemCount } = useCartStore();
  const total = getTotalAmount();
  const itemCount = getItemCount();

  if (itemCount === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text style={styles.label}>Товаров: {itemCount}</Text>
          <Text style={styles.total}>Итого: {formatPrice(total)}</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.checkoutButton} onPress={onCheckout}>
        <Text style={styles.checkoutButtonText}>Оформить заказ</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  summary: {
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#666',
  },
  total: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    color: '#333',
  },
  checkoutButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  checkoutButtonText: {
    color: '#fff',
    fontFamily: FONT_FAMILY,
    fontSize: 16,
  },
});
