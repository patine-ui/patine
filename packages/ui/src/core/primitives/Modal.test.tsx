import { StrictMode } from 'react';
import { Text } from 'react-native';

import { render, screen } from '@testing-library/react-native';

/** A <div> on <body>, as React Native Web's portal makes one. */
interface Container {
  attached: boolean;
}

/** Every container made, and the one the content was last drawn into. */
const mockPortal: { containers: Container[]; drawnInto: Container | null } = {
  containers: [],
  drawnInto: null,
};

// React Native Web's Modal portal: its <div> joins <body> while rendering and leaves it in an effect's cleanup, with no
// effect to add it back.
jest.mock('react-native', () => {
  const actual = jest.requireActual('react-native');
  const { useEffect, useRef } = jest.requireActual<typeof import('react')>('react');
  const PortalModal = ({ children }: { children: React.ReactNode }) => {
    const element = useRef<Container | null>(null);
    if (!element.current) {
      element.current = { attached: true };
      mockPortal.containers.push(element.current);
    }
    mockPortal.drawnInto = element.current;
    useEffect(
      () => () => {
        if (element.current) element.current.attached = false;
        element.current = null;
      },
      []
    );
    return children;
  };
  return Object.defineProperty(actual, 'Modal', { get: () => PortalModal });
});
jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

/** How often the view that hands down a direction drew: React Native Web gives everything under it a new value each time. */
const mockDirected = jest.fn();
jest.mock('./View', () => {
  const actual = jest.requireActual<typeof import('./View')>('./View');
  return {
    ...actual,
    View: (props: React.ComponentProps<typeof actual.View> & { dir?: string }) => {
      if (props.dir) mockDirected(props.dir);
      return <actual.View {...props} />;
    },
  };
});

const { Modal } = require('./Modal') as typeof import('./Modal');

describe('Modal on the web', () => {
  beforeEach(() => {
    mockPortal.containers = [];
    mockPortal.drawnInto = null;
  });

  it('draws into a container that is on the page under StrictMode, so it shows on the first open', async () => {
    await render(
      <StrictMode>
        <Modal visible transparent>
          <Text>Options</Text>
        </Modal>
      </StrictMode>
    );
    expect(screen.getByText('Options')).toBeTruthy();
    expect(mockPortal.drawnInto?.attached).toBe(true);
  });

  it('keeps its one container without StrictMode', async () => {
    await render(
      <Modal visible transparent>
        <Text>Options</Text>
      </Modal>
    );
    expect(mockPortal.containers).toHaveLength(1);
    expect(mockPortal.drawnInto?.attached).toBe(true);
  });

  it('hands the direction down once, however often what is inside is drawn again', async () => {
    const at = (count: number) => (
      <Modal visible>
        <Text>{count}</Text>
      </Modal>
    );
    const { rerender } = await render(at(1));
    mockDirected.mockClear();
    await rerender(at(2));
    expect(screen.getByText('2')).toBeTruthy();
    expect(mockDirected).not.toHaveBeenCalled();
  });
});
