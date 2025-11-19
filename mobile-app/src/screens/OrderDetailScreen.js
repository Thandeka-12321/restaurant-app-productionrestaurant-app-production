import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { Card, Container } from '../components/Layout';
import { COLORS, SPACING, TYPOGRAPHY, ORDER_STATUS } from '../constants/theme';
import apiClient from '../services/apiClient';

export default function OrderDetailScreen({ route, navigation }) {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchOrder = async () => {
    try {
      setError('');
      const res = await apiClient.get(`/orders/${orderId}`);
      if (res.data.success) {
        setOrder(res.data.order);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching order');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    // Poll every 10 seconds for status updates
    const interval = setInterval(fetchOrder, 10000);
    return () => clearInterval(interval);
  }, [orderId]);

  const getStatusColor = (status) => {
    const statusMap = {
      pending: '#FFA500',
      confirmed: '#2196F3',
      preparing: '#FF9800',
      ready_for_collection: '#4CAF50',
      ready: '#4CAF50',
      out_for_delivery: '#2196F3',
      delivered: '#4CAF50',
      cancelled: '#f44336'
    };
    return statusMap[status] || '#999';
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Pending',
      confirmed: 'Confirmed',
      preparing: 'Preparing',
      ready_for_collection: '✅ Ready for Collection',
      ready: '✅ Ready',
      out_for_delivery: 'Out for Delivery',
      delivered: '✅ Delivered',
      cancelled: 'Cancelled'
    };
    return labels[status] || status;
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Order not found</Text>
      </View>
    );
  }

  const isReadyForCollection = order.status === 'ready_for_collection' || order.status === 'ready' || order.readyForCollection;
  const isPaymentOnDelivery = order.paymentOnDelivery || order.payment?.method === 'cash' || order.payment?.method === 'card_on_delivery';

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchOrder(); }} />}
    >
      <Container>
        {/* Order ID and Status */}
        <Card style={styles.statusCard}>
          <Text style={styles.orderId}>Order #{order._id?.substring(0, 8) || order.id?.substring(0, 8)}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
            <Text style={styles.statusText}>{getStatusLabel(order.status)}</Text>
          </View>
        </Card>

        {/* Ready for Collection Alert */}
        {isReadyForCollection && (
          <Card style={[styles.alertCard, { borderLeftColor: '#4CAF50' }]}>
            <Text style={styles.alertTitle}>✅ Your order is ready!</Text>
            <Text style={styles.alertText}>Please come to the restaurant to collect your order.</Text>
          </Card>
        )}

        {/* Items */}
        <Card>
          <Text style={styles.sectionTitle}>Items ({order.items?.length || 0})</Text>
          {order.items?.map((item, idx) => (
            <View key={idx} style={styles.itemRow}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemQty}>x {item.quantity}</Text>
              <Text style={styles.itemPrice}>${item.price?.toFixed(2) || '0.00'}</Text>
            </View>
          ))}
        </Card>

        {/* Totals */}
        <Card>
          <Text style={styles.sectionTitle}>Order Total</Text>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>${order.subtotal?.toFixed(2) || order.total?.toFixed(2) || '0.00'}</Text>
          </View>
          {order.tax > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Tax</Text>
              <Text style={styles.totalValue}>${order.tax?.toFixed(2) || '0.00'}</Text>
            </View>
          )}
          {order.deliveryFee > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Delivery</Text>
              <Text style={styles.totalValue}>${order.deliveryFee?.toFixed(2) || '0.00'}</Text>
            </View>
          )}
          <View style={[styles.totalRow, styles.grandTotal]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.grandTotalValue}>${order.total?.toFixed(2) || '0.00'}</Text>
          </View>
        </Card>

        {/* Payment Info */}
        <Card>
          <Text style={styles.sectionTitle}>Payment</Text>
          {isPaymentOnDelivery ? (
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentLabel}>💳 Pay on Delivery</Text>
              <Text style={styles.paymentNote}>Amount: ${order.total?.toFixed(2) || '0.00'}</Text>
            </View>
          ) : (
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentLabel}>✅ Payment Processed</Text>
              <Text style={styles.paymentNote}>Your order has been paid</Text>
            </View>
          )}
        </Card>

        {/* Delivery Address */}
        {order.address && (
          <Card>
            <Text style={styles.sectionTitle}>Delivery Address</Text>
            <Text style={styles.addressText}>
              {order.address.street}, {order.address.city} {order.address.postalCode}
            </Text>
            {order.address.instructions && (
              <Text style={styles.instructionsText}>Notes: {order.address.instructions}</Text>
            )}
          </Card>
        )}

        {/* Timing */}
        <Card>
          <Text style={styles.sectionTitle}>Timing</Text>
          <View style={styles.timingRow}>
            <Text style={styles.timingLabel}>Ordered:</Text>
            <Text style={styles.timingValue}>{new Date(order.createdAt).toLocaleString()}</Text>
          </View>
          {order.estimatedDelivery && (
            <View style={styles.timingRow}>
              <Text style={styles.timingLabel}>Estimated Delivery:</Text>
              <Text style={styles.timingValue}>{new Date(order.estimatedDelivery).toLocaleString()}</Text>
            </View>
          )}
          {order.actualDelivery && (
            <View style={styles.timingRow}>
              <Text style={styles.timingLabel}>Delivered:</Text>
              <Text style={styles.timingValue}>{new Date(order.actualDelivery).toLocaleString()}</Text>
            </View>
          )}
        </Card>
      </Container>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#f5f5f5',
    paddingVertical: SPACING.lg
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5'
  },
  statusCard: {
    backgroundColor: '#fff',
    marginBottom: SPACING.lg,
    alignItems: 'center'
  },
  orderId: {
    ...TYPOGRAPHY.h2,
    marginBottom: SPACING.sm,
    color: COLORS.primary
  },
  statusBadge: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: 20,
    marginTop: SPACING.sm
  },
  statusText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14
  },
  alertCard: {
    backgroundColor: '#E8F5E9',
    borderLeftWidth: 4,
    marginBottom: SPACING.lg
  },
  alertTitle: {
    ...TYPOGRAPHY.h3,
    color: '#2E7D32',
    marginBottom: SPACING.sm
  },
  alertText: {
    ...TYPOGRAPHY.body,
    color: '#2E7D32'
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    marginBottom: SPACING.md,
    color: COLORS.primary
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  itemName: {
    ...TYPOGRAPHY.body,
    flex: 1
  },
  itemQty: {
    ...TYPOGRAPHY.body,
    color: '#999',
    marginRight: SPACING.md
  },
  itemPrice: {
    ...TYPOGRAPHY.body,
    fontWeight: 'bold'
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm
  },
  totalLabel: {
    ...TYPOGRAPHY.body,
    color: '#666'
  },
  totalValue: {
    ...TYPOGRAPHY.body,
    fontWeight: '600'
  },
  grandTotal: {
    paddingTopMarginTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    marginTop: SPACING.md
  },
  grandTotalValue: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primary,
    fontWeight: 'bold'
  },
  paymentInfo: {
    backgroundColor: '#f0f0f0',
    padding: SPACING.md,
    borderRadius: 8
  },
  paymentLabel: {
    ...TYPOGRAPHY.body,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.sm
  },
  paymentNote: {
    ...TYPOGRAPHY.caption,
    color: '#666'
  },
  addressText: {
    ...TYPOGRAPHY.body,
    color: '#333',
    marginBottom: SPACING.sm
  },
  instructionsText: {
    ...TYPOGRAPHY.caption,
    color: '#999',
    fontStyle: 'italic',
    marginTop: SPACING.sm
  },
  timingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  timingLabel: {
    ...TYPOGRAPHY.body,
    color: '#666'
  },
  timingValue: {
    ...TYPOGRAPHY.body,
    fontWeight: '500'
  },
  errorText: {
    ...TYPOGRAPHY.body,
    color: '#f44336'
  }
});
