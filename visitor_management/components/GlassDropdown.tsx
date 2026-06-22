import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Option {
  label: string;
  value: string;
}

interface GlassDropdownProps {
  label?: string;
  selectedValue: string;
  onValueChange: (value: string) => void;
  options: Option[];
}

export default function GlassDropdown({ label, selectedValue, onValueChange, options }: GlassDropdownProps) {
  const [visible, setVisible] = useState(false);
  const selectedLabel = options.find(opt => opt.value === selectedValue)?.label || '';

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TouchableOpacity
        style={styles.dropdownButton}
        onPress={() => setVisible(true)}
        activeOpacity={0.8}
      >
        <Text style={styles.selectedText}>{selectedLabel || 'Select an option'}</Text>
        <Ionicons name="chevron-down" size={22} color="#f0f0f8" style={{ marginLeft: 8 }} />
      </TouchableOpacity>
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setVisible(false)} activeOpacity={1}>
          <View style={styles.dropdownGlass}>
            <FlatList
              data={options}
              keyExtractor={item => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.option}
                  onPress={() => {
                    onValueChange(item.value);
                    setVisible(false);
                  }}
                >
                  <Text style={styles.optionText}>{item.label}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 18 },
  label: { color: '#f0f0f8', fontSize: 16, fontWeight: '600', marginBottom: 6, marginTop: 10, letterSpacing: 0.2 },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'rgba(108,99,255,0.25)',
    paddingVertical: 14,
    paddingHorizontal: 18,
    shadowColor: '#6c63ff',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 32,
    elevation: 16,
  },
  selectedText: {
    color: '#f0f0f8',
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    letterSpacing: 0.3,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(20, 20, 40, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dropdownGlass: {
    width: '80%',
    maxHeight: 320,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: 'rgba(108,99,255,0.25)',
    paddingVertical: 8,
    paddingHorizontal: 0,
    shadowColor: '#6c63ff',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.25,
    shadowRadius: 40,
    elevation: 20,
    // For web: backdropFilter: 'blur(18px)',
  },
  option: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.10)',
  },
  optionText: {
    color: '#f0f0f8',
    fontSize: 17,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
});
