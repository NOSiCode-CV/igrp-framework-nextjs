/**
 * Tailwind class mappings for color variants (outline, solid, soft).
 * Used for badges, alerts, cards, etc.
 *
 * All classes use semantic tokens from tokens.css. Dark mode is handled
 * automatically by token theming — never reintroduce raw palette colors
 * (e.g. `bg-emerald-500`, `text-red-600 dark:text-red-400`) here.
 *
 * Variant slot conventions:
 * - `outline`: transparent bg, colored text + border (low-emphasis chip)
 * - `solid`:   filled bg with high-contrast foreground (emphasis CTA)
 * - `soft`:    tinted bg (10% opacity) with colored text (info chip)
 *
 * Slot keys of note:
 * - `bg`:       background including any interactive state (`hover:`, …).
 * - `bgStatic`: the same background with interactive states removed, for
 *               non-interactive surfaces (cards, panels). Keep it in sync with
 *               `bg` — `colors.test.ts` asserts it carries no state variants.
 */
export const IGRPColors = {
  outline: {
    primary: {
      bg: "bg-transparent",
      bgStatic: "bg-transparent",
      text: "text-link",
      border: "border-primary",
      bgForeground: "bg-primary",
      badge: "text-link border-link",
      textCard: "text-link",
      bgCardIcon: "bg-primary/10",
      borderCard: "border-primary",
      alert: "text-link bg-transparent border-primary/50",
    },
    success: {
      bg: "bg-transparent",
      bgStatic: "bg-transparent",
      text: "text-success",
      border: "border-success",
      bgForeground: "bg-success",
      badge: "text-success bg-transparent border-success",
      textCard: "text-success",
      bgCardIcon: "bg-success/10",
      borderCard: "border-success",
      alert: "text-success bg-transparent border-success/50",
    },
    destructive: {
      bg: "bg-transparent",
      bgStatic: "bg-transparent",
      text: "text-destructive",
      border: "border-destructive",
      bgForeground: "bg-destructive",
      badge: "text-destructive bg-transparent border-destructive",
      textCard: "text-destructive",
      bgCardIcon: "bg-destructive/10",
      borderCard: "border-destructive",
      alert: "text-destructive bg-transparent border-destructive/50",
    },
    warning: {
      bg: "bg-transparent",
      bgStatic: "bg-transparent",
      text: "text-warning",
      border: "border-warning",
      bgForeground: "bg-warning",
      badge: "text-warning bg-transparent border-warning",
      textCard: "text-warning",
      bgCardIcon: "bg-warning/10",
      borderCard: "border-warning",
      alert: "text-warning bg-transparent border-warning/50",
    },
    info: {
      bg: "bg-transparent",
      bgStatic: "bg-transparent",
      text: "text-info",
      border: "border-info",
      bgForeground: "bg-info",
      badge: "text-info bg-transparent border-info",
      textCard: "text-info",
      bgCardIcon: "bg-info/10",
      borderCard: "border-info",
      alert: "text-info bg-transparent border-info/50",
    },
    secondary: {
      bg: "bg-transparent",
      bgStatic: "bg-transparent",
      text: "text-muted-foreground",
      border: "border-border",
      bgForeground: "bg-muted-foreground",
      badge: "text-muted-foreground bg-transparent border-border",
      textCard: "text-muted-foreground",
      bgCardIcon: "bg-muted",
      borderCard: "border-border",
      alert: "text-muted-foreground bg-transparent border-border",
    },
    indigo: {
      bg: "bg-transparent",
      bgStatic: "bg-transparent",
      text: "text-indigo",
      border: "border-indigo",
      bgForeground: "bg-indigo",
      badge: "text-indigo bg-transparent border-indigo",
      textCard: "text-indigo",
      bgCardIcon: "bg-indigo/10",
      borderCard: "border-indigo",
      alert: "text-indigo bg-transparent border-indigo/50",
    },
  },
  solid: {
    primary: {
      bg: "bg-primary hover:bg-primary/90",
      bgStatic: "bg-primary",
      text: "text-primary-foreground",
      border: "border-primary",
      bgForeground: "bg-primary",
      badge: "text-primary-foreground bg-primary border-primary",
      textCard: "text-link",
      bgCardIcon: "bg-primary",
      borderCard: "border-primary",
      alert: "text-primary-foreground bg-primary border-primary/50",
    },
    success: {
      bg: "bg-success hover:bg-success/90",
      bgStatic: "bg-success",
      text: "text-success-foreground",
      border: "border-success",
      bgForeground: "bg-success",
      badge: "text-success-foreground bg-success border-success",
      textCard: "text-success",
      bgCardIcon: "bg-success",
      borderCard: "border-success",
      alert: "text-success-foreground bg-success border-success/50",
    },
    destructive: {
      bg: "bg-destructive-solid hover:bg-destructive-solid-hover",
      bgStatic: "bg-destructive-solid",
      text: "text-destructive-foreground",
      border: "border-destructive",
      bgForeground: "bg-destructive",
      badge: "text-destructive-foreground bg-destructive-solid border-destructive-solid",
      textCard: "text-destructive",
      bgCardIcon: "bg-destructive-solid",
      borderCard: "border-destructive",
      alert: "text-destructive-foreground bg-destructive-solid border-destructive/50",
    },
    warning: {
      bg: "bg-warning hover:bg-warning/90",
      bgStatic: "bg-warning",
      text: "text-warning-foreground",
      border: "border-warning",
      bgForeground: "bg-warning",
      badge: "text-warning-foreground bg-warning border-warning",
      textCard: "text-warning",
      bgCardIcon: "bg-warning",
      borderCard: "border-warning",
      alert: "text-warning-foreground bg-warning border-warning/50",
    },
    info: {
      bg: "bg-info hover:bg-info/90",
      bgStatic: "bg-info",
      text: "text-info-foreground",
      border: "border-info",
      bgForeground: "bg-info",
      badge: "text-info-foreground bg-info border-info",
      textCard: "text-info",
      bgCardIcon: "bg-info",
      borderCard: "border-info",
      alert: "text-info-foreground bg-info border-info/50",
    },
    secondary: {
      bg: "bg-secondary hover:bg-secondary/80",
      bgStatic: "bg-secondary",
      text: "text-secondary-foreground",
      border: "border-border",
      bgForeground: "bg-muted-foreground",
      badge: "text-secondary-foreground bg-secondary border-border",
      textCard: "text-muted-foreground",
      bgCardIcon: "bg-muted",
      borderCard: "border-border",
      alert: "text-secondary-foreground bg-secondary border-border",
    },
    indigo: {
      bg: "bg-indigo hover:bg-indigo/90",
      bgStatic: "bg-indigo",
      text: "text-indigo-foreground",
      border: "border-indigo",
      bgForeground: "bg-indigo",
      badge: "text-indigo-foreground bg-indigo border-indigo",
      textCard: "text-indigo",
      bgCardIcon: "bg-indigo",
      borderCard: "border-indigo",
      alert: "text-indigo-foreground bg-indigo border-indigo/50",
    },
  },
  soft: {
    primary: {
      bg: "bg-primary/5",
      bgStatic: "bg-primary/5",
      text: "text-link",
      border: "border-transparent",
      bgForeground: "bg-primary",
      badge: "text-link border-transparent bg-[color-mix(in_oklch,var(--primary)_14%,var(--card))]",
      textCard: "text-link",
      bgCardIcon: "bg-primary",
      borderCard: "border-primary",
      alert: "text-link bg-primary/5 border-primary/20",
    },
    success: {
      bg: "bg-success/5",
      bgStatic: "bg-success/5",
      text: "text-success",
      border: "border-transparent",
      bgForeground: "bg-success",
      badge: "text-success border-transparent bg-[color-mix(in_oklch,var(--success)_14%,var(--card))]",
      textCard: "text-success",
      bgCardIcon: "bg-success",
      borderCard: "border-success",
      alert: "text-success bg-success/5 border-success/20",
    },
    destructive: {
      bg: "bg-destructive/5",
      bgStatic: "bg-destructive/5",
      text: "text-destructive",
      border: "border-transparent",
      bgForeground: "bg-destructive",
      badge: "text-destructive border-transparent bg-[color-mix(in_oklch,var(--destructive)_14%,var(--card))]",
      textCard: "text-destructive",
      bgCardIcon: "bg-destructive",
      borderCard: "border-destructive",
      alert: "text-destructive bg-destructive/5 border-destructive/20",
    },
    warning: {
      bg: "bg-warning/5",
      bgStatic: "bg-warning/5",
      text: "text-warning",
      border: "border-transparent",
      bgForeground: "bg-warning",
      badge: "text-warning border-transparent bg-[color-mix(in_oklch,var(--warning)_14%,var(--card))]",
      textCard: "text-warning",
      bgCardIcon: "bg-warning",
      borderCard: "border-warning",
      alert: "text-warning bg-warning/5 border-warning/20",
    },
    info: {
      bg: "bg-info/5",
      bgStatic: "bg-info/5",
      text: "text-info",
      border: "border-transparent",
      bgForeground: "bg-info",
      badge: "text-info border-transparent bg-[color-mix(in_oklch,var(--info)_14%,var(--card))]",
      textCard: "text-info",
      bgCardIcon: "bg-info",
      borderCard: "border-info",
      alert: "text-info bg-info/5 border-info/20",
    },
    secondary: {
      bg: "bg-muted",
      bgStatic: "bg-muted",
      text: "text-muted-foreground",
      border: "border-transparent",
      bgForeground: "bg-muted-foreground",
      badge:
        "text-muted-foreground border-transparent bg-[color-mix(in_oklch,var(--muted-foreground)_14%,var(--card))]",
      textCard: "text-muted-foreground",
      bgCardIcon: "bg-muted",
      borderCard: "border-border",
      alert: "text-muted-foreground bg-muted border-border",
    },
    indigo: {
      bg: "bg-indigo/5",
      bgStatic: "bg-indigo/5",
      text: "text-indigo",
      border: "border-transparent",
      bgForeground: "bg-indigo",
      badge: "text-indigo border-transparent bg-[color-mix(in_oklch,var(--indigo)_10%,var(--card))]",
      textCard: "text-indigo",
      bgCardIcon: "bg-indigo",
      borderCard: "border-indigo",
      alert: "text-indigo bg-indigo/5 border-indigo/20",
    },
  },
}

/** Type of IGRPColors object. */
export type IGRPColorType = typeof IGRPColors
/** Color role (outline, solid, soft). */
export type IGRPColorRole = keyof IGRPColorType
/** Color variant (primary, success, destructive, etc.). */
export type IGRPColorVariants = keyof IGRPColorType["solid"]
/** All color variant keys. */
export const IGRPColorObjectVariants = Object.keys(IGRPColors.solid) as IGRPColorVariants[]
/** All color role keys. */
export const IGRPColorObjectRole = Object.keys(IGRPColors) as IGRPColorRole[]

/**
 * Returns the text class for a color variant on a neutral background (outline style).
 * For text on a filled background use `IGRPColors.solid[value].text`.
 */
export const igrpColorText = (value: IGRPColorVariants) => {
  return IGRPColors.outline[value].text
}
