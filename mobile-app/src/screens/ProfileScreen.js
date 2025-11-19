import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { useFocusEffect } from '@react-navigation/native';
import useAuthStore from '../store/authStore.js';
import { authAPI } from '../services/apiClient.js';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS } from '../constants/theme.js';
import { Container, Card, Spacer } from './Layout.js';
import { Button } from './UI.js';
import { SpecialStatusBanner } from './SpecialBadge.js';

export const ProfileScreen = () => {
  const { user, logout } = useAuthStore();
  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Refresh profile on focus
  useFocusEffect(
    React.useCallback(() => {
      fetchProfile();
    }, [])
  );

  const fetchProfile = async () => {
    try {
      const response = await authAPI.getProfile();
      setProfile(response.data.user);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProfile();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
        }
      }
    ]);
  };

  if (!profile) {
    return (
      <Container>
        <Text style={{ textAlign: 'center', marginTop: SPACING.xl }}>Loading...</Text>
      </Container>
    );
  }

  return (
    <Container padding={false}>
      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Icon name="user-circle" size={80} color={COLORS.primary} />
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.email}>{profile.email}</Text>
        </View>

        <View style={styles.content}>
          {/* Special Status */}
          <SpecialStatusBanner
            isSpecial={profile.specialStatus}
            totalOrders={profile.totalOrders}
          />

          {/* Stats */}
          <View style={styles.statsGrid}>
            <Card style={styles.statCard}>
              <Icon name="shopping-bag" size={24} color={COLORS.primary} />
              <Text style={styles.statValue}>{profile.totalOrders}</Text>
              <Text style={styles.statLabel}>Delivered Orders</Text>
            </Card>
            <Card style={styles.statCard}>
              <Icon name="map-marker-alt" size={24} color={COLORS.primary} />
              <Text style={styles.statValue}>{profile.addresses?.length || 0}</Text>
              <Text style={styles.statLabel}>Addresses</Text>
            </Card>
          </View>

          {/* Addresses Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Delivery Addresses</Text>
              <TouchableOpacity>
                <Icon name="plus" size={20} color={COLORS.primary} />
              </TouchableOpacity>
            </View>

            {profile.addresses && profile.addresses.length > 0 ? (
              profile.addresses.map((address, index) => (
                <Card key={index} style={styles.addressCard}>
                  <View style={styles.addressHeader}>
                    <Text style={styles.addressLabel}>{address.label}</Text>
                    {address.isDefault && (
                      <Badge label="Default" variant="primary" />
                    )}
                  </View>
                  <Text style={styles.addressText}>
                    {address.street}
                  </Text>
                  <Text style={styles.addressText}>
                    {address.city}, {address.postalCode}
                  </Text>
                </Card>
              ))
            ) : (
              <Text style={styles.emptyText}>No addresses saved yet</Text>
            )}
          </View>

          <Spacer height={SPACING.xl} />

          {/* Logout Button */}
          <Button
            label="Logout"
            onPress={handleLogout}
            variant="outline"
            icon="sign-out-alt"
          />

          <Spacer height={SPACING.md} />
        </View>
      </ScrollView>
    </Container>
  );
};

const Badge = ({ label, variant }) => (
  <View style={[badgeStyles.badge, badgeStyles[`badge${variant.charAt(0).toUpperCase() + variant.slice(1)}`]]}>
    <Text style={badgeStyles.text}>{label}</Text>
  </View>
);

const badgeStyles = StyleSheet.create({
  badge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.round,
    alignSelf: 'flex-start'
  },
  badgePrimary: {
    backgroundColor: COLORS.primary
  },
  text: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '600'
  }
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    borderBottomLeftRadius: BORDER_RADIUS.lg,
    borderBottomRightRadius: BORDER_RADIUS.lg
  },
  name: {
    ...TYPOGRAPHY.h3,
    color: COLORS.white,
    marginTop: SPACING.md
  },
  email: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.white,
    opacity: 0.9,
    marginTop: SPACING.xs
  },
  content: {
    padding: SPACING.md
  },
  statsGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.lg
  },
  statValue: {
    ...TYPOGRAPHY.h2,
    color: COLORS.primary,
    marginTop: SPACING.sm
  },
  statLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textLight,
    marginTop: SPACING.xs,
    textAlign: 'center'
  },
  section: {
    marginBottom: SPACING.lg
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md
  },
  sectionTitle: {
    ...TYPOGRAPHY.h5,
    color: COLORS.text
  },
  addressCard: {
    marginBottom: SPACING.md
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm
  },
  addressLabel: {
    ...TYPOGRAPHY.button,
    color: COLORS.text
  },
  addressText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textLight,
    marginVertical: SPACING.xs
  },
  emptyText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textDisabled,
    textAlign: 'center',
    marginVertical: SPACING.lg
  }
});

export default ProfileScreen;
