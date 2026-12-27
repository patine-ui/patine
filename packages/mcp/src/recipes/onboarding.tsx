import { useState } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';

import { Button } from 'patine-ui/button';
import { Scroll } from 'patine-ui/core';
import { Header } from 'patine-ui/header';
import { Box, Container } from 'patine-ui/layout';
import { Progress } from 'patine-ui/progress';
import { RadioGroup } from 'patine-ui/radio';
import { VStack } from 'patine-ui/stack';
import { Heading, Text } from 'patine-ui/text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** From here the question stands beside its answers. */
const WIDE = 840;

/** Two questions whose answers change what comes next. A page that only praises the app is a page people skip. */
const QUESTIONS = [
  {
    key: 'when',
    title: 'When do you want a quiet moment?',
    why: 'We remind you once a day, then.',
    options: [
      { value: 'morning', label: 'Before the day starts', description: '7:00, before the phone gets loud' },
      { value: 'noon', label: 'In the middle of it', description: '13:00, between two things' },
      { value: 'night', label: 'When it is over', description: '22:00, lights low' },
    ],
  },
  {
    key: 'long',
    title: 'How long can you sit still?',
    why: 'Your first session is this long. It can change any day.',
    options: [
      { value: '3', label: '3 minutes', description: 'About as long as tea needs' },
      { value: '7', label: '7 minutes', description: 'A walk around the block' },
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
  const wide = useWindowDimensions().width >= WIDE;
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const { key, title, why, options } = QUESTIONS[at];
  const isLast = at === QUESTIONS.length - 1;
  const next = (
    <Button size="lg" disabled={!answers[key]} onPress={() => (isLast ? onDone(answers) : setAt(at + 1))}>
      {/* A button that is off says what it waits for. */}
      {!answers[key] ? 'Pick one to go on' : isLast ? 'Start the first session' : 'Next'}
    </Button>
  );

  return (
    <Box background="background" style={[styles.fill, { paddingTop: insets.top, paddingBottom: insets.bottom + 12 }]}>
      <Container size="lg" padding={0}>
        <Header
          onBack={at > 0 ? () => setAt(at - 1) : undefined}
          actions={
            <Button variant="ghost" onPress={() => onDone(answers)}>
              Skip
            </Button>
          }
        />
      </Container>
      <Scroll contentContainerStyle={[styles.page, wide && styles.middle]}>
        <Container size="lg" padding="xl">
          <Box direction={wide ? 'row' : 'column'} gap={wide ? 64 : 32}>
            <VStack gap="xl" style={wide && styles.fill}>
              <Progress aria-label={`Question ${at + 1} of ${QUESTIONS.length}`} value={at + 1} max={QUESTIONS.length} height={4} />
              {/* The question is the picture: nothing else on the page is this large. */}
              <Heading level={1} size={wide ? 'hero' : 'display'}>
                {title}
              </Heading>
              <Text size="lg" color="textSecondary">
                {why}
              </Text>
            </VStack>
            <VStack gap="xl" style={wide && styles.answers}>
              <RadioGroup
                key={key}
                aria-label={title}
                variant="card"
                options={[...options]}
                value={answers[key]}
                onValueChange={(value) => setAnswers({ ...answers, [key]: value })}
              />
              {wide && next}
            </VStack>
          </Box>
        </Container>
      </Scroll>
      {!wide && <Box style={styles.bar}>{next}</Box>}
    </Box>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { flexGrow: 1 },
  middle: { justifyContent: 'center' },
  answers: { flex: 1, justifyContent: 'center' },
  bar: { paddingTop: 12, paddingHorizontal: 24 },
});

export default Onboarding;
