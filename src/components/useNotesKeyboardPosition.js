import { useEffect } from "react";

// Position the notes field and the controls below it within the keyboard viewport.
export default function useNotesKeyboardPosition(tableSelector) {
    useEffect(() => {
        const viewport = window.visualViewport;
        if (!viewport) return;
        let timer;
        let frame;
        let positioned = false;

        const positionNotes = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const field = document.activeElement;
                if (!window.matchMedia("(max-width: 768px)").matches ||
                    !field?.matches(`${tableSelector} .workout-notes textarea`)) return;
                const table = field.closest("table");
                const controls = table?.querySelector(".submitbtn, .SetControls");
                if (!controls) return;
                const bottom = table.querySelector(".submitbtn") || controls;
                const fieldRect = field.getBoundingClientRect();
                const bottomRect = bottom.getBoundingClientRect();
                const visibleTop = viewport.offsetTop;
                const visibleBottom = visibleTop + viewport.height;
                // When the keyboard leaves too little room, keep the field visible first.
                const maxScroll = fieldRect.top - visibleTop - 12;
                const delta = Math.min(bottomRect.bottom - visibleBottom + 16, maxScroll);
                positioned = true;
                if (Math.abs(delta) > 2) window.scrollBy({ top: delta, behavior: "smooth" });
            });
        };

        const schedulePosition = () => {
            if (positioned) return;
            clearTimeout(timer);
            timer = setTimeout(positionNotes, 150);
        };
        const onFocus = event => {
            if (!event.target.matches?.(`${tableSelector} .workout-notes textarea`)) return;
            positioned = false;
            schedulePosition();
        };
        const onPointerDown = event => {
            const field = event.target;
            if (!/Android/i.test(navigator.userAgent) ||
                !field.matches?.(`${tableSelector} .workout-notes textarea`) ||
                document.activeElement === field) return;
            event.preventDefault();
            field.focus({ preventScroll: true });
        };
        document.addEventListener("pointerdown", onPointerDown);
        document.addEventListener("focusin", onFocus);
        viewport.addEventListener("resize", schedulePosition);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            document.removeEventListener("focusin", onFocus);
            viewport.removeEventListener("resize", schedulePosition);
            clearTimeout(timer);
            cancelAnimationFrame(frame);
        };
    }, [tableSelector]);
}
