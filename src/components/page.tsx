import { ViewTransition, type ComponentProps } from 'react';

/** The main part of a page. It gives way to the next page in pixel blocks. */
export function Page(props: ComponentProps<'main'>) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <main id="main-content" {...props} />
    </ViewTransition>
  );
}
