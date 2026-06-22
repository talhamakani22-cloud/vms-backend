import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';


export default function SignupScreen({ onBack }: any) {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [signupError, setSignupError] = useState('');

  return (
    <LinearGradient
      colors={["#0f0c29", "#302b63", "#24243e"]}
      style={styles.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <View style={{ position: 'absolute', top: 24, right: 24, zIndex: 20 }}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Sign Up</Text>
        <Text style={styles.label}>Email</Text>
        <TextInput style={styles.input} placeholder="Enter your email" value={form.email} onChangeText={v => setForm(f => ({ ...f, email: v }))} />
        <Text style={styles.label}>Username</Text>
        <TextInput style={styles.input} placeholder="Enter your username" value={form.username} onChangeText={v => setForm(f => ({ ...f, username: v }))} />
        <Text style={styles.label}>Password</Text>
        <TextInput style={styles.input} placeholder="Enter your password" value={form.password} secureTextEntry onChangeText={v => setForm(f => ({ ...f, password: v }))} />
        <Text style={styles.label}>Confirm Password</Text>
        <TextInput style={styles.input} placeholder="Re-enter your password" value={form.confirmPassword} secureTextEntry onChangeText={v => setForm(f => ({ ...f, confirmPassword: v }))} />
        {signupError ? <Text style={{ color: 'red', marginBottom: 8 }}>{signupError}</Text> : null}
        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            setSignupError('');
            if (!form.email || !form.username || !form.password || !form.confirmPassword) {
              setSignupError('All fields are required.');
              return;
            }
            if (form.password !== form.confirmPassword) {
              setSignupError('Passwords do not match.');
              return;
            }
            // ...submit logic here...
            alert('Signup successful!');
          }}
        >
          <Text style={styles.buttonText}>Sign Up</Text>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flexGrow: 1, padding: 24, paddingTop: 40 },
  title: { fontSize: 24, fontWeight: '700', color: '#f0f0f8', marginBottom: 16 },
  input: { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 14, color: '#f0f0f8', fontSize: 16, marginBottom: 12 },
  label: { color: '#f0f0f8', fontSize: 15, fontWeight: '500', marginBottom: 4, marginTop: 8 },
  backButton: {
    backgroundColor: '#23214a',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginBottom: 8,
  },
  backText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  button: { backgroundColor: '#6c63ff', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 16 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
