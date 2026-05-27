export type ThemeId = 'minimal' | 'forest' | 'cosmos' | 'cafe';

export type Theme = {
  id: ThemeId;
  /** Display name shown in the theme picker UI. */
  name: string;
  /**
   * CSS custom property values applied to :root when the theme is active.
   * Keys must include the `--` prefix, e.g. `'--color-bg': '#faf8f4'`.
   */
  cssVars: Record<string, string>;
  /**
   * Tailwind utility class(es) applied to the decorator layer that wraps
   * each PDF page. Controls background texture, border, etc.
   */
  decoratorClass: string;
};
