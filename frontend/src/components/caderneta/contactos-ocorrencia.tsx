import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { api } from '@/lib/api'
import { formatDate } from '@/lib/tipos'
import { useSession } from '@/lib/session'
import { FormField, SectionHeading } from './common'
import { useNotifiedAction, useToast } from './toasts'

type Contacto = { id: number; data: string; meio: string; resumo: string }
const hoje = () => {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Luanda', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date())
  const parte = (tipo: Intl.DateTimeFormatPartTypes) => partes.find(p => p.type === tipo)!.value
  return parte('year') + '-' + parte('month') + '-' + parte('day')
}

export function ContactosOcorrencia({ ocorrenciaId }: { ocorrenciaId: number }) {
  const notifyAction = useNotifiedAction()
  const notify = useToast()
  const { canWrite } = useSession()
  const [contactos, setContactos] = useState<Contacto[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<'data'|'resumo',string>>>({})
  const [form, setForm] = useState({ data: hoje(), meio: 'Telefone', resumo: '' })
  const caminho = '/ocorrencias/' + ocorrenciaId + '/contactos'
  const carregar = useCallback(async () => {
    setLoading(true)
    try {
      setContactos(await api<Contacto[]>('/ocorrencias/' + ocorrenciaId + '/contactos'))
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível carregar os contactos.')
    } finally { setLoading(false) }
  }, [ocorrenciaId])
  useEffect(() => { void carregar() }, [carregar])

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const nextErrors: typeof fieldErrors = {}
    if (!form.data) nextErrors.data = 'Indique a data do contacto.'
    else if (form.data > hoje()) nextErrors.data = 'Escolha hoje ou uma data anterior para o contacto.'
    if (!form.resumo.trim()) nextErrors.resumo = 'Escreva um resumo do contacto.'
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length) { notify('error', 'Verifique os campos assinalados.'); return }
    setSaving(true)
    try {
      await notifyAction(() => api(caminho, { method: 'POST', json: form }), 'Contacto registado.')
      setForm({ data: hoje(), meio: 'Telefone', resumo: '' })
      await carregar()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível guardar o contacto.')
    } finally { setSaving(false) }
  }

  return <section className="card p-6">
    <SectionHeading title="Contactos com encarregados" />
    {error && <p role="alert" className="mt-3 text-sm text-[#a34442]">{error}</p>}
    {loading ? <p className="mt-4 text-sm">A carregar contactos…</p>
      : contactos.length ? <ul className="mt-4 divide-y divide-border">
        {contactos.map(c => <li key={c.id} className="py-3">
          <strong>{formatDate(c.data)} · {c.meio}</strong>
          <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{c.resumo}</p>
        </li>)}
      </ul> : !error && <p className="mt-4 text-sm text-muted-foreground">Sem contactos registados para esta ocorrência.</p>}
    {canWrite && <form noValidate onSubmit={guardar} className="mt-5 grid gap-3 border-t border-border pt-4">
      <h3 className="font-semibold">Registar contacto</h3>
      <FormField id="contacto-data" label="Data do contacto" error={fieldErrors.data}>
        <input id="contacto-data" className="field" type="date" required max={hoje()} value={form.data}
          onChange={e => setForm({ ...form, data: e.target.value })} />
      </FormField>
      <FormField id="contacto-meio" label="Meio de contacto">
        <select id="contacto-meio" className="field" value={form.meio}
          onChange={e => setForm({ ...form, meio: e.target.value })}>
          <option>Telefone</option><option>Presencial</option>
        </select>
      </FormField>
      <FormField id="contacto-resumo" label="Resumo do contacto" error={fieldErrors.resumo}>
        <textarea id="contacto-resumo" className="field" required maxLength={2000} value={form.resumo}
          onChange={e => setForm({ ...form, resumo: e.target.value })} />
      </FormField>
      <button className="btn btn-primary justify-self-start" disabled={saving || loading}>Guardar contacto</button>
    </form>}
  </section>
}
