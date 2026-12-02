import { useEffect, useRef, type ReactNode } from "react";

interface SheetProps {
  title: string;
  meta?: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}

/** Hoja inferior del diseño: scrim, Escape, foco inicial y foco al primer control. */
export function Sheet({ title, meta, closeLabel, onClose, children }: SheetProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const focusable = ref.current?.querySelector<HTMLElement>(
      ".chip[aria-pressed='true'], .teacher[aria-checked='true'], button, input",
    );
    focusable?.focus();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      <button className="scrim" type="button" tabIndex={-1} aria-label={closeLabel} onClick={onClose} />
      <section
        ref={ref}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        aria-describedby={meta ? "sheet-meta" : undefined}
      >
        <button className="close" type="button" aria-label={closeLabel} onClick={onClose}>
          ×
        </button>
        <h2 id="sheet-title">{title}</h2>
        {meta ? (
          <p className="meta" id="sheet-meta">
            {meta}
          </p>
        ) : null}
        {children}
      </section>
    </>
  );
}

interface PickerProps {
  id: string;
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}

/** Hoja de selección (asociación, idioma): overlay con la misma mecánica. */
export function Picker({ id, title, closeLabel, onClose, children }: PickerProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      id={id}
      className="picker"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="picker-sheet" role="dialog" aria-modal="true" aria-labelledby={`${id}-title`}>
        <button className="close" type="button" aria-label={closeLabel} onClick={onClose}>
          ×
        </button>
        <p className="picker-title" id={`${id}-title`}>
          {title}
        </p>
        {children}
      </div>
    </div>
  );
}
