import { TOOL_STATUS } from './toolcall.constants';
import type { ToolStatus } from './toolcall.types';

/** Whether a call has come back, well or not. */
export const isBack = (status: ToolStatus) => status === TOOL_STATUS.done || status === TOOL_STATUS.error;
