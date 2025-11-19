import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import useAuthStore from '../store/authStore.js';
import { validatePassword, validateEmail } from '../utils/validation.js';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS, PASSWORD_REQUIREMENTS } from '../constants/theme.js';
import { Container, Spacer } from './Layout.js';
import { Button, TextField } from './UI.js';

export const RegisterScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const { register } = useAuthStore();

  const passwordValidation = validatePassword(password);

  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (!passwordValidation.isValid) {
      newErrors.password = 'Password does not meet requirements';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm password';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password);
      Alert.alert('Success', 'Account created successfully!');
    } catch (error) {
      const errorMessage = error.message || 'Registration failed. Please try again.';
      Alert.alert('Registration Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView style={styles.container}>
        <Container>
          {/* Header */}
          <View style={styles.header}>
            <Icon name="utensils" size={48} color={COLORS.primary} />
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Sign up to place your first order</Text>
          </View>

          <Spacer height={SPACING.lg} />

          {/* Form */}
          <TextField
            label="Full Name"
            value={name}
            onChangeText={setName}
            placeholder="John Doe"
            icon="user"
            error={errors.name}
          />

          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="john@example.com"
            keyboardType="email-address"
            icon="envelope"
            error={errors.email}
          />

          <View>
            <TextField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry={!showPassword}
              icon="lock"
              rightIcon={showPassword ? 'eye-slash' : 'eye'}
              onRightIconPress={() => setShowPassword(!showPassword)}
              error={errors.password}
            />

            {/* Password Requirements */}
            {password && (
              <View style={styles.requirements}>
                {passwordValidation.requirements.map((req, index) => (
                  <View key={index} style={styles.requirementItem}>
                    <Icon
                      name={req.met ? 'check-circle' : 'times-circle'}
                      size={14}
                      color={req.met ? COLORS.success : COLORS.error}
                    />
                    <Text style={[styles.requirementText, { color: req.met ? COLORS.success : COLORS.error }]}>
                      {req.label}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          <TextField
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="••••••••"
            secureTextEntry={!showConfirmPassword}
            icon="lock"
            rightIcon={showConfirmPassword ? 'eye-slash' : 'eye'}
            onRightIconPress={() => setShowConfirmPassword(!showConfirmPassword)}
            error={errors.confirmPassword}
          />

          <Spacer height={SPACING.lg} />

          {/* Register Button */}
          <Button
            label={loading ? 'Creating Account...' : 'Create Account'}
            onPress={handleRegister}
            disabled={loading}
            icon="user-plus"
          />

          <Spacer height={SPACING.md} />

          {/* Login Link */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Login here</Text>
            </TouchableOpacity>
          </View>

          <Spacer height={SPACING.xl} />
        </Container>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background
  },
  header: {
    alignItems: 'center',
    marginTop: SPACING.xl
  },
  title: {
    ...TYPOGRAPHY.h2,
    color: COLORS.primary,
    marginTop: SPACING.md
  },
  subtitle: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textLight,
    marginTop: SPACING.sm
  },
  requirements: {
    backgroundColor: COLORS.lightGray,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.sm,
    marginBottom: SPACING.md
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.xs,
    gap: SPACING.sm
  },
  requirementText: {
    fontSize: 12,
    fontWeight: '500'
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center'
  },
  footerText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textLight
  },
  loginLink: {
    ...TYPOGRAPHY.body,
    color: COLORS.primary,
    fontWeight: '600'
  }
});

export default RegisterScreen;
