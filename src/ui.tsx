import { useRef, useEffect, type ReactNode } from "react";
import { X, type LucideIcon } from "lucide-react";
export function IconButton({
  icon: Icon,
  label,
  action,
  disabled = false,
}: {
  icon: LucideIcon;
  label: string;
  action: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className="icon"
      aria-label={label}
      title={label}
      onClick={action}
      disabled={disabled}
    >
      <Icon />
    </button>
  );
}
export function Modal({
  title,
  close,
  children,
  exit,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  exit: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog ref={ref} onCancel={close} aria-label={title}>
      <div className="between">
        <h2>{title}</h2>
        <IconButton label={exit} icon={X} action={close} />
      </div>
      {children}
    </dialog>
  );
}
