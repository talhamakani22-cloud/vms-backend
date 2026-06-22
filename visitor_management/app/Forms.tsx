
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import NewVisitorForm from './NewVisitorForm';

export default function FormsScreen({ navigation }: any) {
  const [showNewVisitorForm, setShowNewVisitorForm] = React.useState(false);
  return (
    <LinearGradient
      colors={["#0f0c29", "#302b63", "#24243e"]}
      style={styles.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.container}>
            <Text style={styles.title}>Select Entry Type</Text>
            <View style={styles.options}>
              <TouchableOpacity
                style={styles.optionButton}
                onPress={() => setShowNewVisitorForm(true)}
              >
                <Ionicons name="person-add" size={28} color="#f0f0f8" />
                <Text style={styles.optionText}>New Entry</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.optionButton}>
                <Ionicons name="people" size={28} color="#f0f0f8" />
                <Text style={styles.optionText}>Staff Services</Text>
              </TouchableOpacity>
            </View>
            {/* Removed top right back button as requested */}
          </View>
          {showNewVisitorForm && (
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(20,20,40,0.7)', justifyContent: 'center', alignItems: 'center', zIndex: 10 }}>
              <View style={{ width: '100%', height: '100%', backgroundColor: 'rgba(40,38,72,0.98)', borderRadius: 0, flex: 1 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center', padding: 8 }}>
                  <TouchableOpacity style={[styles.backButton, { marginLeft: 0, marginTop: 0 }]} onPress={() => setShowNewVisitorForm(false)}>
                    <Text style={styles.backText}>Back</Text>
                  </TouchableOpacity>
                </View>
                <NewVisitorForm />
              </View>
            </View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 26, fontWeight: '700', color: '#f0f0f8', marginBottom: 32 },
  options: { width: '100%', gap: 20 },
  optionButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 16, padding: 24, marginBottom: 16, justifyContent: 'center' },
  optionText: { marginLeft: 16, fontSize: 18, color: '#f0f0f8', fontWeight: '600' },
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

});
