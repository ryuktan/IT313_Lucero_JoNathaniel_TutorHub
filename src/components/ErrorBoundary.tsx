import { Component, type ErrorInfo, type PropsWithChildren, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '@/constants';
import { PrimaryButton } from './PrimaryButton';

type Props = PropsWithChildren<{ fallback?: ReactNode }>;
type State = { hasError: boolean };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, info.componentStack);
  }

  reset = () => this.setState({ hasError: false });

  render() {
    if (!this.state.hasError) return this.props.children;
    if (this.props.fallback) return this.props.fallback;

    return (
      <View style={styles.wrap}>
        <Text style={styles.title}>Something went wrong.</Text>
        <Text style={styles.body}>
          TutorHub could not show this screen. Tap the button to try again.
        </Text>
        <View style={styles.button}>
          <PrimaryButton title="Try again" onPress={this.reset} />
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: COLORS.background },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  body: { fontSize: 14, color: COLORS.muted, textAlign: 'center' },
  button: { marginTop: 20, alignSelf: 'stretch' },
});