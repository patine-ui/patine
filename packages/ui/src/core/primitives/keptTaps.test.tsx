import { act, type ReactElement } from 'react';
import { DeviceEventEmitter, ScrollView, View } from 'react-native';

// React Native's own renderer and scroll view: which view gets a touch is decided there, and the mocks leave it out.
jest.unmock('react-native/Libraries/Components/ScrollView/ScrollView');
jest.unmock('react-native/Libraries/Components/View/View');
jest.unmock('react-native/Libraries/Modal/Modal');
jest.unmock('react-native/Libraries/Text/Text');
jest.unmock('react-native/Libraries/Components/View/ViewNativeComponent');
jest.unmock('react-native/Libraries/NativeComponent/NativeComponentRegistry');
jest.mock('react-native/src/private/webapis/dom/nodes/ReactNativeDocument', () => ({ createReactNativeDocument: () => ({}) }));

jest.mock('react-native/src/private/webapis/dom/nodes/specs/NativeDOM', () => ({
  __esModule: true,
  default: { getParentNode: (node: Drawn) => mockParentOf(node), measure: () => undefined },
}));

interface Drawn {
  props: Record<string, unknown>;
  handle: unknown;
  children: Drawn[];
}

let drawn: Drawn[] = [];
let send: (handle: unknown, event: string, native: object) => void = () => undefined;
const copy = (node: Drawn, props: object, children: Drawn[]): Drawn => ({
  ...node,
  props: { ...node.props, ...props },
  children: [...children],
});

Object.assign(globalThis, {
  nativeFabricUIManager: {
    createNode: (_tag: number, _name: string, _root: number, props: object, handle: unknown): Drawn =>
      copy({ props: {}, handle, children: [] }, props, []),
    cloneNode: (node: Drawn) => copy(node, {}, node.children),
    cloneNodeWithNewChildren: (node: Drawn) => copy(node, {}, []),
    cloneNodeWithNewProps: (node: Drawn, props: object) => copy(node, props, node.children),
    cloneNodeWithNewChildrenAndProps: (node: Drawn, props: object) => copy(node, props, []),
    createChildSet: () => [],
    appendChildToSet: (set: Drawn[], child: Drawn) => set.push(child),
    appendChild: (node: Drawn, child: Drawn) => {
      node.children.push(child);
      return node;
    },
    completeRoot: (_root: number, set: Drawn[]) => {
      drawn = set;
    },
    registerEventHandler: (handler: typeof send) => {
      send = handler;
    },
    setIsJSResponder: () => undefined,
    measure: () => undefined,
    unstable_DefaultEventPriority: 16,
    unstable_DiscreteEventPriority: 1,
    unstable_getCurrentEventPriority: () => 1,
  },
});
const fabric = jest.requireActual('react-native/Libraries/Renderer/implementations/ReactFabric-dev');
// After the UI manager above: Text and the animations load the renderer too, and it reads the manager as it loads.
const { Calendar } = require('@/pickers/calendar/Calendar') as typeof import('@/pickers/calendar/Calendar');
const { Modal } = require('./Modal') as typeof import('./Modal');
const { Text } = require('./Text') as typeof import('./Text');
const { Touchable } = require('./Touchable') as typeof import('./Touchable');
const typing = jest.requireActual('react-native/Libraries/Components/TextInput/TextInputState').default;

const find = (id: string, nodes = drawn): Drawn | undefined => {
  for (const node of nodes) {
    const found =
      node.props.testID === id || node.props.accessibilityLabel === id || node.props['aria-label'] === id ? node : find(id, node.children);
    if (found) return found;
  }
};
const mockParentOf = (child: Drawn, nodes = drawn): unknown => {
  for (const node of nodes) {
    const found = node.children.some(({ handle }) => handle === child.handle) ? node.handle : mockParentOf(child, node.children);
    if (found) return found;
  }
  return null;
};
const draw = (screen: ReactElement) => act(async () => fabric.render(screen, 1, null, true));

