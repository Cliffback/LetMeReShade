// Stand-ins for the @decky/ui components the plugin uses. The real ones come
// from Steam's webpack bundle at runtime, so they can't be imported outside
// Steam. These copy the props the plugin passes and roughly match the Quick
// Access Menu look (see harness/steam.css). The goal is a stable frame around
// the plugin's own markup, not a pixel-perfect copy of Steam.

import {
  cloneElement,
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react';

// ---------------------------------------------------------------- layout

export function PanelSection({
  title,
  children,
}: {
  title?: string;
  children?: ReactNode;
}) {
  return (
    <section className="qam-section" data-section={title}>
      {title && <div className="qam-section-title">{title}</div>}
      {children}
    </section>
  );
}

export function PanelSectionRow({ children }: { children?: ReactNode }) {
  return <div className="qam-row">{children}</div>;
}

function Field({
  label,
  description,
  children,
  childrenBelow,
  disabled,
}: {
  label?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  childrenBelow?: boolean;
  disabled?: boolean;
}) {
  return (
    <div
      className={`qam-field${childrenBelow ? ' below' : ''}${disabled ? ' disabled' : ''}`}
    >
      {(label || !childrenBelow) && (
        <div className="qam-field-head">
          {label && <div className="qam-field-label">{label}</div>}
          {!childrenBelow && (
            <div className="qam-field-control">{children}</div>
          )}
        </div>
      )}
      {childrenBelow && <div className="qam-field-control">{children}</div>}
      {description && (
        <div className="qam-field-description">{description}</div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- controls

export function ButtonItem({
  label,
  description,
  layout,
  onClick,
  disabled,
  children,
}: {
  label?: ReactNode;
  description?: ReactNode;
  layout?: 'below' | 'inline';
  onClick?: (e: unknown) => void;
  disabled?: boolean;
  children?: ReactNode;
}) {
  return (
    <Field
      label={label}
      description={description}
      childrenBelow={layout === 'below'}
      disabled={disabled}
    >
      <button
        type="button"
        className="qam-button"
        disabled={disabled}
        onClick={onClick}
      >
        {children}
      </button>
    </Field>
  );
}

export function ToggleField({
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  label?: ReactNode;
  description?: ReactNode;
  checked: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
}) {
  return (
    <Field label={label} description={description} disabled={disabled}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={typeof label === 'string' ? label : undefined}
        className={`qam-toggle${checked ? ' on' : ''}`}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
      >
        <span className="qam-toggle-knob" />
      </button>
    </Field>
  );
}

interface DropdownOption {
  data: unknown;
  label: ReactNode;
}

export function DropdownItem({
  label,
  description,
  rgOptions,
  selectedOption,
  onChange,
  strDefaultLabel,
  disabled,
  layout,
}: {
  label?: ReactNode;
  description?: ReactNode;
  layout?: 'below' | 'inline';
  rgOptions: DropdownOption[];
  selectedOption?: unknown;
  onChange?: (option: DropdownOption) => void;
  strDefaultLabel?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const selected = rgOptions.find((o) => o.data === selectedOption);

  return (
    // Like Decky, the default layout is inline: a narrow control beside the
    // label. Only layout="below" gives the dropdown the full row.
    <Field
      label={label}
      description={description}
      childrenBelow={layout === 'below'}
    >
      <div className="qam-dropdown">
        <button
          type="button"
          className="qam-button qam-dropdown-button"
          aria-haspopup="listbox"
          aria-expanded={open}
          disabled={disabled}
          onClick={() => setOpen(!open)}
        >
          <span className="qam-dropdown-label">
            {selected ? selected.label : strDefaultLabel}
          </span>
          <span className="qam-dropdown-chevron" aria-hidden>
            ▾
          </span>
        </button>
        {open && (
          <div className="qam-dropdown-menu" role="listbox">
            {rgOptions.map((option, i) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: option data can be any value
                key={i}
                role="option"
                tabIndex={-1}
                aria-selected={option === selected}
                className="qam-dropdown-option"
                onClick={() => {
                  setOpen(false);
                  onChange?.(option);
                }}
                onKeyDown={() => {}}
              >
                {option.label}
              </div>
            ))}
          </div>
        )}
      </div>
    </Field>
  );
}

// ---------------------------------------------------------------- modals

type ModalEntry = { id: number; element: ReactElement };

let modals: ModalEntry[] = [];
let nextModalId = 1;
const listeners = new Set<() => void>();

function setModals(next: ModalEntry[]) {
  modals = next;
  for (const l of listeners) l();
}

const CloseModalContext = createContext<() => void>(() => {});

export function showModal(element: ReactElement) {
  const id = nextModalId++;
  const close = () => setModals(modals.filter((m) => m.id !== id));
  setModals([...modals, { id, element }]);
  return {
    Close: close,
    Update: (next: ReactElement) =>
      setModals(modals.map((m) => (m.id === id ? { id, element: next } : m))),
  };
}

/** Renders open modals. Mounted once by the harness. */
export function ModalHost() {
  const current = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => modals,
  );
  return (
    <>
      {current.map(({ id, element }) => {
        const close = () => setModals(modals.filter((m) => m.id !== id));
        return (
          <CloseModalContext.Provider key={id} value={close}>
            <div className="qam-modal-overlay">
              {cloneElement(
                element as ReactElement<{ closeModal?: () => void }>,
                {
                  closeModal: close,
                },
              )}
            </div>
          </CloseModalContext.Provider>
        );
      })}
    </>
  );
}

export function ConfirmModal({
  strTitle,
  strDescription,
  strOKButtonText = 'Confirm',
  strCancelButtonText = 'Cancel',
  onOK,
  onCancel,
  bOKDisabled,
  closeModal,
}: {
  strTitle?: ReactNode;
  strDescription?: ReactNode;
  strOKButtonText?: ReactNode;
  strCancelButtonText?: ReactNode;
  onOK?: () => void;
  onCancel?: () => void;
  bOKDisabled?: boolean;
  closeModal?: () => void;
}) {
  const contextClose = useContext(CloseModalContext);
  const close = closeModal ?? contextClose;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel?.();
        close();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel, close]);

  return (
    <div className="qam-modal" role="dialog" aria-modal>
      {strTitle && <div className="qam-modal-title">{strTitle}</div>}
      <div className="qam-modal-body">{strDescription}</div>
      <div className="qam-modal-buttons">
        <button
          type="button"
          className="qam-button qam-button-primary"
          disabled={bOKDisabled}
          onClick={() => {
            onOK?.();
            close();
          }}
        >
          {strOKButtonText}
        </button>
        <button
          type="button"
          className="qam-button"
          onClick={() => {
            onCancel?.();
            close();
          }}
        >
          {strCancelButtonText}
        </button>
      </div>
    </div>
  );
}
