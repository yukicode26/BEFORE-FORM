import { useCallback, useId, useState, type ReactNode } from 'react';
import { Dialog as AriaDialog, DialogTrigger, Heading, Modal, ModalOverlay, Pressable } from 'react-aria-components/Modal';
import { Button } from '../Button/Button';

type DialogProps = {
  triggerLabel: string;
  title: string;
  description?: string;
  children: ReactNode | ((close: () => void) => ReactNode);
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  dismissOnOutsideClick?: boolean;
};

export function Dialog({
  triggerLabel,
  title,
  description,
  children,
  open,
  defaultOpen,
  onOpenChange,
  dismissOnOutsideClick = false,
}: DialogProps) {
  const descriptionId = useId();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const themeAnchor = useCallback((node: HTMLSpanElement | null) => {
    if (!node) return;
    const updateTheme = () => {
      const scope = node.closest('[data-theme="light"], [data-theme="dark"]');
      setTheme(scope?.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
    };
    updateTheme();
    // The overlay is portalled to the body, outside the trigger's theme scope.
    const observer = new MutationObserver(updateTheme);
    for (let parent = node.parentElement; parent; parent = parent.parentElement) {
      observer.observe(parent, { attributes: true, attributeFilter: ['data-theme'] });
    }
    return () => observer.disconnect();
  }, []);

  return (
    <DialogTrigger isOpen={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <span ref={themeAnchor}>
        <Pressable>
          <Button aria-haspopup="dialog">{triggerLabel}</Button>
        </Pressable>
      </span>
      <ModalOverlay
        data-theme={theme}
        isDismissable={dismissOnOutsideClick}
        className="fixed inset-0 z-50 grid grid-rows-[minmax(0,1fr)] place-items-center bg-modal-backdrop/65 p-4"
      >
        <Modal className="max-h-full w-full max-w-lg overflow-y-auto overscroll-contain rounded-lg border border-border bg-surface text-foreground shadow-lg">
          <AriaDialog aria-describedby={description ? descriptionId : undefined} className="space-y-4 p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring sm:p-6">
            {({ close }) => (
              <>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <Heading slot="title" level={2} className="text-heading-2">{title}</Heading>
                  <Button variant="secondary" size="small" onClick={close}>Close</Button>
                </div>
                {description && <p id={descriptionId} className="text-body text-muted">{description}</p>}
                {typeof children === 'function' ? children(close) : children}
              </>
            )}
          </AriaDialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
}
