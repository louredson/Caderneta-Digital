import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { api } from '@/lib/api'
import { formatDate } from '@/lib/tipos'
import { useSession } from '@/lib/session'
import { FormField, PageHeader } from './common'
import { useNotifiedAction, useToast } from './toasts'

type Reuniao = { id: number; data: string; hora: string; participantes: string; realizada: boolean | number }
const agoraEmLuanda = () => new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Africa/Luanda', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
}).format(new Date()).replace(' ', 'T')

export function MeetingsPage() {
  const notifyAction = useNotifiedAction()
  const notify = useToast()
  const { canWrite } = useSession()
  const [reunioes, setReunioes] = useState<Reuniao[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<'data'|'hora'|'participantes',string>>>({})
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ data: '', hora: '', participantes: '' })
  const carregar = useCallback(async () => {
    try {
      setReunioes(await api<Reuniao[]>('/reunioes'))
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível carregar as reuniões.')
    } finally { setLoading(false) }
  }, [])
  useEffect(() => { void carregar() }, [carregar])

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const nextErrors: typeof fieldErrors = {}
    if (!form.data) nextErrors.data = 'Indique a data da reunião.'
    if (!form.hora) nextErrors.hora = 'Indique a hora da reunião.'
    if (!form.participantes.trim()) nextErrors.participantes = 'Indique quem vai participar na reunião.'
    if (form.data && form.hora && (form.data + 'T' + form.hora) < agoraEmLuanda()) nextErrors.data = 'Escolha uma data e hora futuras para a reunião.'
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length) { notify('error', 'Verifique os campos assinalados.'); return }
    setSaving(true); setError('')
    try {
      await notifyAction(() => api('/reunioes', { method: 'POST', json: form }), 'Reunião agendada.')
      setForm({ data: '', hora: '', participantes: '' })
      await carregar()
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível agendar a reunião.') }
    finally { setSaving(false) }
  }

  async function realizar(id: number) {
    setSaving(true); setError('')
    try {
      await notifyAction(() => api('/reunioes/' + id + '/realizar', { method: 'PATCH' }), 'Reunião marcada como realizada.')
      await carregar()
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível actualizar a reunião.') }
    finally { setSaving(false) }
  }

  const agora = agoraEmLuanda()
  const proximas = reunioes.filter(r => !r.realizada && r.data + 'T' + r.hora.slice(0, 5) >= agora)
  const restantes = reunioes.filter(r => !proximas.includes(r))
  const lista = (items: Reuniao[]) => <ul className="mt-4 divide-y divide-border">
    {items.map(r => <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
      <div><strong>{formatDate(r.data)} · {r.hora.slice(0, 5)}</strong>
        <p className="mt-1 text-sm text-muted-foreground">Participantes — {r.participantes}</p>
        <p className="mt-1 text-xs text-muted-foreground">{r.realizada ? 'Realizada' : 'Agendada'}</p>
      </div>
      {canWrite && !r.realizada && <button type="button" className="btn btn-light" disabled={saving} onClick={() => void realizar(r.id)}>Marcar como realizada</button>}
    </li>)}
  </ul>

  return <>
    <PageHeader eyebrow="ACOMPANHAMENTO" title="Reuniões" description="Agende e acompanhe as reuniões de acompanhamento." />
    {error && <p role="alert" className="mb-4 text-sm text-[#a34442]">{error}</p>}
    {canWrite && <section className="card mb-5 p-5">
      <h2 className="font-bold">Agendar reunião</h2>
      <form noValidate onSubmit={guardar} className="mt-4 grid gap-4 sm:grid-cols-2">
        <FormField label="Data" id="reuniao-data" error={fieldErrors.data}><input className="field" id="reuniao-data" type="date" required value={form.data} onChange={e => setForm({ ...form, data: e.target.value })} /></FormField>
        <FormField label="Hora" id="reuniao-hora" error={fieldErrors.hora}><input className="field" id="reuniao-hora" type="time" required value={form.hora} onChange={e => setForm({ ...form, hora: e.target.value })} /></FormField>
        <div className="sm:col-span-2"><FormField label="Participantes" id="reuniao-participantes" error={fieldErrors.participantes}><input className="field" id="reuniao-participantes" required maxLength={1000} placeholder="Nomes separados por vírgulas" value={form.participantes} onChange={e => setForm({ ...form, participantes: e.target.value })} /></FormField></div>
        <div><button className="btn btn-primary" disabled={saving} type="submit">{saving ? 'A guardar...' : 'Guardar reunião'}</button></div>
      </form>
    </section>}
    <section className="card mb-5 p-5"><h2 className="font-bold">Próximas reuniões</h2>
      {loading ? <p role="status">A carregar reuniões...</p> : proximas.length ? lista(proximas) : <p className="mt-3 text-sm text-muted-foreground">Sem próximas reuniões.</p>}
    </section>
    {!!restantes.length && <section className="card p-5"><h2 className="font-bold">Reuniões anteriores ou realizadas</h2>{lista(restantes)}</section>}
  </>
}
