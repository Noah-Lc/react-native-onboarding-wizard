import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { OnboardingStep, OnboardingWizard } from 'react-native-onboarding-wizard';

// ---------- Demo Data ----------
type DemoData = {
  name?: string;
  age?: string;
  color?: 'red' | 'blue' | 'green';
  wantsColor?: boolean;
};

// ---------- Small local UI helpers ----------
function Choice({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.choice,
        { borderColor: selected ? '#6a8eee' : '#ccc', backgroundColor: selected ? '#e0e7ff' : 'white' },
      ]}
    >
      <Text style={{ color: '#111' }}>{label}</Text>
    </TouchableOpacity>
  );
}

// Custom Header / Footer / Indicators / ErrorBanner to demonstrate `components` override
function CustomHeader({
  canGoBack,
  onBack,
  onReset,
  title,
}: {
  canGoBack: boolean;
  onBack: () => void;
  onReset: () => void;
  title?: string;
}) {
  return (
    <View style={styles.header}>
      {canGoBack ? (
        <TouchableOpacity onPress={onBack} accessibilityRole="button">
          <Text style={styles.headerBtnText}>Back</Text>
        </TouchableOpacity>
      ) : (
        <View style={{ width: 50 }} />
      )}
      <Text style={styles.headerTitle} numberOfLines={1}>
        {title ?? ''}
      </Text>
      <TouchableOpacity onPress={onReset} accessibilityRole="button">
        <Text style={styles.headerBtnText}>Reset</Text>
      </TouchableOpacity>
    </View>
  );
}

function CustomFooter({
  isLast,
  canNext,
  onNext,
  labels,
}: {
  isLast: boolean;
  canNext: boolean;
  onNext: () => void;
  labels: Required<{
    next: string;
    back: string;
    reset: string;
    skip: string;
    finish: string;
  }>;
}) {
  return (
    <View style={styles.footer}>
      <TouchableOpacity
        onPress={onNext}
        disabled={!canNext}
        style={[styles.primaryBtn, { opacity: canNext ? 1 : 0.6 }]}
        accessibilityRole="button"
      >
        <Text style={styles.primaryBtnText}>{isLast ? labels.finish : labels.next}</Text>
      </TouchableOpacity>
    </View>
  );
}

function CustomIndicators({
  index,
  count,
  clickable,
  goTo,
}: {
  index: number;
  count: number;
  clickable?: boolean;
  goTo?: (i: number) => void;
}) {
  return (
    <View style={styles.indicatorRow}>
      {Array.from({ length: count }).map((_, i) => {
        const active = i === index;
        const dot = <View key={i} style={[styles.indicator, active && styles.activeIndicator]} />;
        if (clickable && goTo) {
          return (
            <TouchableOpacity key={i} onPress={() => goTo(i)} accessibilityRole="button">
              {dot}
            </TouchableOpacity>
          );
        }
        return dot;
      })}
    </View>
  );
}

function CustomErrorBanner({ errors }: { errors: Record<string, string> }) {
  const msgs = Object.values(errors).filter(Boolean);
  if (!msgs.length) return null;
  return (
    <View style={styles.errorWrap} accessibilityRole="alert">
      {msgs.slice(0, 3).map((m, i) => (
        <Text key={i} style={styles.errorText}>
          • {m}
        </Text>
      ))}
      {msgs.length > 3 && <Text style={styles.errorText}>+ {msgs.length - 3} more…</Text>}
    </View>
  );
}

