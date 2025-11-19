import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme.js';

export const SpecialBadge = ({ show = false, style }) => {
  const scaleAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (show) {
      Animated.sequence([
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          speed: 8
        }),
        Animated.delay(4000),
        Animated.spring(scaleAnim, {
          toValue: 0,
          useNativeDriver: true
        })
      ]).start();
    }
  }, [show, scaleAnim]);

  if (!show) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ scale: scaleAnim }]
        },
        style
      ]}
    >
      <Icon name="star" size={20} color={COLORS.secondary} />
      <Text style={styles.text}>Special Customer!</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.primaryLight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    gap: SPACING.sm,
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.secondary
  },
  text: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700'
  }
});

export const SpecialStatusBanner = ({ isSpecial, totalOrders }) => {
  if (!isSpecial) {
    return (
      <View style={styles2.container}>
        <View style={styles2.progressContainer}>
          <Text style={styles2.label}>Loyalty Progress</Text>
          <View style={styles2.progressBar}>
            <View
              style={[
                styles2.progressFill,
                {
                  width: `${Math.min((totalOrders / 5) * 100, 100)}%`
                }
              ]}
            />
          </View>
          <Text style={styles2.progressText}>
            {totalOrders} of 5 delivered orders • {5 - totalOrders} away from ⭐ status
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles2.specialContainer}>
      <Icon name="star" size={24} color={COLORS.secondary} />
      <View style={styles2.specialContent}>
        <Text style={styles2.specialTitle}>⭐ Special Customer</Text>
        <Text style={styles2.specialDesc}>Enjoy exclusive rewards and perks!</Text>
      </View>
    </View>
  );
};

const styles2 = StyleSheet.create({
  container: {
    backgroundColor: COLORS.lightGray,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md
  },
  progressContainer: {
    gap: SPACING.sm
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: BORDER_RADIUS.round,
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary
  },
  progressText: {
    fontSize: 12,
    color: COLORS.textLight
  },
  specialContainer: {
    backgroundColor: COLORS.secondary,
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
    gap: SPACING.md
  },
  specialContent: {
    flex: 1
  },
  specialTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: SPACING.xs
  },
  specialDesc: {
    fontSize: 12,
    color: COLORS.white,
    opacity: 0.9
  }
});
