# Quick Mobile App Test via Expo Snack

**No installation needed!** Test the mobile app on your phone in 2 minutes.

## Steps:

1. **Go to**: https://snack.expo.dev

2. **Paste this code** into the editor:

```javascript
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';

const COLORS = {
  primary: '#FF6B35',
  background: '#f5f5f5',
  white: '#fff',
  success: '#4CAF50',
  danger: '#f44336'
};

const SPACING = { sm: 8, md: 16, lg: 24 };

// Forgot Password Screen
function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState('email');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleForgotPassword = async () => {
    setLoading(true);
    setMessage('✅ Email sent! Check inbox for reset link.');
    setTimeout(() => {
      setStep('token');
      setLoading(false);
    }, 1000);
  };

  const handleResetPassword = async () => {
    if (!token || !password) {
      setMessage('❌ Please fill all fields');
      return;
    }
    setLoading(true);
    setMessage('✅ Password reset successful! Redirecting...');
    setTimeout(() => {
      Alert.alert('Success', 'Password reset! Login with new password.');
      setLoading(false);
    }, 1500);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🔐 Reset Password</Text>

      {step === 'email' && (
        <>
          <Text style={styles.subtitle}>Enter your email</Text>
          <TextInput
            style={styles.input}
            placeholder="user@example.com"
            value={email}
            onChangeText={setEmail}
            editable={!loading}
          />
          <TouchableOpacity
            style={[styles.button, { backgroundColor: COLORS.primary }]}
            onPress={handleForgotPassword}
            disabled={loading}
          >
            <Text style={styles.buttonText}>Send Reset Email</Text>
          </TouchableOpacity>
        </>
      )}

      {step === 'token' && (
        <>
          <Text style={styles.subtitle}>Enter reset token from email</Text>
          <TextInput
            style={styles.input}
            placeholder="Reset Token"
            value={token}
            onChangeText={setToken}
            editable={!loading}
          />
          <TextInput
            style={styles.input}
            placeholder="New Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!loading}
          />
          <TouchableOpacity
            style={[styles.button, { backgroundColor: COLORS.primary }]}
            onPress={handleResetPassword}
            disabled={loading}
          >
            <Text style={styles.buttonText}>Reset Password</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: '#ccc' }]}
            onPress={() => setStep('email')}
          >
            <Text style={styles.buttonText}>Back</Text>
          </TouchableOpacity>
        </>
      )}

      {message && <Text style={styles.message}>{message}</Text>}
    </ScrollView>
  );
}

// Order Detail Screen
function OrderDetailScreen() {
  const order = {
    id: '507f1f77bcf86cd799439011',
    status: 'ready_for_collection',
    total: 45.99,
    paymentOnDelivery: true,
    items: [
      { name: 'Burger Deluxe', quantity: 2, price: 12.99 },
      { name: 'Fries', quantity: 1, price: 5.99 }
    ],
    address: { street: '123 Main St', city: 'Springfield', zip: '12345' }
  };

  const isReady = order.status === 'ready_for_collection' || order.status === 'ready';

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>📦 Order Details</Text>

      {/* Order ID & Status */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Order #{order.id.substring(0, 8)}</Text>
        <View style={[styles.badge, { backgroundColor: isReady ? COLORS.success : '#FFA500' }]}>
          <Text style={styles.badgeText}>{isReady ? '✅ Ready for Collection' : 'Preparing'}</Text>
        </View>
      </View>

      {/* Ready Alert */}
      {isReady && (
        <View style={[styles.card, { backgroundColor: '#E8F5E9', borderLeftWidth: 4, borderLeftColor: COLORS.success }]}>
          <Text style={[styles.cardTitle, { color: COLORS.success }]}>✅ Your order is ready!</Text>
          <Text style={{ color: COLORS.success, marginTop: SPACING.sm }}>Please come to the restaurant to collect.</Text>
        </View>
      )}

      {/* Items */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Items ({order.items.length})</Text>
        {order.items.map((item, idx) => (
          <View key={idx} style={styles.itemRow}>
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemQty}>x{item.quantity}</Text>
            <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
          </View>
        ))}
      </View>

      {/* Totals */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Order Total</Text>
        <View style={styles.totalRow}>
          <Text>Subtotal</Text>
          <Text style={{ fontWeight: 'bold' }}>${order.total.toFixed(2)}</Text>
        </View>
      </View>

      {/* Payment */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Payment</Text>
        {order.paymentOnDelivery ? (
          <View>
            <Text style={{ fontWeight: 'bold', color: COLORS.primary }}>💳 Pay on Delivery</Text>
            <Text style={{ color: '#666', marginTop: SPACING.sm }}>Amount: ${order.total.toFixed(2)}</Text>
          </View>
        ) : (
          <Text style={{ color: COLORS.success }}>✅ Payment Processed</Text>
        )}
      </View>

      {/* Address */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Delivery Address</Text>
        <Text>{order.address.street}, {order.address.city} {order.address.zip}</Text>
      </View>
    </ScrollView>
  );
}

// Main App
export default function App() {
  const [screen, setScreen] = useState('orders');

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Restaurant App</Text>
      </View>

      {/* Content */}
      {screen === 'orders' ? <OrderDetailScreen /> : <ForgotPasswordScreen />}

      {/* Bottom Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, screen === 'orders' && styles.activeTab]}
          onPress={() => setScreen('orders')}
        >
          <Text style={screen === 'orders' ? styles.activeTabText : styles.tabText}>📦 Orders</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, screen === 'reset' && styles.activeTab]}
          onPress={() => setScreen('reset')}
        >
          <Text style={screen === 'reset' ? styles.activeTabText : styles.tabText}>🔐 Reset</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 40,
    paddingBottom: SPACING.lg,
    alignItems: 'center'
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: 'bold'
  },
  container: {
    padding: SPACING.lg,
    paddingBottom: 100
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.lg,
    textAlign: 'center'
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: SPACING.md,
    textAlign: 'center'
  },
  input: {
    backgroundColor: COLORS.white,
    borderRadius: 8,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 8,
    padding: SPACING.md,
    marginBottom: SPACING.md
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.sm
  },
  badge: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginTop: SPACING.sm
  },
  badgeText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 14
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  itemName: {
    flex: 1,
    fontSize: 14
  },
  itemQty: {
    fontSize: 14,
    color: '#999',
    marginRight: SPACING.md
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: 'bold'
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm
  },
  message: {
    marginTop: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    color: COLORS.success,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  button: {
    padding: SPACING.md,
    borderRadius: 8,
    marginBottom: SPACING.md,
    alignItems: 'center'
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 16
  },
  tabs: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: '#ddd'
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent'
  },
  activeTab: {
    borderBottomColor: COLORS.primary
  },
  tabText: {
    fontSize: 14,
    color: '#999'
  },
  activeTabText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: 'bold'
  }
});
```

3. **On your phone:**
   - Open **Expo Go**
   - Scan the QR code shown in the Snack editor (top-right corner)
   - App will load instantly on your phone

4. **Test these features:**
   - ✅ Tap **Orders** tab to see order with "ready for collection" alert
   - ✅ Tap **Reset** tab to test password reset 2-step flow
   - ✅ Check UI fits phone screen properly
   - ✅ See COD payment badge and green alerts

## Notes:
- This is a **demo with mock data** (no real backend calls)
- The actual app will connect to your backend API (mongodb, auth, email)
- Real app has full menu, cart, checkout, and profile screens
- All production code is in `c:\projects\restaurant-app-production\mobile-app\`

---

**Ready to deploy?** After testing, we can:
1. Build APK for Android phone install
2. Deploy to App Store
3. Or continue with Expo hosting (no app store needed)
