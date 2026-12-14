import { useEffect, useRef } from 'react';

// Keep keyboard focus inside an open dialog.
export function useDialog(onClose) {
    const ref = useRef(null);
    const closeRef = useRef(onClose);
    useEffect(() => { closeRef.current = onClose; }, [onClose]);
    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        const previous = document.activeElement;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const getItems = () => [...dialog.querySelectorAll('button, input, select, textarea, a[href], [tabindex]')]
            .filter(item => !item.disabled && item.tabIndex >= 0 && item.getClientRects().length);
        (getItems()[0] || dialog).focus();
        function handleKey(event) {
            if (event.key === 'Escape') {
                event.preventDefault();
                closeRef.current();
            } else if (event.key === 'Tab') {
                const items = getItems();
                const first = items[0];
                const last = items[items.length - 1];
                if (!first) {
                    event.preventDefault();
                    dialog.focus();
                } else if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
                    event.preventDefault();
                    first.focus();
                }
            }
        }
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('keydown', handleKey);
            document.body.style.overflow = previousOverflow;
            if (previous?.isConnected) previous.focus();
        };
    }, []);
    return ref;
}
