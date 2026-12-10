import { useMediaQuery } from './useMediaQuery'

/** True on devices without a fine, hovering pointer (phones, most tablets). */
export function useIsTouch(): boolean {
  return !useMediaQuery('(hover: hover) and (pointer: fine)')
}
