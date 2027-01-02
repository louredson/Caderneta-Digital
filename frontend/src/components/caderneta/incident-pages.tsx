import { ContactosOcorrencia } from './contactos-ocorrencia'
import { AddMeasure, IncidentStatusControl, MeasureStatus } from './actions'
import { useData } from '@/lib/session'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react'
import { Avatar, DataTable, EmptyState, FormField, PageHeader, PageHighlights, SectionHeading, StatusBadge, Timeline } from './common'
import { formatDate, type Incident, type Measure, type Student } from '@/lib/tipos'
import { useToast } from './toasts'

export function IncidentsPage({ incidents, students }: { incidents: Incident[]; students: Student[] }) {
  const { classes } = useData()
  const [cl, setCl] = useState('')
  const [status, setStatus] = useState('')
  const [severity, setSeverity] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const filtered = incidents.filter(
    (i) =>
      (!cl || i.className === cl) &&
      (!status || i.status === status) &&
      (!severity || i.severity === severity) &&
      (!start || i.date >= start) &&
      (!end || i.date <= end)
  )

  return (
    <>
      <PageHeader
        eyebrow="ACOMPANHAMENTO"
        title="Ocorrências"
        description="Consulte e acompanhe os registos do turno."
        action="Nova ocorrência"
        to="/ocorrencias/nova"
      />
      <PageHighlights
        items={[
          { label: 'Ocorrências', value: incidents.length, caption: 'Total de registos' },
          { label: 'Em aberto', value: incidents.filter((i) => i.status !== 'Resolvida').length, caption: 'A precisar de atenção' },
          { label: 'Resultados', value: filtered.length, caption: 'De acordo com os filtros' },
        ]}
      />
      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-end gap-3 p-5">
          {[
            { id: 'ic', label: 'Turma', v: cl, set: setCl, options: classes.map((c) => c.name) },
            { id: 'is', label: 'Estado', v: status, set: setStatus, options: ['Nova', 'Em curso', 'Resolvida'] },
            { id: 'ig', label: 'Gravidade', v: severity, set: setSeverity, options: ['Leve', 'Grave', 'Muito grave'] },
          ].map((f) => (
            <div className="min-w-36 flex-1" key={f.id}>
              <FormField id={f.id} label={f.label}>
                <select className="field" id={f.id} value={f.v} onChange={(e) => f.set(e.target.value)}>
                  <option value="">Todos</option>
                  {f.options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </FormField>
            </div>
          ))}
          <div>
            <FormField id="start" label="Desde">
              <input className="field" id="start" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
            </FormField>
          </div>
          <div>
            <FormField id="end" label="Até">
              <input className="field" id="end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
            </FormField>
          </div>
        </div>
        <DataTable headers={['Referência', 'Aluno / Turma', 'Tipo', 'Data', 'Gravidade', 'Estado', '']} empty={!filtered.length}>
          {filtered.map((i) => {
            const envolvidos = i.students
              .map((sid) => students.find((s) => s.id === sid))
              .filter((s): s is Student => !!s)

            const nomesEnvolvidos = envolvidos.length
              ? envolvidos.map((s) => s.name).join(', ')
              : 'Aluno não encontrado'

            const turmasEnvolvidas = envolvidos.length
              ? [...new Set(envolvidos.map((s) => s.className).filter(Boolean))].join(', ') || i.className
              : i.className

            return (
              <tr key={i.id}>
                <td>
                  <Link className="font-bold text-primary" to={`/ocorrencias/${i.id}`}>
                    {i.id}
                  </Link>
                </td>
                <td>
                  <div className="flex items-center gap-3">
                    <Avatar name={envolvidos[0]?.name || 'Aluno'} />
                    <span>
                      <strong className="block">{nomesEnvolvidos}</strong>
                      <span className="text-xs text-muted-foreground">{turmasEnvolvidas}</span>
                    </span>
                  </div>
                </td>
                <td>{i.type}</td>
                <td>{formatDate(i.date)}</td>
                <td>
                  <StatusBadge status={i.severity} />
                </td>
                <td>
                  <StatusBadge status={i.status} />
                </td>
                <td>
                  <Link to={`/ocorrencias/${i.id}`} className="text-primary">
                    Ver detalhe →
                  </Link>
                </td>
              </tr>
            )
          })}
        </DataTable>
      </section>
    </>
  )
}

export function IncidentDetail({ incidents, students, measures }: { incidents: Incident[]; students: Student[]; measures: Measure[] }) {
  const { id } = useParams()
  const i = incidents.find((x) => x.id === id)
  if (!i) return <EmptyState title="Ocorrência não encontrada" />
  const ms = measures.filter((m) => m.incidentId === i.id)
  return (
    <>
      <Link to="/ocorrencias" className="mb-4 inline-flex items-center gap-2 text-sm text-primary">
        <ArrowLeft size={16} />
        Voltar às ocorrências
      </Link>
      <PageHeader eyebrow={`OCORRÊNCIAS / ${i.id}`} title={i.type} description={`${i.id} · ${formatDate(i.date)} · ${i.location}`} />
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <StatusBadge status={i.status} />
        <StatusBadge status={i.severity} />
        <IncidentStatusControl incidentId={i.id} status={i.status} />
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-5">
          <section className="card p-6">
            <SectionHeading title="Descrição da ocorrência" />
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{i.description}</p>
            <div className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Intervenientes</p>
                <p className="mt-1 font-semibold">{i.people}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Testemunhas</p>
                <p className="mt-1 font-semibold">{i.witnesses || 'Não indicadas'}</p>
              </div>
            </div>
          </section>
          <ContactosOcorrencia key={i.id} ocorrenciaId={Number(i.id.replace(/\D/g, ''))} />
          <section className="card p-6">
            <SectionHeading title="Medidas aplicadas" />
            <AddMeasure
              incidentId={i.id}
              incidentDate={i.date}
              students={i.students.map((sid) => students.find((s) => s.id === sid)).filter((s): s is Student => !!s)}
            />
            {ms.length ? (
              <div className="mt-4 flex flex-col gap-3">
                {ms.map((m) => (
                  <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted p-4">
                    <div>
                      <strong>{m.name}</strong>
                      <p className="mt-1 text-xs text-muted-foreground">Prazo: {formatDate(m.deadline)}</p>
                    </div>
                    <MeasureStatus m={m} />
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="Sem medidas aplicadas" description="Não existem medidas associadas a este registo." />
            )}
          </section>
          <section className="card p-6">
            <SectionHeading title="Linha do tempo" subtitle="Registo e medidas desta ocorrência" />
            <div className="mt-5">
              <Timeline
                items={[
                  {
                    title: 'Ocorrência registada',
                    date: formatDate(i.date),
                    description: `${i.type} (${i.severity.toLowerCase()}) em: ${i.location}.`,
                  },
                  ...ms.map((m) => ({
                    title: `Medida aplicada: ${m.name}`,
                    date: `Prazo: ${formatDate(m.deadline)}`,
                    description: `Aluno: ${m.student}. Estado: ${m.status}.`,
                  })),
                ]}
              />
            </div>
          </section>
        </div>
        <aside className="card h-fit p-5">
          <SectionHeading title="Alunos envolvidos" />
          <div className="mt-4 flex flex-col gap-4">
            {i.students.map((id) => {
              const s = students.find((x) => x.id === id)
              return (
                s && (
                  <Link key={s.id} to={`/alunos/${s.id}`} className="flex items-center gap-3">
                    <Avatar name={s.name} />
                    <span>
                      <strong className="block text-sm">{s.name}</strong>
                      <span className="text-xs text-muted-foreground">
                        {s.className} · {s.course}
                      </span>
                    </span>
                  </Link>
                )
              )
            })}
          </div>
        </aside>
      </div>
    </>
  )
}

export function MeasuresPage({ measures }: { measures: Measure[] }) {
  const [status, setStatus] = useState('')
  const [deadline, setDeadline] = useState('')
  const filtered = measures.filter((m) => (!status || m.status === status) && (!deadline || m.deadline <= deadline))
  return (
    <>
      <PageHeader
        eyebrow="ACOMPANHAMENTO"
        title="Medidas"
        description="Acompanhe o cumprimento das medidas aplicadas em cada ocorrência."
      />
      <PageHighlights
        items={[
          { label: 'Medidas', value: measures.length, caption: 'Total de medidas' },
          { label: 'Pendentes', value: measures.filter((m) => m.status === 'Pendente').length, caption: 'Acompanhamento necessário' },
          { label: 'Cumpridas', value: measures.filter((m) => m.status === 'Cumprida').length, caption: 'Medidas concluídas' },
        ]}
      />
      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-end gap-3 p-5">
          <div className="w-48">
            <FormField label="Estado" id="measure-status">
              <select className="field" id="measure-status" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">Todos</option>
                <option>Pendente</option>
                <option>Cumprida</option>
                <option>Incumprida</option>
              </select>
            </FormField>
          </div>
          <FormField label="Prazo até" id="measure-date">
            <input className="field" type="date" id="measure-date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </FormField>
        </div>
        <DataTable headers={['Medida', 'Aluno', 'Ocorrência', 'Prazo', 'Estado', '']} empty={!filtered.length}>
          {filtered.map((m) => (
            <tr key={m.id}>
              <td>
                <strong>{m.name}</strong>
              </td>
              <td>{m.student}</td>
              <td>{m.incidentId}</td>
              <td>{formatDate(m.deadline)}</td>
              <td>
                <MeasureStatus m={m} />
              </td>
              <td>
                <Link className="text-primary" to={`/ocorrencias/${m.incidentId}`}>
                  Ver ocorrência →
                </Link>
              </td>
            </tr>
          ))}
        </DataTable>
      </section>
    </>
  )
}

const dataHojeEmLuanda = () => {
  const partes = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Luanda', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date())
  const parte = (tipo: Intl.DateTimeFormatPartTypes) => partes.find((p) => p.type === tipo)!.value
  return parte('year') + '-' + parte('month') + '-' + parte('day')
}

const steps = ['Dados gerais', 'Alunos envolvidos', 'Intervenientes', 'Descrição', 'Revisão']
type IncidentValidation = Partial<Record<'date'|'location'|'type'|'students'|'people'|'description',string>>

export function NewIncident({ students, onAdd }: { students: Student[]; onAdd: (i: Incident) => Promise<string> }) {
  const notify = useToast()
  const nav = useNavigate()
  const [step, setStep] = useState(0)
  const [fieldErrors, setFieldErrors] = useState<IncidentValidation>({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(() => ({
    date: dataHojeEmLuanda(),
    location: '',
    type: '',
    severity: 'Leve',
    students: [] as string[],
    people: '',
    witnesses: '',
    description: '',
  }))
  const next = () => {
    const nextErrors: IncidentValidation = {}
    if (step === 0) {
      if (!form.date) nextErrors.date = 'Indique a data da ocorrência.'
      else if (form.date > dataHojeEmLuanda()) nextErrors.date = 'Escolha hoje ou uma data anterior; a data não pode ser futura.'
      if (!form.location.trim()) nextErrors.location = 'Indique o local onde aconteceu a ocorrência.'
      if (!form.type.trim()) nextErrors.type = 'Indique o tipo de ocorrência.'
    }
    if (step === 1 && !form.students.length) nextErrors.students = 'Seleccione pelo menos um aluno envolvido.'
    if (step === 2 && !form.people.trim()) nextErrors.people = 'Indique pelo menos um interveniente.'
    if (step === 3 && form.description.trim().length < 10) nextErrors.description = 'Descreva o que aconteceu com pelo menos 10 caracteres.'
    setFieldErrors(nextErrors); setError('')
    if (Object.keys(nextErrors).length) { notify('error', 'Verifique os campos assinalados.'); return }
    setStep(step + 1)
  }
  const update = (key: 'date'|'location'|'type'|'severity'|'people'|'witnesses'|'description', value: string) => {
    setForm({ ...form, [key]: value })
    setFieldErrors(current => ({ ...current, [key]: undefined }))
  }
  return (
    <>
      <PageHeader eyebrow="OCORRÊNCIAS" title="Nova ocorrência" description="Registe a situação com informação clara e objectiva." />
      <div className="grid gap-5 lg:grid-cols-[230px_1fr]">
        <aside className="card h-fit p-5">
          <p className="mb-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Etapas do registo</p>
          <ol className="flex flex-wrap gap-3 lg:flex-col">
            {steps.map((s, n) => (
              <li
                key={s}
                aria-current={step === n ? 'step' : undefined}
                className={`flex items-center gap-3 text-sm ${step === n ? 'font-bold text-primary' : 'text-muted-foreground'}`}
              >
                <span className={`flex size-8 items-center justify-center rounded-full ${step === n ? 'bg-primary text-white' : 'bg-muted'}`}>
                  {n + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
        </aside>
        <section className="card p-5 md:p-7">
          <div className="mb-6">
            <p className="text-xs font-bold text-primary">PASSO {step + 1} DE 5</p>
            <h2 className="mt-2 text-xl font-bold">{steps[step]}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {[
                'Indique quando e onde aconteceu.',
                'Seleccione todos os alunos envolvidos.',
                'Identifique as pessoas presentes ou intervenientes.',
                'Descreva os factos de forma clara e objectiva.',
                'Confirme os dados antes de guardar.',
              ][step]}
            </p>
          </div>
          <div className="flex flex-col gap-5">
            {step === 0 && (
              <>
                <FormField label="Data da ocorrência" id="date" error={fieldErrors.date}>
                  <input className="field" type="date" id="date" max={dataHojeEmLuanda()} value={form.date} onChange={(e) => update('date', e.target.value)} />
                </FormField>
                <FormField label="Local" id="location" error={fieldErrors.location}>
                  <input className="field" id="location" maxLength={100} placeholder="Ex.: sala de aula" value={form.location} onChange={(e) => update('location', e.target.value)} />
                </FormField>
                <FormField label="Tipo de ocorrência" id="type" error={fieldErrors.type}>
                  <input className="field" id="type" maxLength={100} placeholder="Ex.: atraso recorrente" value={form.type} onChange={(e) => update('type', e.target.value)} />
                </FormField>
                <FormField label="Gravidade" id="severity">
                  <select className="field" id="severity" value={form.severity} onChange={(e) => update('severity', e.target.value)}>
                    <option>Leve</option>
                    <option>Grave</option>
                    <option>Muito grave</option>
                  </select>
                </FormField>
              </>
            )}
            {step === 1 && (
              <fieldset aria-invalid={!!fieldErrors.students} aria-describedby={fieldErrors.students ? 'incident-students-error' : undefined}>
                <legend className="label">Alunos envolvidos</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {students.map((s) => (
                    <label key={s.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
                      <input
                        type="checkbox"
                        checked={form.students.includes(s.id)}
                        onChange={(e) => {
                          setForm({ ...form, students: e.target.checked ? [...form.students, s.id] : form.students.filter((x) => x !== s.id) })
                          setFieldErrors(current => ({ ...current, students: undefined }))
                        }}
                      />
                      <Avatar name={s.name} />
                      <span>
                        <strong className="block text-sm">{s.name}</strong>
                        <span className="text-xs text-muted-foreground">{s.className}</span>
                      </span>
                    </label>
                  ))}
                </div>
                {fieldErrors.students && <p id="incident-students-error" role="alert" aria-live="assertive" className="mt-2 text-sm text-[#a34442]">{fieldErrors.students}</p>}
              </fieldset>
            )}
            {step === 2 && (
              <>
                <FormField label="Intervenientes" id="people" error={fieldErrors.people}>
                  <input className="field" id="people" placeholder="Nome e função" value={form.people} onChange={(e) => update('people', e.target.value)} />
                </FormField>
                <FormField label="Testemunhas" id="witnesses">
                  <input className="field" id="witnesses" placeholder="Nome e função, se aplicável" value={form.witnesses} onChange={(e) => update('witnesses', e.target.value)} />
                </FormField>
              </>
            )}
            {step === 3 && (
              <FormField label="Descrição detalhada" id="description" error={fieldErrors.description}>
                <textarea className="field min-h-40" id="description" placeholder="Descreva o que aconteceu..." value={form.description} onChange={(e) => update('description', e.target.value)} />
              </FormField>
            )}
            {step === 4 && (
              <div className="flex flex-col gap-4 rounded-xl bg-muted p-5 text-sm">
                <p>
                  <strong>Data e local:</strong> {formatDate(form.date)} · {form.location}
                </p>
                <p>
                  <strong>Tipo e gravidade:</strong> {form.type} · {form.severity}
                </p>
                <p>
                  <strong>Alunos:</strong> {form.students.map((id) => students.find((s) => s.id === id)?.name).join(', ')}
                </p>
                <p>
                  <strong>Intervenientes:</strong> {form.people}
                </p>
                <p>
                  <strong>Testemunhas:</strong> {form.witnesses || 'Não indicadas'}
                </p>
                <p>
                  <strong>Descrição:</strong> {form.description}
                </p>
              </div>
            )}
            {error && (
              <p role="alert" className="text-sm text-[#a34442]">
                {error}
              </p>
            )}
          </div>
          <div className="mt-8 flex justify-between border-t border-border pt-5">
            <button className="btn btn-light" disabled={saving} onClick={() => (step ? setStep(step - 1) : nav('/ocorrencias'))}>
              <ArrowLeft size={16} />
              {step ? 'Anterior' : 'Cancelar'}
            </button>
            {step < 4 ? (
              <button className="btn btn-primary" onClick={next}>
                Continuar <ArrowRight size={16} />
              </button>
            ) : (
              <button
                className="btn btn-primary"
                disabled={saving}
                onClick={async () => {
                  if (saving) return
                  setSaving(true)
                  setError('')
                  try {
                    const id = await onAdd({ ...form, id: '', className: '', status: 'Nova' })
                    nav(`/ocorrencias/${id}`)
                  } catch {
                    setError('Não foi possível guardar a ocorrência. Verifique os dados e tente novamente.')
                  } finally {
                    setSaving(false)
                  }
                }}
              >
                <CheckCircle2 size={16} />
                {saving ? 'A guardar...' : 'Guardar ocorrência'}
              </button>
            )}
          </div>
        </section>
      </div>
    </>
  )
}
