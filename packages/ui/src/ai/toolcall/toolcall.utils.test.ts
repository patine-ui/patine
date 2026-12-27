import { isBack } from './toolcall.utils';

it('is back once it is done or failed', () => {
  expect((['waiting', 'running', 'done', 'error'] as const).map(isBack)).toEqual([false, false, true, true]);
});
