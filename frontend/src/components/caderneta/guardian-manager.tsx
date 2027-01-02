import { useEffect, useState, type FormEvent } from 'react'
import { api } from '@/lib/api'
import { useData, useSession } from '@/lib/session'
import { useNotifiedAction, useToast } from './toasts'

type Guardian = { id: number; nome: string; telefone: string | null; parentesco?: string | null }
const mensagem = (e: unknown) => e instanceof Error ? e.message : 'Não foi possível concluir a operação.'

export function GuardianManager({ studentId }: { studentId?: number }) {
  const notifyAction = useNotifiedAction()
  const notify = useToast()
  const { canWrite } = useSession()
  const { reload } = useData()
  const [linked, setLinked] = useState<Guardian[]>([])
  const [available, setAvailable] = useState<Guardian[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'existing' | 'new'>('existing')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<'encarregadoId'|'nome'|'telefone'|'parentesco',string>>>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true); setError(''); setOpen(false)
    if (!studentId) { setLoading(false); return }
    api<{ encarregados: Guardian[] }>(`/alunos/${studentId}`)
      .then(r => { if (active) setLinked(r.encarregados) })
      .catch(e => { if (active) setError(mensagem(e)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [studentId])

  async function abrir() {
    setError('')
    try {
      setAvailable(await api<Guardian[]>('/alunos/encarregados'))
      setMode('existing'); setOpen(true)
    } catch (e) { setError(mensagem(e)) }
  }

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!studentId || saving) return
    const f = new FormData(e.currentTarget)
    const nextErrors: typeof fieldErrors = {}
    if (mode === 'existing' && !f.get('encarregadoId')) nextErrors.encarregadoId = 'Seleccione um encarregado de educação.'
    if (mode === 'new' && !String(f.get('nome') || '').trim()) nextErrors.nome = 'Indique o nome do encarregado de educação.'
    if (mode === 'new' && !String(f.get('telefone') || '').trim()) nextErrors.telefone = 'Indique o telefone do encarregado.'
    if (!String(f.get('parentesco') || '').trim()) nextErrors.parentesco = 'Indique o parentesco com este aluno.'
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length) { notify('error', 'Verifique os campos assinalados.'); return }
    const dados = mode === 'existing'
      ? { encarregadoId: Number(f.get('encarregadoId')), parentesco: f.get('parentesco') }
      : { nome: f.get('nome'), telefone: f.get('telefone'), parentesco: f.get('parentesco') }
    setSaving(true); setError('')
    try {
      await notifyAction(() => api(`/alunos/${studentId}/encarregados`, { method: 'POST', json: dados }), 'Encarregado associado ao aluno.')
      const perfil = await api<{ encarregados: Guardian[] }>(`/alunos/${studentId}`)
      setLinked(perfil.encarregados); setOpen(false); await reload()
    } catch (err) { setError(mensagem(err)) } finally { setSaving(false) }
  }

  return <section className="card p-5">
    <h2 className="font-bold">Encarregados de educação</h2>
    {loading ? <p role="status" className="mt-3">A carregar...</p> : linked.length ?
      <ul className="mt-3 flex flex-col gap-3">{linked.map(e => <li key={e.id}>
        <strong>{e.nome}</strong><p className="text-sm">Parentesco — {e.parentesco || 'Não indicado'}</p>
        <p className="text-sm">Telefone — {e.telefone || 'Não indicado'}</p>
      </li>)}</ul> : <p className="mt-3 text-sm">Sem encarregados associados.</p>}
    {canWrite && studentId && (open ? <form noValidate onSubmit={guardar} className="mt-4 grid gap-3">
      <label className="text-sm">Tipo de associação
        <select className="field" value={mode} onChange={e => { setMode(e.target.value as 'existing' | 'new'); setError(''); setFieldErrors({}) }}>
          <option value="existing">Associar encarregado existente</option><option value="new">Registar novo encarregado</option>
        </select>
      </label>
      {mode === 'existing' ? <label className="text-sm">Encarregado
        <select className="field" name="encarregadoId" required defaultValue="" aria-invalid={!!fieldErrors.encarregadoId} aria-describedby={fieldErrors.encarregadoId ? 'guardian-link-error' : undefined}><option value="" disabled>Seleccione</option>
          {available.filter(e => !linked.some(l => l.id === e.id)).map(e => <option key={e.id} value={e.id}>{e.nome} — {e.telefone || 'Sem telefone'}</option>)}
        </select>{fieldErrors.encarregadoId&&<span id="guardian-link-error" role="alert" aria-live="assertive" className="block text-xs text-[#a34442]">{fieldErrors.encarregadoId}</span>}</label> : <>
        <label className="text-sm">Nome<input name="nome" className="field" maxLength={120} required aria-invalid={!!fieldErrors.nome} aria-describedby={fieldErrors.nome ? 'guardian-name-error' : undefined} />{fieldErrors.nome&&<span id="guardian-name-error" role="alert" aria-live="assertive" className="block text-xs text-[#a34442]">{fieldErrors.nome}</span>}</label>
        <label className="text-sm">Telefone<input name="telefone" type="tel" className="field" maxLength={25} required aria-invalid={!!fieldErrors.telefone} aria-describedby={fieldErrors.telefone ? 'guardian-phone-error' : undefined} />{fieldErrors.telefone&&<span id="guardian-phone-error" role="alert" aria-live="assertive" className="block text-xs text-[#a34442]">{fieldErrors.telefone}</span>}</label>
      </>}
      <label className="text-sm">Parentesco com este aluno<input name="parentesco" className="field" placeholder="Ex.: mãe, pai, tio" maxLength={30} required aria-invalid={!!fieldErrors.parentesco} aria-describedby={fieldErrors.parentesco ? 'guardian-relation-error' : undefined} />{fieldErrors.parentesco&&<span id="guardian-relation-error" role="alert" aria-live="assertive" className="block text-xs text-[#a34442]">{fieldErrors.parentesco}</span>}</label>
      <div className="flex gap-2"><button className="btn btn-primary" disabled={saving}>Guardar associação</button>
        <button type="button" className="btn btn-light" onClick={() => setOpen(false)}>Cancelar</button></div>
    </form> : <button type="button" className="btn btn-light mt-4" onClick={abrir}>Adicionar encarregado</button>)}
    {error && <p role="alert" className="mt-3 text-sm text-[#a34442]">{error}</p>}
  </section>
}
