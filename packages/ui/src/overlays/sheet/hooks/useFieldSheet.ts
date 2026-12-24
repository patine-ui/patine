import { createContext, useContext } from 'react';

import type { FieldSheetContextValue } from '@/overlays/sheet/sheet.types';

/** How the field around a PickerSheet wants it shown; `null` outside a field. */
export const FieldSheetContext = createContext<FieldSheetContextValue | null>(null);

export const useFieldSheet = () => useContext(FieldSheetContext);

/** Whether the picker is in a sheet, whose content scrolls by itself; a dropdown scrolls it already, and inline the page does. */
export const InSheetContext = createContext(false);

export const useInSheet = () => useContext(InSheetContext);
