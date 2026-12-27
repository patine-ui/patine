import type { CompletionProps } from './completion.types';
import { getCompletionShape } from './completion.utils';
import { CompletionMark } from './components/CompletionMark';

/**
 * The moment a task ends, on its own: ink runs its orbit with weight, closes it, and a core lands inside with a check signed on it. A
 * failure brakes, drops and lands with a cross, its orbit unlit. For a payment, an upload or a whole screen; a Button has its own
 * `status`. The end is announced.
 */
export const Completion = ({ size = 'md', ...rest }: CompletionProps) => <CompletionMark {...rest} shape={getCompletionShape(size)} />;
