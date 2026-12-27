import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, useWindowDimensions } from 'react-native';

import { Button, Link } from 'patine-ui/button';
import { Scroll } from 'patine-ui/core';
import { Box, Container } from 'patine-ui/layout';
import { InputOTP } from 'patine-ui/otp';
import { VStack } from 'patine-ui/stack';
import { Heading, Text } from 'patine-ui/text';
import { TextField } from 'patine-ui/textfield';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** From here the brand stands beside the form instead of above it. */
const WIDE = 840;
const LOOKS_LIKE_EMAIL = /^\S+@\S+\.\S+$/;

interface SignInProps {
  /** Sends the code. Rejects when it can't */
  onSend: (email: string) => Promise<void>;
  /** True when the code is right */
  onVerify: (email: string, code: string) => Promise<boolean>;
}

const SignIn = ({ onSend, onVerify }: SignInProps) => {
  const insets = useSafeAreaInsets();
  const wide = useWindowDimensions().width >= WIDE;
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const send = async () => {
    if (!LOOKS_LIKE_EMAIL.test(email.trim())) return setError('Write the whole address, such as ana@example.com');
    setError(undefined);
    setBusy(true);
    try {
      await onSend(email.trim());
      setStep('code');
    } catch {
      setError('We could not send it. Check the connection and try again');
    } finally {
      setBusy(false);
    }
  };

  const verify = async (typed: string) => {
    setBusy(true);
    try {
      if (await onVerify(email.trim(), typed)) return;
      setCode('');
      setError('That code is not right. Look for the newest message');
    } catch {
      setError('We could not check it. Try again');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box flex={1} background="background">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
        <Scroll keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.page, wide && styles.side]}>
          {/* The app's own line and its color. This is the first thing people see: make it yours. */}
          <Box background="primary" padding="xl" style={[styles.brand, wide && styles.half, { paddingTop: insets.top + 24 }]}>
            <Text weight="semibold" color="onPrimary">
              Stillwater
            </Text>
            <Text size={wide ? 'hero' : 'display'} weight="semibold" font="heading" color="onPrimary">
              Your quiet is where you left it.
            </Text>
          </Box>
          <Container
            size="sm"
            padding="xl"
            style={[styles.column, wide && styles.half, wide && styles.middle, { paddingBottom: insets.bottom + 24 }]}
          >
            {step === 'email' ? (
              <VStack gap="xl">
                <VStack gap="sm">
                  <Heading level={1} size="2xl">
                    What is your email?
                  </Heading>
                  <Text color="textSecondary">We send you a code. There is no password to remember.</Text>
                </VStack>
                <TextField
                  label="Email"
                  value={email}
                  onValueChange={setEmail}
                  error={error}
                  keyboardType="email-address"
                  autoComplete="email"
                  autoCapitalize="none"
                  returnKeyType="send"
                  onSubmitEditing={send}
                />
                <Button size="lg" loading={busy} onPress={send}>
                  Send me a code
                </Button>
              </VStack>
            ) : (
              <VStack gap="xl">
                <VStack gap="sm">
                  <Heading level={1} size="2xl">
                    Check your mail
                  </Heading>
                  <Text color="textSecondary">Six digits, on their way to {email.trim()}.</Text>
                </VStack>
                <InputOTP
                  aria-label="Code from the message"
                  value={code}
                  onValueChange={(typed) => {
                    setCode(typed);
                    setError(undefined);
                  }}
                  onComplete={verify}
                  error={error}
                  disabled={busy}
                  autoFocus
                />
                <Link
                  onPress={() => {
                    setStep('email');
                    setCode('');
                    setError(undefined);
                  }}
                >
                  Use another address
                </Link>
              </VStack>
            )}
          </Container>
        </Scroll>
      </KeyboardAvoidingView>
    </Box>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { flexGrow: 1 },
  side: { flexDirection: 'row' },
  half: { flex: 1 },
  middle: { justifyContent: 'center' },
  brand: { minHeight: 300, justifyContent: 'space-between', gap: 48 },
  column: { maxWidth: 520, paddingTop: 32 },
});

export default SignIn;
