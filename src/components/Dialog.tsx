import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

export function Dialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
  return <dialog ref={dialog} aria-label={title} onCancel={close}>
    <div className="spread"><h2>{title}</h2><button type="button" aria-label="Tutup dialog" className="plain" onClick={close}><X size={20} /></button></div>
    {children}
  </dialog>
}
