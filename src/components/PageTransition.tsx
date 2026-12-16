import { ViewTransition, type ReactNode } from "react";

/**
 * Wraps a page's content so navigations animate: links tagged `nav-forward` slide the
 * new page in from the right, `nav-back` from the left, and anything else crossfades.
 * Goes in each page.tsx, not the layout, because layouts persist across navigations.
 * See node_modules/next/dist/docs/01-app/02-guides/view-transitions.md.
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "page-fade" }}
      exit={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "page-fade" }}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
