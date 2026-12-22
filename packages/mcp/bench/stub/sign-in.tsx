import { useState } from 'react';

import { Button, Checkbox, Heading, Link, TextField, VStack } from 'patine-ui';

const SignIn = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const submit = () => {
    setError(email ? undefined : 'Enter your email');
    setBusy(!!email);
  };
  return (
    <VStack gap="md" padding="lg">
      <Heading level={1}>Welcome back</Heading>
      <TextField label="Email" value={email} onValueChange={setEmail} error={error} />
      <TextField label="Password" secureTextEntry />
      <Checkbox label="Remember me" />
      <Button loading={busy} onPress={submit}>
        Sign in
      </Button>
      <Link href="https://example.com/reset">Forgot password?</Link>
    </VStack>
  );
};

export default SignIn;
