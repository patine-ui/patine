import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';

import {
  AlertDialog,
  Box,
  Button,
  type ButtonStatus,
  Container,
  DatePickerField,
  type DateRange,
  Header,
  RadioGroup,
  Scroll,
  TextArea,
  TextField,
  VStack,
} from 'patine-ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PACES = [
  { value: 'slow', label: 'Slow', description: 'One place a day' },
  { value: 'full', label: 'Full', description: 'From breakfast to the last ferry' },
];

export interface NewTrip {
  name: string;
  dates: DateRange;
  pace: string;
  notes: string;
}

interface PlanTripProps {
  /** Rejects when it fails: the words stay in the form */
  onSave: (trip: NewTrip) => Promise<void>;
  onClose: () => void;
}

const PlanTrip = ({ onSave, onClose }: PlanTripProps) => {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [dates, setDates] = useState<DateRange | null>(null);
  const [pace, setPace] = useState('slow');
  const [notes, setNotes] = useState('');
  const [asked, setAsked] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [status, setStatus] = useState<ButtonStatus>('idle');

  // Said after the first press on Save, and gone as soon as it's right.
  const nameError = asked && name.trim() === '' ? 'Give the trip a name' : undefined;
  const datesError = asked && !dates?.end ? 'Pick the first and the last day' : undefined;

  const save = async () => {
    setAsked(true);
    if (name.trim() === '' || !dates?.end) return;
    setStatus('pending');
    try {
      await onSave({ name: name.trim(), dates, pace, notes });
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };
  const isChanged = name !== '' || dates !== null || notes !== '';

  return (
    <Box background="background" style={[styles.fill, { paddingTop: insets.top }]}>
      <Header title="Plan a trip" onBack={() => (isChanged && status !== 'success' ? setLeaving(true) : onClose())} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
        <Scroll keyboardShouldPersistTaps="handled">
          <Container size="sm" padding="lg">
            <VStack gap="xl">
              <TextField label="Name" helperText="So you can find it later" value={name} onValueChange={setName} error={nameError} />
              <DatePickerField label="Dates" mode="range" minDate={new Date()} value={dates} onValueChange={setDates} error={datesError} />
              <RadioGroup label="Pace" variant="card" options={PACES} value={pace} onValueChange={setPace} />
              <TextArea label="Notes (optional)" value={notes} onValueChange={setNotes} rows={3} maxRows={8} />
            </VStack>
          </Container>
        </Scroll>
        <Container size="sm" style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>
          <Button
            size="lg"
            status={status}
            statusLabels={{ pending: 'Saving', success: 'Saved', error: 'Not saved. Try again' }}
            onPress={save}
          >
            Save trip
          </Button>
        </Container>
      </KeyboardAvoidingView>
      <AlertDialog
        open={leaving}
        onOpenChange={setLeaving}
        title="Leave without saving?"
        description="What you wrote here will be gone."
        confirmLabel="Leave"
        cancelLabel="Keep writing"
        destructive
        onConfirm={onClose}
      />
    </Box>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bar: { paddingTop: 12, paddingHorizontal: 16 },
});

export default PlanTrip;
