import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  View,
} from 'react-native';

import DefaultFooter from './components/DefaultFooter';
import DefaultHeader from './components/DefaultHeader';
import DefaultIndicators from './components/DefaultIndicators';
import ErrorBanner from './components/ErrorBanner';

import type {
  OnboardingData,
  OnboardingStep,
  OnboardingWizardProps,
} from './types';

import { fadeTransition, slideTransition } from './utils/animations';
import { memoryStorage, persist, restore } from './utils/storage';
import { normalizeValidation } from './utils/validation';

const getWindowWidth = () => Dimensions.get('window').width;

export default function OnboardingWizard<TData extends OnboardingData = OnboardingData>({
  steps,
  initialData,
  value,
  onChange,
  initialStep = 0,
  onStepChange,
  onFinish,
  onEvent,
  labels,
  t,
  disableNextUntilValid = true,
  allowSwipe = false,
  keyboardAware = true,
  autoFocusErrors = true,
  components,
  showIndicators = true,
  clickableIndicators = false,
  storageKey,
  persistStrategy = 'none',
  storage = memoryStorage,
  transition = 'none',
  transitionDuration = 220,
  lazy = false,
}: OnboardingWizardProps<TData>) {
  // Keep width responsive to orientation changes
  const [screenWidth, setScreenWidth] = useState(getWindowWidth());
  useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ window }) => {
      setScreenWidth(window.width);
    });
    return () => {
      // RN >= 0.65 returns an event subscription with remove()
      // @ts-ignore
      if (typeof sub?.remove === 'function') sub.remove();
    };
  }, []);

  const [index, setIndex] = useState(initialStep);
  const [internal, setInternal] = useState<TData>({ ...(initialData as TData) } as TData);
  const data = (value as TData) ?? internal;

  const setData = useCallback((patch: Partial<TData>) => {
    const next = { ...data, ...patch };
    if (onChange) onChange(next);
    else setInternal(next);
  }, [data, onChange]);

  const listRef = useRef<FlatList<OnboardingStep<TData>>>(null);

  const derivedSteps = useMemo(
    () => steps.filter((s) => (s.include ? s.include(data) : true)),
    [steps, data]
  );

  useEffect(() => {
    if (index >= derivedSteps.length) {
      setIndex(Math.max(derivedSteps.length - 1, 0));
    }
  }, [derivedSteps.length, index]);

  // persistence
  useEffect(() => {
    if (!storageKey || persistStrategy === 'none') return;
    (async () => {
      const payload = await restore<{ data: TData; index?: number }>(storage, storageKey);
      if (payload) {
        if (onChange) onChange(payload.data);
        else setInternal(payload.data);
        if (persistStrategy === 'data+step' && typeof payload.index === 'number') {
          setIndex(Math.min(Math.max(payload.index, 0), Math.max(derivedSteps.length - 1, 0)));
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!storageKey || persistStrategy === 'none') return;
    const payload: any = { data };
    if (persistStrategy === 'data+step') payload.index = index;
    persist(storage, storageKey, payload);
  }, [data, index, storageKey, persistStrategy, storage]);

  const current = derivedSteps[index];
  const currentCanSkip = !!current?.canSkip; // NEW: skip flag

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const canNext = useMemo(() => {
    if (!current) return false;
    if (currentCanSkip) return true; // NEW: skippable → always enabled
    if (!current.validate) return true;

    const res = current.validate(data);
    if (typeof (res as any).then === 'function') {
      // async validators cannot be used synchronously
      return !disableNextUntilValid;
    }
    const norm = (res as any) as boolean | Record<string, string>;
    if (typeof norm === 'boolean') return norm || !disableNextUntilValid;
    return Object.keys(norm).length === 0 || !disableNextUntilValid;
  }, [current, currentCanSkip, data, disableNextUntilValid]);

  // transitions
  // For "slide", move the wrapper LEFT (negative translateX) so next page comes from right
  const animX = useRef(new Animated.Value(-initialStep * screenWidth)).current;
  const animOpacity = useRef(new Animated.Value(1)).current;

  // Keep the animated offset in sync when width or index changes (transform mode)
  useEffect(() => {
    if (transition === 'slide' && !allowSwipe) {
      animX.setValue(-index * screenWidth);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screenWidth, index, transition, allowSwipe]);

  const scrollTo = (i: number, animated = false) => {
    listRef.current?.scrollToOffset({ offset: i * screenWidth, animated });
  };

  const animateTo = (i: number) => {
    if (transition === 'slide') {
      if (allowSwipe) {
        // When swiping is allowed, animate FlatList scroll instead of transform
        scrollTo(i, true);
        return;
      }
      slideTransition(animX, -i * screenWidth, transitionDuration);
      return;
    } else if (transition === 'fade') {
      const half = Math.max(120, transitionDuration / 2);
      fadeTransition(animOpacity, 0, half);
      setTimeout(() => {
        scrollTo(i, false);
        fadeTransition(animOpacity, 1, half);
      }, half);
      return;
    }
    // No transition → just jump
    scrollTo(i, false);
  };

  const goTo = (i: number) => {
    const clamped = Math.min(Math.max(i, 0), derivedSteps.length - 1);
    animateTo(clamped);
    setIndex(clamped);
    onStepChange?.(clamped);
  };

  const next = async () => {
    Keyboard.dismiss();
    if (!current) return;

    onEvent?.('onboarding_step', { stepKey: current.key, index, skipped: currentCanSkip });

    // Only validate + run beforeNext when NOT skipping
    if (!currentCanSkip) {
      if (current.validate) {
        const res = await normalizeValidation(current.validate(data));
        setErrors(res.errors);
        if (!res.valid) {
          if (autoFocusErrors) {
            // consumer can focus their own first error input via refs
          }
          return;
        }
      } else {
        setErrors({});
      }

      if (current.beforeNext) {
        try {
          setIsLoading(true);
          await current.beforeNext(data);
        } catch (e) {
          setIsLoading(false);
          setErrors((prev) => ({
            ...prev,
            __global: e instanceof Error ? e.message : 'Step failed',
          }));
          return;
        } finally {
          setIsLoading(false);
        }
      }
    }

    const isLast = index === derivedSteps.length - 1;
    if (isLast) {
      onEvent?.('onboarding_finish', { steps: derivedSteps.length });
      onFinish(data);
      return;
    }
    goTo(index + 1);
  };

  const back = () => {
    if (index <= 0) return;
    goTo(index - 1);
  };

  const reset = () => {
    if (value) onChange?.({} as TData);
    else setInternal({} as TData);
    setErrors({});
    goTo(0);
    onEvent?.('onboarding_reset');
  };

  const renderTitle = () => {
    if (!current?.title) return '';
    return typeof current.title === 'function' ? current.title(data) : current.title;
  };

  const renderItem = ({ item, index: i }: { item: OnboardingStep<TData>; index: number }) => {
    if (lazy && i !== index) return <View style={{ width: screenWidth }} />;
    return (
      <View style={{ width: screenWidth, paddingHorizontal: 16 }}>
        {item.render({
          data,
          setData,
          errors: i === index ? errors : {},
          next,
          back,
          goTo,
        })}
      </View>
    );
  };

  const onSwipeMomentumEnd = (e: any) => {
    const x = e?.nativeEvent?.contentOffset?.x ?? 0;
    const i = Math.round(x / screenWidth);
    if (i !== index) {
      setIndex(i);
      onStepChange?.(i);
    }
  };

  const l = {
    next: labels?.next ?? (t ? t('next') : 'Next'),
    back: labels?.back ?? (t ? t('back') : 'Back'),
    reset: labels?.reset ?? (t ? t('reset') : 'Reset'),
    skip: labels?.skip ?? (t ? t('skip') : 'Skip'),
    finish: labels?.finish ?? (t ? t('finish') : 'Finish'),
  };

  const Header = (components?.Header) ?? DefaultHeader;
  const Footer = (components?.Footer) ?? DefaultFooter;
  const Indicators = (components?.Indicators) ?? DefaultIndicators;
  const ErrorView = (components?.ErrorBanner) ?? ErrorBanner;

  const headerTitle = renderTitle();
  const isLast = index === derivedSteps.length - 1;
  const canGoBack = index > 0;

  return (
    <KeyboardAvoidingView
      behavior={keyboardAware && Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeAreaView}>
        <Header canGoBack={canGoBack} onBack={back} onReset={reset} title={headerTitle} />
        <ErrorView errors={errors.__global ? { __global: errors.__global } : {}} />

        {/* For slide: translate the whole list NEGATIVELY by index * width (unless swiping is enabled) */}
        <Animated.View
          style={[
            styles.animatedWrap,
            transition === 'slide' && !allowSwipe && { transform: [{ translateX: animX }] },
            transition === 'fade' && { opacity: animOpacity },
          ]}
        >
          <FlatList
            ref={listRef}
            data={derivedSteps}
            horizontal
            pagingEnabled
            scrollEnabled={allowSwipe} // if true, we animate FlatList instead of the wrapper
            showsHorizontalScrollIndicator={false}
            keyExtractor={(it) => it.key}
            renderItem={renderItem}
            getItemLayout={(_, i) => ({ length: screenWidth, offset: screenWidth * i, index: i })}
            initialScrollIndex={0}
            onScrollToIndexFailed={() => {}}
            onMomentumScrollEnd={allowSwipe ? onSwipeMomentumEnd : undefined}
            scrollEventThrottle={16}
          />
        </Animated.View>
        <Footer
          isLast={isLast}
          canNext={canNext && !isLoading}
          onNext={next}
          labels={l as any}
          index={index}
          count={derivedSteps.length}
          useSkipLabel={!isLast && currentCanSkip} // NEW: show "Skip" only on skippable, non-last steps
        />

        {showIndicators && (
          <Indicators
            index={index}
            count={derivedSteps.length}
            clickable={clickableIndicators}
            goTo={clickableIndicators ? goTo : undefined}
          />
        )}
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeAreaView: { flex: 1, backgroundColor: 'white' },
  animatedWrap: { flex: 1 },
});
