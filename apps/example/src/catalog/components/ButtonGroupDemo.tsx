import { useState } from 'react';

import { Button, ButtonGroup, type ButtonGroupProps } from 'patine-ui';

import { Icon } from '@patine-ui/icons';

/** The ButtonGroup playground: pages to step through, and the number goes back to the first. */
export const ButtonGroupDemo = (props: Omit<ButtonGroupProps, 'children'>) => {
  const [page, setPage] = useState(1);
  return (
    <ButtonGroup {...props}>
      <Button
        startIcon={<Icon name="chevronLeft" size="sm" />}
        disabled={page === 1}
        onPress={() => setPage((current) => Math.max(1, current - 1))}
      >
        Prev
      </Button>
      <Button aria-label={`Page ${page}, back to the first`} onPress={() => setPage(1)}>{`Page ${page}`}</Button>
      <Button
        endIcon={<Icon name="chevronRight" size="sm" />}
        disabled={page === 9}
        onPress={() => setPage((current) => Math.min(9, current + 1))}
      >
        Next
      </Button>
    </ButtonGroup>
  );
};
