import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, useWindowDimensions } from 'react-native';

import {
  Avatar,
  Badge,
  Box,
  ChatComposer,
  ChatThread,
  EmptyState,
  Header,
  HStack,
  List,
  ListItem,
  MessageBubble,
  Scroll,
  Separator,
  Text,
  VStack,
} from 'patine-ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** From here both fit: the conversations stay beside the open one. */
const TWO_PANES = 840;
const LIST_WIDTH = 360;

interface Message {
  id: string;
  from: 'me' | 'them';
  text: string;
  at: string;
}

interface Talk {
  id: string;
  name: string;
  unread: number;
  messages: Message[];
}

const TALKS: Talk[] = [
  {
    id: 'kenji',
    name: 'Kenji Sato',
    unread: 2,
    messages: [
      { id: 'k1', from: 'me', text: 'Is the boat still leaving at six?', at: '9:38' },
      { id: 'k2', from: 'them', text: 'Yes. The wind is good today.', at: '9:41' },
      { id: 'k3', from: 'them', text: 'Bring a jacket, it is cold past the wall.', at: '9:41' },
    ],
  },
  { id: 'sofia', name: 'Sofia Rossi', unread: 0, messages: [{ id: 's1', from: 'me', text: 'Thursday works for me.', at: 'Mon' }] },
  { id: 'amara', name: 'Amara Okafor', unread: 0, messages: [] },
];

interface TalksProps {
  talks: Talk[];
  open: string | null;
  onOpen: (id: string) => void;
}

const Talks = ({ talks, open, onOpen }: TalksProps) => (
  <Scroll>
    <Box padding="lg">
      <List>
        {talks.map(({ id, name, unread, messages }) => {
          const last = messages.at(-1);
          return (
            <ListItem
              key={id}
              title={name}
              description={last ? `${last.from === 'me' ? 'You: ' : ''}${last.text}` : 'No messages yet'}
              leading={<Avatar name={name} />}
              trailing={
                <HStack gap="sm" align="center">
                  {last ? (
                    <Text size="sm" color="textSecondary">
                      {last.at}
                    </Text>
                  ) : null}
                  {unread > 0 ? <Badge aria-label={`${unread} unread`}>{unread}</Badge> : null}
                </HStack>
              }
              showChevron={false}
              aria-current={open === id}
              onPress={() => onOpen(id)}
            />
          );
        })}
      </List>
    </Box>
  </Scroll>
);

interface ThreadProps {
  talk: Talk;
  onBack?: () => void;
  onSend: (text: string) => void;
}

const Thread = ({ talk, onBack, onSend }: ThreadProps) => {
  const insets = useSafeAreaInsets();
  // Those that were here when it opened don't arrive one by one.
  const [old] = useState(() => new Set(talk.messages.map(({ id }) => id)));
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
      <Header title={talk.name} onBack={onBack} />
      {talk.messages.length === 0 ? (
        <EmptyState
          title={`Say hello to ${talk.name.split(' ')[0]}`}
          description="Nobody else reads what you write here."
          style={styles.fill}
        />
      ) : (
        <ChatThread style={styles.fill}>
          <VStack gap="sm" padding="lg">
            {talk.messages.map(({ id, from, text, at }) => (
              <MessageBubble key={id} from={from} meta={at} appear={!old.has(id)}>
                {text}
              </MessageBubble>
            ))}
          </VStack>
        </ChatThread>
      )}
      <Box style={[styles.composer, { paddingBottom: insets.bottom + 8 }]}>
        <ChatComposer onSend={onSend} placeholder={`Message ${talk.name.split(' ')[0]}`} />
      </Box>
    </KeyboardAvoidingView>
  );
};

interface ChatProps {
  /** Sends it to your server. The bubble is already there */
  onSend: (talk: string, text: string) => void;
}

const Chat = ({ onSend }: ChatProps) => {
  const insets = useSafeAreaInsets();
  const wide = useWindowDimensions().width >= TWO_PANES;
  const [talks, setTalks] = useState(TALKS);
  const [open, setOpen] = useState<string | null>(null);
  const talk = talks.find(({ id }) => id === open);

  const change = (id: string, next: (talk: Talk) => Talk) => setTalks((all) => all.map((each) => (each.id === id ? next(each) : each)));
  const read = (id: string) => {
    setOpen(id);
    change(id, (each) => ({
      ...each,
      unread: 0,
    }));
  };
  const send = (id: string, text: string) => {
    const at = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    change(id, (each) => ({
      ...each,
      messages: [...each.messages, { id: `${id}-${each.messages.length}`, from: 'me', text, at }],
    }));
    onSend(id, text);
  };

  const list = (
    <>
      <Header title="Messages" size="large" />
      <Talks talks={talks} open={open} onOpen={read} />
    </>
  );
  const thread = talk && (
    <Thread key={talk.id} talk={talk} onBack={wide ? undefined : () => setOpen(null)} onSend={(text) => send(talk.id, text)} />
  );

  return (
    <Box background="background" style={[styles.fill, { paddingTop: insets.top }]}>
      {wide ? (
        <HStack align="stretch" style={styles.fill}>
          <Box style={styles.list}>{list}</Box>
          <Separator orientation="vertical" />
          <Box flex={1}>{thread ?? <EmptyState title="Pick a conversation" description="It opens here." style={styles.fill} />}</Box>
        </HStack>
      ) : (
        (thread ?? list)
      )}
    </Box>
  );
};

const styles = StyleSheet.create({ composer: { paddingHorizontal: 12 }, fill: { flex: 1 }, list: { width: LIST_WIDTH } });

export default Chat;
