import type React from 'react';

export type OnboardingData = Record<string, any>;

export type ValidationResult =
  | boolean
  | { valid: boolean; errors?: Record<string, string> }
  | Record<string, string>;

export type StepContext<TData extends OnboardingData> = {
  data: TData;
  setData: (patch: Partial<TData>) => void;
  errors: Record<string, string>;
  next: () => void;
  back: () => void;
  goTo: (index: number) => void;
  focusFirstError?: () => void;
};

export type OnboardingStep<TData extends OnboardingData = OnboardingData> = {
  key: string;
  title?: string | ((data: TData) => string);
  render: (ctx: StepContext<TData>) => React.ReactElement | null;
  validate?: (data: TData) => ValidationResult | Promise<ValidationResult>;
  include?: (data: TData) => boolean;
  beforeNext?: (data: TData) => void | Promise<void>;
  canSkip?: boolean;
};

export type ThemeTokens = {
  colors?: {
    primary?: string;
    primaryText?: string;
    text?: string;
    muted?: string;
    bg?: string;
    indicatorActive?: string;
    indicatorInactive?: string;
    error?: string;
  };
  spacing?: { xs?: number; sm?: number; md?: number; lg?: number };
  radii?: { sm?: number; md?: number; lg?: number };
  typography?: { title?: number; body?: number; button?: number };
};

export type ComponentsOverride = {
  Button?: React.ComponentType<ButtonProps>;
  Header?: React.ComponentType<HeaderProps>;
  Footer?: React.ComponentType<FooterProps>;
  Indicators?: React.ComponentType<IndicatorsProps>;
  ErrorBanner?: React.ComponentType<{ errors: Record<string, string> }>;
};

export type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  testID?: string;
};

export type HeaderProps = {
  canGoBack: boolean;
  onBack: () => void;
  onReset: () => void;
  title?: string;
};

export type FooterProps = {
  isLast: boolean;
  canNext: boolean;
  onNext: () => void;
  labels: Required<OnboardingLabels>;
  index: number;
  count: number;
  useSkipLabel?: boolean;
};

export type IndicatorsProps = {
  index: number;
  count: number;
  goTo?: (i: number) => void;
  clickable?: boolean;
};

export type OnboardingLabels = Partial<{
  next: string;
  back: string;
  reset: string;
  skip: string;
  finish: string;
}>;

export type PersistStrategy = 'none' | 'data' | 'data+step';
export type Transition = 'slide' | 'fade' | 'none';

export type StorageLike = {
  getItem: (key: string) => Promise<string | null> | string | null;
  setItem: (key: string, value: string) => Promise<void> | void;
  removeItem: (key: string) => Promise<void> | void;
};

export type OnboardingWizardProps<TData extends OnboardingData = OnboardingData> = {
  steps: OnboardingStep<TData>[];

  initialData?: Partial<TData>;
  value?: TData;
  onChange?: (data: TData) => void;

  initialStep?: number;
  onStepChange?: (index: number) => void;

  onFinish: (finalData: TData) => void;
  onEvent?: (name: string, payload?: Record<string, any>) => void;

  labels?: OnboardingLabels;
  t?: (key: string, params?: Record<string, any>) => string;

  disableNextUntilValid?: boolean;
  allowSwipe?: boolean;
  keyboardAware?: boolean;
  autoFocusErrors?: boolean;

  theme?: ThemeTokens;
  components?: ComponentsOverride;

  showIndicators?: boolean;
  clickableIndicators?: boolean;

  storageKey?: string;
  persistStrategy?: PersistStrategy;
  storage?: StorageLike;

  transition?: Transition;
  transitionDuration?: number;

  lazy?: boolean;
};
