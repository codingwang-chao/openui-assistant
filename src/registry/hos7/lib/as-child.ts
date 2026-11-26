import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";

/**
 * Polymorphic rendering for `asChild`.
 *
 * This is a local implementation rather than the upstream Slot primitive: that
 * package is only present as a transitive dependency in the target project's
 * strict node_modules layout, so importing it directly resolves in this repo
 * and fails in the consuming one — the exact "green here, broken there" shape
 * this library exists to avoid.
 *
 * Semantics match the ecosystem convention, so component code reads the same:
 *   const Comp = asChild ? Slot : "button";
 *   return <Comp className={cn(buttonVariants({ variant }), className)} {...props} />;
 *
 * Merge rules: the child wins on plain props, event handlers chain
 * (child first, then the slot's), className concatenates, style merges with
 * the child on top, and refs compose.
 */

type AnyProps = Record<string, unknown>;
type PossibleRef = ((node: unknown) => void) | { current: unknown } | null | undefined;

function setRef(ref: PossibleRef, node: unknown): void {
  if (typeof ref === "function") {
    ref(node);
  } else if (ref && typeof ref === "object") {
    ref.current = node;
  }
}

function composeRefs(...refs: PossibleRef[]) {
  return (node: unknown) => {
    for (const ref of refs) setRef(ref, node);
  };
}

function mergeProps(slotProps: AnyProps, childProps: AnyProps): AnyProps {
  // Child props win by default; the special cases below re-merge the props
  // where losing the slot's value would silently drop behavior or styling.
  const merged: AnyProps = { ...slotProps, ...childProps };

  for (const key of Object.keys(childProps)) {
    const slotValue = slotProps[key];
    const childValue = childProps[key];

    if (/^on[A-Z]/.test(key)) {
      if (typeof slotValue === "function" && typeof childValue === "function") {
        merged[key] = (...args: unknown[]) => {
          (childValue as (...a: unknown[]) => unknown)(...args);
          (slotValue as (...a: unknown[]) => unknown)(...args);
        };
      } else if (typeof slotValue === "function") {
        merged[key] = slotValue;
      }
    } else if (key === "style") {
      merged[key] = {
        ...(slotValue as Record<string, unknown> | undefined),
        ...(childValue as Record<string, unknown> | undefined),
      };
    } else if (key === "className") {
      merged[key] = [slotValue, childValue].filter(Boolean).join(" ");
    }
  }

  if (slotProps.ref !== undefined || childProps.ref !== undefined) {
    merged.ref = composeRefs(slotProps.ref as PossibleRef, childProps.ref as PossibleRef);
  }

  return merged;
}

export interface SlotProps {
  children?: ReactNode;
  [key: string]: unknown;
}

/** Render props onto the single child element instead of a wrapper element. */
export function Slot({ children, ...slotProps }: SlotProps) {
  if (!isValidElement(children)) return null;
  const element = children as ReactElement<AnyProps>;
  return cloneElement(element, mergeProps(slotProps, element.props));
}
