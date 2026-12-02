// @vitest-environment node
/**
 * The modal family must render on the server. `useRestoreFocus` reads the
 * focused element in a state initializer; on the server there is no DOM, and
 * a bare `x instanceof HTMLElement` throws `ReferenceError: HTMLElement is not
 * defined` — which broke the blog's `next build` prerender. This file runs in
 * Node (no jsdom globals) so that regression can't hide behind jsdom.
 */
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  BottomSheet,
  BottomSheetContent,
  BottomSheetTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../src/react/client';

describe('modal family renders without a DOM', () => {
  test('no DOM globals in this environment', () => {
    expect(typeof document).toBe('undefined');
    expect(typeof HTMLElement).toBe('undefined');
  });

  test.each([false, true])('Dialog (defaultOpen=%s)', (open) => {
    expect(() =>
      renderToString(
        <Dialog defaultOpen={open}>
          <DialogContent>
            <DialogTitle>Título</DialogTitle>
            <DialogDescription>Descrição</DialogDescription>
          </DialogContent>
        </Dialog>,
      ),
    ).not.toThrow();
  });

  test.each([false, true])('AlertDialog (defaultOpen=%s)', (open) => {
    expect(() =>
      renderToString(
        <AlertDialog defaultOpen={open}>
          <AlertDialogContent>
            <AlertDialogTitle>Título</AlertDialogTitle>
            <AlertDialogDescription>Descrição</AlertDialogDescription>
          </AlertDialogContent>
        </AlertDialog>,
      ),
    ).not.toThrow();
  });

  test.each([false, true])('BottomSheet (defaultOpen=%s)', (open) => {
    expect(() =>
      renderToString(
        <BottomSheet defaultOpen={open}>
          <BottomSheetContent>
            <BottomSheetTitle>Título</BottomSheetTitle>
          </BottomSheetContent>
        </BottomSheet>,
      ),
    ).not.toThrow();
  });
});
