import type { JSX as Solid } from '@solidjs/web/jsx-runtime';

/**
 * Solid's JSX types with no intrinsic tags: a raw element is a type error, so UI
 * is built from components. `JSX.Element` stays Solid's, so components accept
 * these children. Set as tsconfig `jsxImportSource`: `@vibespa/eslint-plugin/jsx`.
 */
export namespace JSX {
  type Element = Solid.Element;
  type ElementClass = Solid.ElementClass;
  type ElementAttributesProperty = Solid.ElementAttributesProperty;
  type ElementChildrenAttribute = Solid.ElementChildrenAttribute;
  type IntrinsicAttributes = Solid.IntrinsicAttributes;
  type IntrinsicElements = Record<never, never>;
}
