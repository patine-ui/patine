import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Box, Button, Container, Header, Heading, Progress, RadioGroup, Scroll, Text, VStack } from 'patine-ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Two questions whose answers change what comes next. A page that only praises the app is a page people skip. */
const QUESTIONS = [
  {
    key: 'when',
    title: 'When do you want a quiet moment?',
    why: 'We remind you once a day, then.',
    options: [
      { value: 'morning', label: 'Before the day starts' },
      { value: 'noon', label: 'In the middle of it' },
      { value: 'night', label: 'When it is over' },
    ],
  },
  {
    key: 'long',
    title: 'How long can you sit still?',
    why: 'Your first session is this long. It can change any day.',
    options: [
      { value: '3', label: '3 minutes', description: 'About a cup of tea' },
      { value: '7', label: '7 minutes', description: 'What most sessions here take' },
      { value: '15', label: '15 minutes', description: 'If you have done this before' },
    ],
  },
] as const;

type Answers = Partial<Record<(typeof QUESTIONS)[number]['key'], string>>;

interface OnboardingProps {
  /** With what they chose, or with less when they skipped */
  onDone: (answers: Answers) => void;
}

const Onboarding = ({ onDone }: OnboardingProps) => {
  const insets = useSafeAreaInsets();
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const { key, title, why, options } = QUESTIONS[at];
  const isLast = at === QUESTIONS.length - 1;

  return (
    <Box background="background" style={[styles.fill, { paddingTop: insets.top, paddingBottom: insets.bottom + 12 }]}>
      <Header
        onBack={at > 0 ? () => setAt(at - 1) : undefined}
        actions={
          <Button variant="ghost" onPress={() => onDone(answers)}>
            Skip
          </Button>
        }
      />
      <Scroll contentContainerStyle={styles.page}>
        <Container size="sm" padding="xl" style={styles.column}>
          <VStack gap="xl">
            <Progress aria-label={`Question ${at + 1} of ${QUESTIONS.length}`} value={at + 1} max={QUESTIONS.length} height={4} />
            <VStack gap="sm">
              <Heading level={1} size="3xl">
                {title}
              </Heading>
              <Text color="textSecondary">{why}</Text>
            </VStack>
            <RadioGroup
              key={key}
              aria-label={title}
              variant="card"
              options={[...options]}
              value={answers[key]}
              onValueChange={(value) => setAnswers({ ...answers, [key]: value })}
            />
          </VStack>
        </Container>
      </Scroll>
      <Container size="sm" style={styles.bar}>
        <Button size="lg" disabled={!answers[key]} onPress={() => (isLast ? onDone(answers) : setAt(at + 1))}>
          {isLast ? 'Start the first session' : 'Next'}
        </Button>
      </Container>
    </Box>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { flexGrow: 1 },
  column: { maxWidth: 520 },
  bar: { paddingTop: 12, paddingHorizontal: 24, maxWidth: 520 },
});

export default Onboarding;
