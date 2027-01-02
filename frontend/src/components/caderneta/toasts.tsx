import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { CheckCircle2, CircleAlert, X } from 'lucide-react'

type ToastKind = 'success' | 'error'
type Toast = { id: number; kind: ToastKind; message: string }
type Notify = (kind: ToastKind, message: string) => void

const ToastContext = createContext<Notify>(() => {})
export const useToast = () => useContext(ToastContext)

function ToastMessage({ toast, dismiss }: { toast: Toast; dismiss: (id: number) => void }) {
  useEffect(() => {
    const timer = window.setTimeout(() => dismiss(toast.id), toast.kind === 'error' ? 8000 : 5000)
    return () => window.clearTimeout(timer)
  }, [toast.id, toast.kind, dismiss])

  const Icon = toast.kind === 'success' ? CheckCircle2 : CircleAlert
  return <div role={toast.kind === 'error' ? 'alert' : 'status'} className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-lg ${toast.kind === 'success' ? 'border-emerald-300 bg-emerald-50 text-emerald-950' : 'border-red-300 bg-red-50 text-red-950'}`}>
    <Icon size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
    <div className="min-w-0 flex-1 text-sm"><strong className="block">{toast.kind === 'success' ? 'Sucesso' : 'Erro'}</strong><p className="break-words">{toast.message}</p></div>
    <button type="button" onClick={() => dismiss(toast.id)} aria-label="Fechar notificação" className="rounded p-1 hover:bg-black/10 focus-visible:outline-2"><X size={16} aria-hidden="true" /></button>
  </div>
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(0)
  const notify = useCallback<Notify>((kind, message) => {
    const toast = { id: ++nextId.current, kind, message }
    setToasts(current => [...current, toast].slice(-4))
  }, [])
  const dismiss = useCallback((id: number) => setToasts(current => current.filter(toast => toast.id !== id)), [])

  return <ToastContext.Provider value={notify}>
    {children}
    <div aria-label="Notificações" className="pointer-events-none fixed bottom-20 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 md:bottom-5">
      {toasts.map(toast => <ToastMessage key={toast.id} toast={toast} dismiss={dismiss} />)}
    </div>
  </ToastContext.Provider>
}

export function useNotifiedAction() {
  const notify = useContext(ToastContext)
  return useCallback(async <T,>(action: () => Promise<T>, success: string): Promise<T> => {
    try {
      const result = await action()
      notify('success', success)
      return result
    } catch (error) {
      notify('error', error instanceof Error ? error.message : 'Não foi possível concluir a operação. Tente novamente.')
      throw error
    }
  }, [notify])
}
