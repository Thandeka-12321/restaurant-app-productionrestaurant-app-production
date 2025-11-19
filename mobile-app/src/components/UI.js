import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS } from '../constants/theme.js';

export const Button = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  icon,
  style
}) => {
  const isSmall = size === 'sm';
  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';
  const isOutline = variant === 'outline';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        isPrimary && styles.buttonPrimary,
        isSecondary && styles.buttonSecondary,
        isOutline && styles.buttonOutline,
        isSmall && styles.buttonSmall,
        disabled && styles.buttonDisabled,
        style
      ]}
    >
      <View style={styles.buttonContent}>
        {icon && <Icon name={icon} size={isSmall ? 14 : 18} color={getButtonTextColor(variant, disabled)} />}
        <Text
          style={[
            styles.buttonText,
            isPrimary && styles.buttonTextPrimary,
            isSecondary && styles.buttonTextSecondary,
            isOutline && styles.buttonTextOutline,
            isSmall && styles.buttonTextSmall,
            disabled && styles.buttonTextDisabled
          ]}
        >
          {label}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const getButtonTextColor = (variant, disabled) => {
  if (disabled) return COLORS.textDisabled;
  if (variant === 'outline') return COLORS.primary;
  return COLORS.white;
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 50
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm
  },
  buttonPrimary: {
    backgroundColor: COLORS.primary
  },
  buttonSecondary: {
    backgroundColor: COLORS.secondary
  },
  buttonOutline: {
    borderWidth: 2,
    borderColor: COLORS.primary,
    backgroundColor: 'transparent'
  },
  buttonSmall: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    minHeight: 40
  },
  buttonDisabled: {
    opacity: 0.6
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600'
  },
  buttonTextPrimary: {
    color: COLORS.white
  },
  buttonTextSecondary: {
    color: COLORS.white
  },
  buttonTextOutline: {
    color: COLORS.primary
  },
  buttonTextSmall: {
    fontSize: 14
  },
  buttonTextDisabled: {
    color: COLORS.textDisabled
  }
});

export const TextField = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  editable = true,
  error,
  style,
  icon,
  rightIcon,
  onRightIconPress
}) => {
  return (
    <View style={styles.textFieldContainer}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.inputContainer, error && styles.inputContainerError]}>
        {icon && (
          <Icon name={icon} size={18} color={COLORS.gray} style={styles.leftIcon} />
        )}
        <input
          style={[styles.input, style]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          editable={editable}
        />
        {rightIcon && (
          <TouchableOpacity onPress={onRightIconPress} style={styles.rightIcon}>
            <Icon name={rightIcon} size={18} color={COLORS.primary} />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles2 = StyleSheet.create({
  textFieldContainer: {
    marginBottom: SPACING.md
  },
  label: {
    ...TYPOGRAPHY.button,
    color: COLORS.text,
    marginBottom: SPACING.sm
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.white,
    minHeight: 50
  },
  inputContainerError: {
    borderColor: COLORS.error
  },
  input: {
    flex: 1,
    paddingVertical: SPACING.sm,
    fontSize: 16,
    color: COLORS.text
  },
  leftIcon: {
    marginRight: SPACING.sm
  },
  rightIcon: {
    padding: SPACING.sm
  },
  errorText: {
    color: COLORS.error,
    fontSize: 12,
    marginTop: SPACING.xs
  }
});

export const Badge = ({ label, variant = 'primary', style }) => (
  <View style={[styles3.badge, styles3[`badge${variant.charAt(0).toUpperCase() + variant.slice(1)}`], style]}>
    <Text style={styles3.badgeText}>{label}</Text>
  </View>
);

const styles3 = StyleSheet.create({
  badge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.round,
    alignSelf: 'flex-start'
  },
  badgePrimary: {
    backgroundColor: COLORS.primary
  },
  badgeSecondary: {
    backgroundColor: COLORS.secondary
  },
  badgeSuccess: {
    backgroundColor: COLORS.success
  },
  badgeError: {
    backgroundColor: COLORS.error
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600'
  }
});
