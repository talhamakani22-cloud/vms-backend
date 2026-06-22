import { Picker } from '@react-native-picker/picker';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface DropdownProps {
  label: string;
  selectedValue: string;
  onValueChange: (itemValue: string) => void;
  options: { label: string; value: string }[];
}

export default function Dropdown({ label, selectedValue, onValueChange, options }: DropdownProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.pickerWrapper}>
        <Picker
          selectedValue={selectedValue}
          onValueChange={onValueChange}
          style={styles.picker}
          dropdownIconColor="#f0f0f8"
        >
          {options.map(opt => (
            <Picker.Item key={opt.value} label={opt.label} value={opt.value} />
          ))}
        </Picker>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 18 },
  label: { color: '#f0f0f8', fontSize: 16, fontWeight: '600', marginBottom: 6, marginTop: 10, letterSpacing: 0.2 },
  pickerWrapper: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'rgba(108,99,255,0.25)',
    overflow: 'hidden',
    shadowColor: '#6c63ff',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 32,
    elevation: 16,
    marginBottom: 4,
    // For web: backdropFilter: 'blur(16px)',
  },
  picker: {
    color: '#f0f0f8',
    height: 52,
    fontSize: 18,
    fontWeight: '600',
    paddingHorizontal: 18,
    backgroundColor: 'transparent',
    letterSpacing: 0.3,
  },
});