/** One finger down on a view, by its `testID` or its label, and up again, `by` points further on. */
const tap = (id: string, by = 0) =>
  act(async () => {
    const at = (pageY: number, down: boolean) => {
      const touch = { identifier: 1, pageX: 10, pageY, target: 1, timestamp: Date.now() };
      return {
        ...touch,
        changedTouches: [touch],
        touches: down ? [touch] : [],
      };
    };
    const handle = find(id)?.handle;
    send(handle, 'topTouchStart', at(10, true));
    send(handle, 'topTouchEnd', at(10 + by, false));
  });

const field = {};
const blur = jest.fn();

describe('A tap in a modal while the keyboard is up', () => {
  const onPress = jest.fn();
  const onOuter = jest.fn();
  const button = (props: object = {}) => (
    <Touchable testID="done" role="button" onPress={onPress} {...props}>
      <Text>Done</Text>
    </Touchable>
  );
  /** A screen written the plain way: its ScrollView keeps no taps. */
  const page = (child: ReactElement) => <ScrollView>{child}</ScrollView>;
  const type = () => {
    jest.spyOn(typing, 'currentlyFocusedInput').mockReturnValue(field);
    jest.spyOn(typing, 'isTextInput').mockImplementation((view) => view === field);
    jest.spyOn(typing, 'blurTextInput').mockImplementation(blur);
    return act(async () => {
      for (const event of ['keyboardWillShow', 'keyboardDidShow'])
        DeviceEventEmitter.emit(event, { endCoordinates: { height: 300, screenX: 0, screenY: 500, width: 390 } });
    });
  };

  afterEach(async () => {
    await act(async () => fabric.stopSurface(1));
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it('is taken by a plain ScrollView when what is tapped is on the screen itself, which is the app’s own choice', async () => {
    await draw(page(button()));
    await type();
    await tap('done');
    expect(blur).toHaveBeenCalled();
    expect(onPress).not.toHaveBeenCalled();
  });

  it('presses at once in a modal, though the ScrollView behind it takes the touch', async () => {
    await draw(page(<Modal visible>{button()}</Modal>));
    await type();
    await tap('done');
    expect(blur).toHaveBeenCalled();
    expect(onPress).toHaveBeenCalledTimes(1);
    await tap('done');
    expect(onPress).toHaveBeenCalledTimes(2);
  });

  it('presses once where nothing takes the touch', async () => {
    await draw(<Modal visible>{button()}</Modal>);
    await type();
    await tap('done');
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('is no press for a finger that moved, nor for a disabled button', async () => {
    await draw(page(<Modal visible>{button()}</Modal>));
    await type();
    await tap('done', 40);
    await draw(page(<Modal visible>{button({ disabled: true })}</Modal>));
    await tap('done');
    expect(onPress).not.toHaveBeenCalled();
  });

  it('picks a day and turns the month of a calendar', async () => {
    const [onValueChange, onMonthChange] = [jest.fn(), jest.fn()];
    const calendar = (
      <Calendar locale="en-US" initialMonth={new Date(2027, 0, 1)} onValueChange={onValueChange} onMonthChange={onMonthChange} />
    );
    await draw(page(<Modal visible>{calendar}</Modal>));
    await type();
    await tap('Wednesday, January 20, 2027');
    expect(onValueChange.mock.calls).toEqual([[new Date(2027, 0, 20)]]);
    await tap('Next');
    expect(onMonthChange).toHaveBeenCalledTimes(1);
  });

  it('is answered by the innermost control alone', async () => {
    await draw(
      page(
        <Modal visible>
          <Touchable role="button" onPress={onOuter}>
            <View>{button()}</View>
          </Touchable>
        </Modal>
      )
    );
    await type();
    await tap('done');
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onOuter).not.toHaveBeenCalled();
  });
});
