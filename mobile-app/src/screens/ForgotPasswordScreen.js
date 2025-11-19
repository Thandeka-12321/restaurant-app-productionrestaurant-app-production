import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { Button, TextField } from '../components/UI';
import { validateEmail } from '../utils/validation';
import { COLORS, SPACING, TYPOGRAPHY } from '../constants/theme';
import apiClient from '../services/apiClient';

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [token, setToken] = useState('');
  const [step, setStep] = useState('email'); // 'email' | 'token' | 'reset'
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleForgotPassword = async () => {
    setError('');
    setMessage('');
    if (!validateEmail(email)) {
      setError('Please enter a valid email');
      return;
    }
    setLoading(true);
    try {
      const res = await apiClient.post('/auth/forgot-password', { email });
      setMessage('Reset email sent! Check your inbox for the reset link.');
      setStep('token');
    } catch (err) {
      setError(err.response?.data?.message || 'Error sending reset email');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setError('');
    setMessage('');
    if (!token.trim()) {
      setError('Please enter the reset token');
      return;
    }
    if (!password || !confirmPassword) {
      setError('Please fill in both password fields');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      const res = await apiClient.post('/auth/reset-password', { token, password });
      setMessage('Password reset successfully! Redirecting to login...');
      setTimeout(() => navigation.replace('LoginScreen'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error resetting password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Reset Password</Text>

      {step === 'email' && (
        <>
          <Text style={styles.subtitle}>Enter your email to receive a reset link</Text>
          <TextField
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            editable={!loading}
            keyboardType="email-address"
          />
          <Button
            title={loading ? 'Sending...' : 'Send Reset Email'}
            onPress={handleForgotPassword}
            disabled={loading}
          />
          <Button
            title="Back to Login"
            variant="outline"
            onPress={() => navigation.goBack()}
          />
        </>
      )}

      {step === 'token' && (
        <>
          <Text style={styles.subtitle}>Enter the reset token from your email</Text>
          <TextField
            placeholder="Reset Token"
            value={token}
            onChangeText={setToken}
            editable={!loading}
          />
          <TextField
            placeholder="New Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!loading}
          />
          <TextField
            placeholder="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            editable={!loading}
          />
          <Button
            title={loading ? 'Resetting...' : 'Reset Password'}
            onPress={handleResetPassword}
            disabled={loading}
          />
          <Button
            title="Back"
            variant="outline"
            onPress={() => setStep('email')}
          />
        </>
      )}

      {error && <Text style={styles.error}>{error}</Text>}
      {message && <Text style={styles.success}>{message}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: SPACING.lg,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center'
  },
  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.primary,
    marginBottom: SPACING.lg,
    textAlign: 'center'
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: '#666',
    marginBottom: SPACING.md,
    textAlign: 'center'
  },
  error: {
    ...TYPOGRAPHY.body,
    color: '#f44336',
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: '#ffebee',
    borderRadius: 8
  },
  success: {
    ...TYPOGRAPHY.body,
    color: '#4caf50',
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: '#e8f5e9',
    borderRadius: 8
  }
});