// ---------- Screen using ALL PARAMETERS ----------
export default function HomeScreen() {
  // Controlled mode
  const [form, setForm] = useState<DemoData>({
    name: '',
    age: '',
    wantsColor: true,
  });

  // Labels and i18n hook examples
  const labels = {
    next: 'Next',
    back: 'Back',
    reset: 'Reset',
    skip: 'Skip',
    finish: 'Finish',
  };
  const t = (key: string) => {
    // Simple demo translation hook; replace with your i18n
    const map: Record<string, string> = {
      next: 'Next',
      back: 'Back',
      reset: 'Reset',
      skip: 'Skip',
      finish: 'Finish',
    };
    return map[key] ?? key;
  };

  const theme = {
    colors: {
      primary: 'red',
      primaryText: '#ffffff',
      text: '#0f172a',
      muted: '#64748b',
      bg: '#ffffff',
      indicatorActive: 'red',
      indicatorInactive: '#cbd5e1',
      error: '#ef4444',
    },
    spacing: { xs: 6, sm: 8, md: 12, lg: 16 },
    radii: { sm: 8, md: 12, lg: 16 },
    typography: { title: 22, body: 16, button: 16 },
  };

  const steps = useMemo<OnboardingStep<DemoData>[]>(() => {
    return [
      {
        key: 'name',
        title: (_data) => `Step 1: Enter your name`,
        render: ({ data, setData, errors }) => (
          <View style={{ gap: 8 }}>
            <Text>Your name</Text>
            <TextInput
              value={data.name ?? ''}
              onChangeText={(v) => setData({ name: v })}
              placeholder="e.g. Noah"
              style={[styles.input, errors.name && styles.inputError]}
            />
            {!!errors.name && <Text style={styles.errorInline}>{errors.name}</Text>}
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
          <View style={{ gap: 8 }}>
            <Text>Age</Text>
            <TextInput
              value={data.age ?? ''}
              onChangeText={(v) => setData({ age: v })}
              placeholder="e.g. 29"
              keyboardType="numeric"
              style={[styles.input, errors.age && styles.inputError]}
            />
            {!!errors.age && <Text style={styles.errorInline}>{errors.age}</Text>}
            <View style={{ marginTop: 8, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
             
            </View>
          </View>
        ),
        validate: (data) => {
          const n = Number(data.age);
          if (!data.age || Number.isNaN(n) || n <= 0) return { age: 'Enter a valid positive number.' };
          return true;
        },
        // Async guard before moving on (e.g., server check)
        beforeNext: async (data) => {
          await new Promise((r) => setTimeout(r, 350));
          if (Number(data.age) === 13) {
            throw new Error('Age 13 is restricted in this demo.');
          }
        },
      },
      {
        key: 'color',
        title: (_data) => `Step 3: Pick your favorite color`,
        include: () => true, // conditional step
        render: ({ data, setData, errors }) => (
          <View style={{ gap: 12 }}>
            <Text>Favorite color</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Choice label="Red" selected={data.color === 'red'} onPress={() => setData({ color: 'red' })} />
              <Choice label="Blue" selected={data.color === 'blue'} onPress={() => setData({ color: 'blue' })} />
              <Choice label="Green" selected={data.color === 'green'} onPress={() => setData({ color: 'green' })} />
            </View>
            {!!errors.color && <Text style={styles.errorInline}>{errors.color}</Text>}
          </View>
        ),
        validate: (data) => (!!data.color ? true : { color: 'Pick a color to continue.' }),
      },
    ];
  }, [form.wantsColor]);

  return (
    <OnboardingWizard<DemoData>
      // Steps
      steps={steps}

      // Controlled mode
      value={form}
      onChange={(next) => setForm(next)}

      // Initials + lifecycle
      initialData={{ name: '', age: '' }}
      initialStep={0}
      onStepChange={(i) => console.log('step change:', i)}
      onFinish={(finalData) => console.log('Finished with:', finalData)}
      onEvent={(name, payload) => console.log('event:', name, payload)}

      // UX flags
      disableNextUntilValid={true}
      allowSwipe={true}
      keyboardAware={true}
      autoFocusErrors={true}

      // i18n
      labels={labels}
      t={t}

      // Theming + component overrides
      theme={theme}
      components={{
        Header: CustomHeader,
        ErrorBanner: CustomErrorBanner,
        Footer: CustomFooter,
      }}

      // Indicators
      showIndicators={true}
      clickableIndicators={true}

      // Persistence (AsyncStorage). Persist both data and step.
      storageKey="demo.onboarding"
      persistStrategy="data+step"
      storage={{
        getItem: (k) => AsyncStorage.getItem(k),
        setItem: (k, v) => AsyncStorage.setItem(k, v),
        removeItem: (k) => AsyncStorage.removeItem(k),
      }}

      // Transitions + performance
      transition="slide"            // 'slide' | 'fade' | 'none'
      transitionDuration={240}
      lazy={false}
    />
  );
}

// ---------- Styles ----------
const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 12,
  },
  inputError: {
    borderColor: '#ef4444',
  },
  choice: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    justifyContent: 'space-between',
  },
  headerTitle: { fontSize: 18, fontWeight: '600', maxWidth: '60%' },
  headerBtnText: { color: '#111', fontWeight: '600' },

  footer: { paddingHorizontal: 16, paddingBottom: 12, width: '100%' },
  primaryBtn: {
    backgroundColor: '#6a8eee',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryBtnText: { color: 'white', fontSize: 16, fontWeight: '600' },

  indicatorRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 12 },
  indicator: { width: 10, height: 10, borderRadius: 7.5, backgroundColor: 'grey', marginHorizontal: 3 },
  activeIndicator: { backgroundColor: 'red', width: 10, height: 10, borderRadius: 7.5 },

  errorWrap: {
    backgroundColor: '#fee2e2',
    borderColor: '#fecaca',
    borderWidth: 1,
    padding: 10,
    borderRadius: 10,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  errorText: { color: '#991b1b' },
  errorInline: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 16,
    color: '#ef4444',
  },
});
