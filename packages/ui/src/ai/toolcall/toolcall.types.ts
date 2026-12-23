import type React from 'react';
import type { ViewProps } from 'react-native';

import type { SlotStyles, ThemableProps, ValueOf } from '@/core/core.types';
import type { ToolCallLabels } from '@/core/theme/labels.types';
import type { TOOL_STATUS } from './toolcall.constants';

export type ToolStatus = ValueOf<typeof TOOL_STATUS>;

export interface ToolCallProps extends ViewProps, ThemableProps {
  /** The tool: "search_docs" */
  name: string;
  /** What it was called with, as it should read between the brackets: `"qr code"`. An empty string draws empty brackets */
  args?: string;
  /** Before the name, about 15pt */
  icon?: React.ReactNode;
  /** 'waiting' has no mark, 'running' a ring that turns, 'done' a check, 'error' a cross. Default: 'running' */
  status?: ToolStatus;
  /** What came back, in one or two lines: a string, or a Text to colour a part of it. Shown once the call is done or failed; given earlier, it keeps its room */
  result?: React.ReactNode;
  /** Small and quiet after the result, such as "132 lines" or "0.4 s" */
  meta?: string;
  /** The whole of what came back. With it a press on the row opens and closes it */
  children?: React.ReactNode;
  /** Open, when you control it */
  open?: boolean;
  /** Open at first. Default: false */
  defaultOpen?: boolean;
  /** Called when the user opens or closes it */
  onOpenChange?: (open: boolean) => void;
  /** How each status is read, for translation */
  labels?: Partial<ToolCallLabels>;
  /** Styles for its parts: `icon`, `name`, `args`, `result`, `meta`, `content` */
  styles?: SlotStyles<'icon' | 'name' | 'args' | 'result' | 'meta' | 'content'>;
}

export type { ToolCallLabels } from '@/core/theme/labels.types';
