import React, { useMemo } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { OnboardingStep, OnboardingWizard } from 'react-native-onboarding-wizard';

type DemoData = {
  name?: string;
  age?: string;
};

export default function App() {
  const steps = useMemo<OnboardingStep<DemoData>[]>(() => [
    {
      key: 'name',
      title: () => 'Step 1: Enter your name',
      render: ({ data, setData, errors }) => (
        <View style={styles.step}>
          <Text>Name</Text>
          <TextInput
            value={data.name ?? ''}
            onChangeText={(v) => setData({ name: v })}
            placeholder="e.g. Noah"
            style={[styles.input, errors.name && styles.inputError]}
          />
          {!!errors.name && <Text style={styles.error}>{errors.name}</Text>}
        </View>
      ),
      validate: (data) => {
        if (!data.name || data.name.trim().length < 2) {
          return { name: 'Please enter at least 2 characters.' };
        }
        return true;
      },
    },
    {
      key: 'age',
      title: () => 'Step 2: Enter your age',
      render: ({ data, setData, errors }) => (
        <View style={styles.step}>
          <Text>Age</Text>
          <TextInput
            value={data.age ?? ''}
            onChangeText={(v) => setData({ age: v })}
            placeholder="e.g. 29"
            keyboardType="numeric"
            style={[styles.input, errors.age && styles.inputError]}
          />
          {!!errors.age && <Text style={styles.error}>{errors.age}</Text>}
        </View>
      ),
      validate: (data) => {
        const n = Number(data.age);
        if (!data.age || Number.isNaN(n) || n <= 0) {
          return { age: 'Enter a valid positive number.' };
        }
        return true;
      },
    },
  ], []);

  return (
    <OnboardingWizard<DemoData>
      steps={steps}
      onFinish={(finalData) => {
        console.log('Finished onboarding with data:', finalData);
      }}
    />
  );
}

const styles = StyleSheet.create({
  step: {
    paddingVertical: 10,
    paddingHorizontal: 5,
    gap: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
  },
  inputError: {
    borderColor: '#ef4444',
  },
  error: {
    marginTop: 4,
    fontSize: 12,
    color: '#ef4444',
  },
});
