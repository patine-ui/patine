import { Fragment, useState } from 'react';
import type { HostInstance } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { BREADCRUMB_ELLIPSIS } from './breadcrumbs.constants';
import { styles, themed } from './breadcrumbs.styles';
import type { BreadcrumbsProps } from './breadcrumbs.types';
import { getBreadcrumbEntries } from './breadcrumbs.utils';
import { Crumb } from './components/Crumb';

/** The '…' that had focus is gone once pressed, so focus goes on to the first level it hid. */
const focusUnfolded = (crumb: HostInstance | null) => {
  if (IS_WEB) crumb?.focus();
};

/**
 * Where the page sits in a hierarchy, each level a link back up: Home / Docs / Components. The last item is the current
 * page. Past `maxItems`, the middle folds into '…', which unfolds when pressed.
 */
export const Breadcrumbs = ({
  items,
  separator = '/',
  maxItems,
  'aria-label': accessibilityLabelProp,
  expandLabel: expandLabelProp,
  theme: themeProp,
  style,
  styles: slots,
  ...rest
}: BreadcrumbsProps) => {
  const words = useLabels();
  const expandLabel = expandLabelProp ?? words.breadcrumbs.expand;
  const accessibilityLabel = accessibilityLabelProp ?? words.breadcrumbs.nav;
  const theme = useTheme(themeProp);
  const [expanded, setExpanded] = useState(false);
  const last = items.length - 1;
  const sheet = themed(theme);
  return (
    <ThemeScope theme={themeProp}>
      <View role="navigation" aria-label={accessibilityLabel} style={[styles.trail, sheet.trail, style]} {...rest}>
        {getBreadcrumbEntries(items, maxItems, expanded).map((entry, i) => (
          <Fragment key={entry.kind === 'item' ? entry.index : 'ellipsis'}>
            {i > 0 ? (
              <View aria-hidden>
                {typeof separator === 'string' ? (
                  <Text size="sm" color="textSecondary" style={slots?.separator}>
                    {separator}
                  </Text>
                ) : (
                  separator
                )}
              </View>
            ) : null}
            {entry.kind === 'ellipsis' ? (
              <Crumb
                label={BREADCRUMB_ELLIPSIS}
                onPress={() => setExpanded(true)}
                accessibilityName={expandLabel}
                labelStyle={slots?.item}
                role="button"
              />
            ) : entry.index === last ? (
              <View style={[styles.crumb, sheet.crumb]}>
                {entry.item.icon}
                <Text size="sm" weight="medium" aria-current="page" style={slots?.current}>
                  {entry.item.label}
                </Text>
              </View>
            ) : (
              <Crumb
                ref={expanded && entry.index === 1 ? focusUnfolded : undefined}
                label={entry.item.label}
                onPress={entry.item.onPress}
                href={entry.item.href}
                external={entry.item.external}
                icon={entry.item.icon}
                labelStyle={slots?.item}
              />
            )}
          </Fragment>
        ))}
      </View>
    </ThemeScope>
  );
};
