import { Children, cloneElement, Fragment, isValidElement, type PropsWithChildren, type ReactNode } from 'react';

import { LastItemContext } from './AccordionContext';
import { AccordionItem } from './AccordionItem';

/** The children, each told whether it's the last section. Every one is wrapped, so a section stays mounted when another is added after it. */
const markLast = (children: ReactNode, end = true): ReactNode => {
  const rows = Children.toArray(children);
  return rows.map((child, index) => {
    if (!isValidElement<PropsWithChildren>(child)) return child;
    const last = end && index === rows.length - 1;
    if (child.type === Fragment) return cloneElement(child, undefined, markLast(child.props.children, last));
    return (
      <LastItemContext.Provider key={child.key} value={last && child.type === AccordionItem}>
        {child}
      </LastItemContext.Provider>
    );
  });
};

/** An accordion's sections. A component that draws several of its own keeps the line under each: what's inside it can't be seen from here. */
export const AccordionItems = ({ children }: PropsWithChildren) => markLast(children);
