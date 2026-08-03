/**
 * Shared shape for `useActionState` results.
 *
 * Kept out of the `"use server"` modules because those may only export async
 * functions — a type export is erased at build, but keeping the boundary clean
 * avoids relying on that.
 */
export type ActionState = {
  error?: string;
  notice?: string;
  /**
   * Populated exactly once, by TOTP enrolment. Recovery codes are displayed by
   * the page that triggered the action rather than carried through a redirect,
   * so they never touch a URL or a cookie.
   */
  recoveryCodes?: string[];
};

export const EMPTY_STATE: ActionState = {};
