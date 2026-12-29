import { useRef, useState } from 'react';

import { type SignInAnswer, SignInCentered, type SignInCenteredProps, Text, VStack } from 'patine-ui';

import { styles } from '../catalog.styles';

type DemoProps = Pick<SignInCenteredProps, 'codeLength' | 'providers' | 'theme'>;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A server that lives in the page: the code it would mail is written over the form, and a fourth wrong one locks it. */
export const SignInCenteredDemo = ({ codeLength = 6, ...rest }: DemoProps) => {
  const [round, setRound] = useState(0);
  const [mail, setMail] = useState('');
  const wrong = useRef(0);
  const check = async (code: string): Promise<SignInAnswer> => {
    await wait(900);
    if (code === mail) return { name: 'Ana Ribeiro' };
    wrong.current += 1;
    if (wrong.current < 4) return { refused: 'code' };
    wrong.current = 0;
    return {
      refused: 'locked',
      until: Date.now() + 20_000,
    };
  };
  return (
    <VStack gap="sm" style={styles.signInDemo}>
      <Text size="sm" color="textSecondary" aria-live="polite">
        {mail ? `The email says: ${mail}` : 'The code will show up here'}
      </Text>
      <SignInCentered
        key={`${round}-${codeLength}`}
        title="Sign in to Kite"
        codeLength={codeLength}
        onEmail={async () => {
          await wait(700);
          setMail(String(Math.random()).slice(2, 2 + codeLength));
        }}
        onCode={(_, code) => check(code)}
        onProvider={async (): Promise<SignInAnswer> => {
          await wait(1500);
          return { name: 'Ana Ribeiro' };
        }}
        onSignedIn={() => {
          setMail('');
          setRound(round + 1);
        }}
        style={styles.signIn}
        {...rest}
      />
    </VStack>
  );
};
