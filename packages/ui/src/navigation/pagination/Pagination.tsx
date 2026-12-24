import { Button } from '@/actions/button/Button';
import { currentProps } from '@/core/a11y/a11y.utils';
import { ARROW_FOCUS } from '@/core/a11y/keyboard.utils';
import { FeelView } from '@/core/animation/feel';
import { ChevronMark } from '@/core/components/ChevronMark';
import { cs } from '@/core/core.styles';
import { useControllableState } from '@/core/hooks/useControllableState';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { usePageMarker } from './hooks/usePageMarker';
import { ELLIPSIS } from './pagination.constants';
import { styles, themed } from './pagination.styles';
import type { PaginationProps } from './pagination.types';
import { clampPage, getPageItems } from './pagination.utils';

/**
 * Page buttons for a long list or table: Previous, the pages around the current one with ellipses, and Next. The
 * `compact` variant shows "Page 3 of 10" between the arrows, for a phone.
 */
export const Pagination = ({
  pageCount,
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  siblingCount = 1,
  boundaryCount = 1,
  variant = 'numbers',
  iconOnly = false,
  disabled = false,
  labels: labelsProp,
  theme: themeProp,
  style,
  styles: slots,
  ...rest
}: PaginationProps) => {
  const theme = useTheme(themeProp);
  const [rawPage, setPage] = useControllableState(pageProp, defaultPage, onPageChange);
  const page = clampPage(rawPage, pageCount);
  const words = useLabels();
  const labels = { ...words.pagination, ...labelsProp };
  const sheet = themed(theme);
  const items = getPageItems(page, pageCount, siblingCount, boundaryCount);
  const marker = usePageMarker(items.indexOf(page), pageCount, theme);
  const go = (to: number) => {
    const next = clampPage(to, pageCount);
    if (next !== page) setPage(next);
  };
  const arrow = (direction: -1 | 1) => {
    const label = direction === -1 ? labels.previous : labels.next;
    // Drawn, in the button's label color, and mirrored in right-to-left layouts.
    const chevron = <ChevronMark direction={direction === -1 ? 'back' : 'forward'} />;
    return (
      <Button
        variant="ghost"
        size={iconOnly ? 'icon' : 'default'}
        disabled={disabled || (direction === -1 ? page <= 1 : page >= pageCount)}
        aria-label={label}
        onPress={() => go(page + direction)}
        startIcon={!iconOnly && direction === -1 ? chevron : undefined}
        endIcon={!iconOnly && direction === 1 ? chevron : undefined}
      >
        {iconOnly ? chevron : label}
      </Button>
    );
  };
  return (
    <ThemeScope theme={themeProp}>
      <View role="navigation" aria-label={labels.nav} style={[styles.root, sheet.root, style]} {...ARROW_FOCUS} {...rest}>
        {arrow(-1)}
        {variant === 'compact' ? (
          <Text color="textSecondary" style={[sheet.status, slots?.status]} aria-live="polite">
            {labels.status(page, pageCount)}
          </Text>
        ) : (
          <View style={[styles.pages, marker.pagesGap]} onLayout={marker.onLayout}>
            {marker.placed && pageCount > 0 ? (
              <FeelView style={[styles.marker, sheet.marker, disabled && cs.disabled, slots?.marker, marker.style]} />
            ) : null}
            {items.map((item, i) =>
              typeof item === 'number' ? (
                <Button
                  key={item}
                  variant="ghost"
                  size="icon"
                  disabled={disabled}
                  aria-label={labels.page(item)}
                  {...currentProps(item === page, 'page')}
                  aria-disabled={disabled}
                  onPress={() => go(item)}
                  onHoverIn={() => marker.onPageHover(i, !disabled)}
                  onHoverOut={() => marker.onPageHover(i, false)}
                  style={[sheet.page, marker.pageSize, slots?.page]}
                  styles={{ label: [item === page && sheet.current, slots?.pageLabel] }}
                >
                  {String(item)}
                </Button>
              ) : (
                <View key={item} aria-hidden style={[styles.ellipsis, sheet.ellipsis, marker.pageSize]}>
                  <Text color="textSecondary">{ELLIPSIS}</Text>
                </View>
              )
            )}
          </View>
        )}
        {arrow(1)}
      </View>
    </ThemeScope>
  );
};
