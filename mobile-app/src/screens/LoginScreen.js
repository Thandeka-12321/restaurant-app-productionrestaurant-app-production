import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ImageBackground
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import useAuthStore from '../store/authStore.js';
import { validateEmail } from '../utils/validation.js';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS } from '../constants/theme.js';
import { Container, Spacer } from './Layout.js';
import { Button, TextField } from './UI.js';

export const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('Password123!');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const { login } = useAuthStore();

  const validateForm = () => {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
    } catch (error) {
      const errorMessage = error.message || 'Login failed. Please try again.';
      Alert.alert('Login Failed', errorMessage);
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
            <Icon name="utensils" size={64} color={COLORS.primary} />
            <Text style={styles.title}>Restaurant</Text>
            <Text style={styles.subtitle}>Order Delicious Food</Text>
          </View>

          <Spacer height={SPACING.xl} />

          {/* Form */}
          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            keyboardType="email-address"
            icon="envelope"
            error={errors.email}
          />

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

          <Spacer height={SPACING.lg} />

          {/* Login Button */}
          <Button
            label={loading ? 'Logging in...' : 'Login'}
            onPress={handleLogin}
            disabled={loading}
            icon="sign-in-alt"
          />

          <Spacer height={SPACING.md} />

          {/* Register Link */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.registerLink}>Sign up here</Text>
            </TouchableOpacity>
          </View>

          <Spacer height={SPACING.xl} />

          {/* Demo Credentials */}
          <View style={styles.demoCard}>
            <Icon name="info-circle" size={16} color={COLORS.info} />
            <Text style={styles.demoText}>Demo: demo@example.com / Password123!</Text>
          </View>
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
    ...TYPOGRAPHY.h1,
    color: COLORS.primary,
    marginTop: SPACING.md
  },
  subtitle: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textLight,
    marginTop: SPACING.sm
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
  registerLink: {
    ...TYPOGRAPHY.body,
    color: COLORS.primary,
    fontWeight: '600'
  },
  demoCard: {
    backgroundColor: COLORS.info,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm
  },
  demoText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.white,
    flex: 1
  }
});

export default LoginScreen;
