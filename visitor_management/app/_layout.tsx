



import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import * as Speech from 'expo-speech';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { API_ENDPOINTS, getNetworkErrorMessage } from '../constants/api';
import MainTabs from './MainTabs';
import SignupScreen from './Signup';


export default function RootLayout() {
  useEffect(() => {
    Speech.speak('Welcome to the app');
  }, []);
  const [loggedIn, setLoggedIn] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [loginError, setLoginError] = useState('');



  // Call API for login
  const handleLogin = async () => {
    setLoginError('');
    if (!email || !password) {
      setLoginError('All fields are required.');
      return;
    }
    try {
      const response = await fetch(API_ENDPOINTS.authLogin, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Login failed');
      }
      // Extract first name from email (before @) or from response if available
      let firstName = '';
      try {
        const data = await response.json();
        if (data && data.name) {
          firstName = data.name.split(' ')[0];
        }
      } catch {
        // fallback to email
      }
      if (!firstName && email) {
        firstName = email.split('@')[0];
      }
      setLoggedIn(true);
      if (firstName) {
        Speech.speak(`Welcome ${firstName}`);
      } else {
        Speech.speak('Welcome');
      }
    } catch (err: unknown) {
      setLoginError(getNetworkErrorMessage(err, 'Login'));
    }
  };




  const handleLogout = () => setLoggedIn(false);
  if (loggedIn) {
    // Only render MainTabs when logged in, ensuring full unmount/remount
    return <>{loggedIn && <MainTabs onLogout={handleLogout} />}</>;
  }
  if (showSignup) {
    return <SignupScreen onBack={() => setShowSignup(false)} />;
  }

  return (
    <LinearGradient
      colors={["#0f0c29", "#302b63", "#24243e"]}
      style={styles.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Decorative background shapes */}
          <View style={[styles.bgShape, styles.shape1]} />
          <View style={[styles.bgShape, styles.shape2]} />
          <View style={[styles.bgShape, styles.shape3]} />
          <View style={styles.cardContainer}>
            {/* Header */}
            <View style={styles.header}>
              <LinearGradient
                colors={["#6c63ff", "#a78bfa"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.logoIcon}
              >
                <Ionicons name="cube" size={28} color="#fff" />
              </LinearGradient>
              <Text style={styles.title}>Welcome back</Text>
              <Text style={styles.subtitle}>Sign in to your account to continue</Text>
            </View>
            {/* Form */}
            <View style={styles.form}>
              {/* Email */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email address</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="mail"
                    size={17}
                    color="rgba(200, 200, 230, 0.4)"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={[
                      styles.input,
                      styles.inputWithIcon,
                      focusedField === 'email' && styles.inputFocus,
                    ]}
                    placeholder="you@example.com"
                    placeholderTextColor="rgba(200, 200, 230, 0.3)"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    returnKeyType="next"
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>
              </View>
              {/* Password */}
              <View style={styles.inputGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.inputLabel}>Password</Text>
                  <TouchableOpacity>
                    <Text style={styles.forgotLink}>Forgot password?</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="lock-closed"
                    size={17}
                    color="rgba(200, 200, 230, 0.4)"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={[
                      styles.input,
                      styles.inputWithIcon,
                      focusedField === 'password' && styles.inputFocus,
                    ]}
                    placeholder="Enter your password"
                    placeholderTextColor="rgba(200, 200, 230, 0.3)"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    returnKeyType="go"
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                  />
                  <TouchableOpacity
                    style={styles.togglePassword}
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off' : 'eye'}
                      size={17}
                      color="rgba(200, 200, 230, 0.4)"
                    />
                  </TouchableOpacity>
                </View>
              </View>
              {/* Sign In Button */}
              {loginError ? <Text style={{ color: 'red', marginBottom: 8 }}>{loginError}</Text> : null}
              <TouchableOpacity style={styles.gradientButton} onPress={handleLogin}>
                <LinearGradient
                  colors={["#6c63ff", "#a78bfa"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.gradientButtonInner}
                >
                  <View style={styles.buttonContent}>
                    <Text style={styles.buttonText}>Sign in</Text>
                    <Ionicons name="arrow-forward" size={18} color="#fff" style={styles.btnIcon} />
                  </View>
                </LinearGradient>
              </TouchableOpacity>
              {/* Sign Up Link */}
              <TouchableOpacity style={{ marginTop: 18, alignItems: 'center' }} onPress={() => setShowSignup(true)}>
                <Text style={{ color: '#a78bfa', fontWeight: '500', fontSize: 15 }}>
                  {`Don't have an account? `}
                  <Text style={{ textDecorationLine: 'underline', color: '#6c63ff', fontWeight: '700' }}>Sign Up</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  cardContainer: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 24,
    padding: 44,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.45,
        shadowRadius: 32,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  bgShape: {
    position: 'absolute',
    borderRadius: 999,
    opacity: 0.18,
  },
  shape1: {
    width: 420,
    height: 420,
    top: -120,
    left: -120,
    backgroundColor: '#6c63ff',
  },
  shape2: {
    width: 320,
    height: 320,
    bottom: -80,
    right: -80,
    backgroundColor: '#a78bfa',
  },
  shape3: {
    width: 200,
    height: 200,
    top: '50%',
    right: '15%',
    backgroundColor: '#38bdf8',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoIcon: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: '#6c63ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#6c63ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#f0f0f8',
    marginBottom: 8,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(200, 200, 230, 0.6)',
    marginBottom: 0,
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
    marginBottom: 0,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(210, 210, 240, 0.8)',
    letterSpacing: 0.01,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  inputWithIcon: {
    paddingLeft: 42,
    paddingRight: 44,
  },
  input: {
    flex: 1,
    height: 48,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#f0f0f8',
    fontSize: 14.5,
  },
  inputFocus: {
    borderColor: 'rgba(167, 139, 250, 0.7)',
    backgroundColor: 'rgba(255, 255, 255, 0.09)',
  },
  inputIcon: {
    position: 'absolute',
    left: 14,
    zIndex: 1,
  },
  togglePassword: {
    position: 'absolute',
    right: 12,
    padding: 4,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  forgotLink: {
    fontSize: 13,
    color: '#a78bfa',
    fontWeight: '500',
  },
  gradientButton: {
    marginTop: 24,
    borderRadius: 12,
    overflow: 'hidden',
  },
  gradientButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.02,
  },
  btnIcon: {
    marginLeft: 8,
  },
});
