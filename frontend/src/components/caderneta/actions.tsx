import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { Pencil, Plus, UserX } from 'lucide-react'
import { FormField, StatusBadge } from './common'
import { api } from '@/lib/api'
import { useData, useSession } from '@/lib/session'
import type { Klass, Measure, Student } from '@/lib/tipos'
import { useNotifiedAction, useToast } from './toasts'

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Não foi possível guardar. Tente novamente.')
const numero = (id: string) => Number(id.replace(/\D/g, ''))

/** Estado de uma medida: editável por quem pode escrever, só leitura para a direção. */
export function MeasureStatus({ m }: { m: Measure }) {
  const notifyAction = useNotifiedAction()
  const { canWrite } = useSession(); const { reload } = useData(); const [err, setErr] = useState('')
  if (!canWrite) return <StatusBadge status={m.status} />
  async function change(estado: string) {
    setErr('')
    try { await notifyAction(() => api(`/medidas/${numero(m.id)}`, { method: 'PATCH', json: { estado } }), 'Estado da medida actualizado.'); await reload() } catch (e) { setErr(msg(e)) }
  }
  return <span className="inline-flex flex-col items-start gap-1">
    <select className="field !min-h-9 !w-auto !py-1 text-sm" aria-label={`Estado da medida: ${m.name}`} value={m.status} onChange={(e) => change(e.target.value)}>
      <option>Pendente</option><option>Cumprida</option><option>Incumprida</option>
    </select>
    {err && <span role="alert" className="text-xs text-[#a34442]">{err}</span>}
  </span>
}

/** Estado da ocorrência (Nova, Em curso, Resolvida). */
export function IncidentStatusControl({ incidentId, status }: { incidentId: string; status: string }) {
  const notifyAction = useNotifiedAction()
  const { canWrite } = useSession(); const { reload } = useData(); const [err, setErr] = useState('')
  if (!canWrite) return null
  async function change(estado: string) {
    setErr('')
    try { await notifyAction(() => api(`/ocorrencias/${numero(incidentId)}/estado`, { method: 'PATCH', json: { estado } }), 'Estado da ocorrência actualizado.'); await reload() } catch (e) { setErr(msg(e)) }
  }
  return <label className="ml-auto flex items-center gap-2 text-sm font-semibold">Alterar estado
    <select className="field !min-h-9 !w-auto !py-1" value={status} onChange={(e) => change(e.target.value)}>
      <option>Nova</option><option>Em curso</option><option>Resolvida</option>
    </select>{err && <span role="alert" className="text-xs font-normal text-[#a34442]">{err}</span>}
  </label>
}

/** Formulário para registar uma medida numa ocorrência. */
export function AddMeasure({ incidentId, incidentDate, students }: { incidentId: string; incidentDate: string; students: Student[] }) {
  const notifyAction = useNotifiedAction()
  const notify = useToast()
  const { canWrite } = useSession(); const { reload } = useData()
  const [open, setOpen] = useState(false); const [err, setErr] = useState(''); const [prazo, setPrazo] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<'aluno'|'descricao'|'prazo',string>>>({})
  if (!canWrite) return null
  if (!open) return <button className="btn btn-light mb-4" onClick={() => setOpen(true)}><Plus size={16} /> Adicionar medida</button>

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr('')
    const f = new FormData(e.currentTarget)
    const nextErrors: typeof fieldErrors = {}
    if (!students.length) nextErrors.aluno = 'Associe pelo menos um aluno à ocorrência antes de adicionar uma medida.'
    if (!String(f.get('descricao') || '').trim()) nextErrors.descricao = 'Indique a medida aplicada.'
    if (prazo && prazo < incidentDate) nextErrors.prazo = 'Escolha uma data igual ou posterior à data da ocorrência.'
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length) { notify('error', 'Verifique os campos assinalados.'); return }
    try {
      await notifyAction(() => api('/medidas', { method: 'POST', json: { ocorrenciaId: numero(incidentId), alunoId: Number(f.get('aluno')), descricao: f.get('descricao'), prazo: f.get('prazo') || null } }), 'Medida registada.')
      setOpen(false); await reload()
    } catch (e2) { setErr(msg(e2)) }
  }
  return <form noValidate onSubmit={submit} className="mb-4 flex flex-wrap items-end gap-3 rounded-lg bg-muted p-4">
    <div><FormField id="m-aluno" label="Aluno" error={fieldErrors.aluno}><select id="m-aluno" name="aluno" className="field" required>{students.map((s) => <option key={s.id} value={s.dbId}>{s.name}</option>)}</select></FormField></div>
    <div className="min-w-56 flex-1"><FormField id="m-desc" label="Medida aplicada" error={fieldErrors.descricao}><input id="m-desc" name="descricao" maxLength={255} className="field" placeholder="Ex.: Advertência escrita" required /></FormField></div>
    <div><FormField id="m-prazo" label="Prazo" error={fieldErrors.prazo}><input id="m-prazo" name="prazo" type="date" className="field" min={incidentDate} value={prazo} onChange={e => { const value = e.target.value; setPrazo(value); setFieldErrors(current => ({ ...current, prazo: value && value < incidentDate ? 'Escolha uma data igual ou posterior à data da ocorrência.' : undefined })) }} aria-describedby="m-prazo-ajuda" /> <p id="m-prazo-ajuda" className="text-xs text-muted-foreground">O prazo deve ser igual ou posterior à data da ocorrência ({incidentDate}).</p></FormField></div>
    <button className="btn btn-primary">Guardar medida</button><button type="button" className="btn btn-light" onClick={() => setOpen(false)}>Cancelar</button>
    {err && <p role="alert" className="w-full text-sm text-[#a34442]">{err}</p>}
  </form>
}

/** Editar e desactivar um aluno (o histórico mantém-se). */
export function StudentActions({ student }: { student: Student }) {
  const notifyAction = useNotifiedAction()
  const { canWrite } = useSession(); const { reload } = useData(); const nav = useNavigate()
  const [confirm, setConfirm] = useState(false); const [err, setErr] = useState('')
  if (!canWrite) return null
  async function desactivar() {
    try { await notifyAction(() => api(`/alunos/${student.dbId}`, { method: 'PATCH', json: { ativo: false } }), 'Aluno desactivado.'); await reload(); nav('/alunos') } catch (e) { setErr(msg(e)) }
  }
  return <div className="mb-5 flex flex-wrap items-center gap-3">
    <Link to={`/alunos/${student.id}/editar`} className="btn btn-light"><Pencil size={16} /> Editar aluno</Link>
    {!confirm ? <button className="btn btn-light" onClick={() => setConfirm(true)}><UserX size={16} /> Desactivar aluno</button>
      : <span className="flex items-center gap-2 rounded-lg bg-muted p-2 text-sm">O aluno deixa de aparecer nas listas, mas o histórico mantém-se.
        <button className="btn btn-primary" onClick={desactivar}>Confirmar</button><button className="btn btn-light" onClick={() => setConfirm(false)}>Cancelar</button></span>}
    {err && <p role="alert" className="text-sm text-[#a34442]">{err}</p>}
  </div>
}

export function ClassAdminBar() {
  const { isAdmin } = useSession()
  return isAdmin ? <div className="mb-4 flex justify-end"><Link to="/turmas/nova" className="btn btn-primary"><Plus size={16} /> Nova turma</Link></div> : null
}
export function ClassActions({ c }: { c: Klass }) {
  const { isAdmin } = useSession()
  return isAdmin && c.id ? <div className="mb-4"><Link to={`/turmas/${c.id}/editar`} className="btn btn-light"><Pencil size={16} /> Editar turma</Link></div> : null
}
