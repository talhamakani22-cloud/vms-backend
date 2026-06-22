import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';


export default function EntrySelectionScreen() {
  // Removed NewVisitorFormScreen logic since the file was deleted
  return (
    <LinearGradient
      colors={["#0f0c29", "#302b63", "#151718"]}
      style={styles.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.1, y: 1 }}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Choose Entry Type</Text>
          <Text style={styles.subtitle}>Select an option to continue</Text>
        </View>
        <View style={styles.options}>
          <TouchableOpacity style={styles.optionButton} onPress={() => setShowNewVisitorForm(true)}>
            <Ionicons name="person-add" size={24} color="#f0f0f8" />
            <Text style={styles.optionText}>New Visitor</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.optionButton}>
            <Ionicons name="people" size={24} color="#f0f0f8" />
            <Text style={styles.optionText}>Service Staff Entry</Text>
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 32 },
  title: { fontSize: 28, fontWeight: '700', color: '#f0f0f8', marginBottom: 8 },
  subtitle: { fontSize: 14, color: 'rgba(200, 200, 230, 0.6)' },
  options: { width: '100%', gap: 20 },
  optionButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 16, padding: 20, marginBottom: 16 },
  optionText: { marginLeft: 16, fontSize: 18, color: '#f0f0f8', fontWeight: '600' },
});
