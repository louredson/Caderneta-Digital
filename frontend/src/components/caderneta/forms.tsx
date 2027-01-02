import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { EmptyState, FormField, PageHeader } from './common'
import { api } from '@/lib/api'
import { useData } from '@/lib/session'
import type { Student } from '@/lib/tipos'
import { useNotifiedAction, useToast } from './toasts'

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Não foi possível guardar. Tente novamente.')

export function EditStudent({ students }: { students: Student[] }) {
  const notifyAction = useNotifiedAction()
  const notify = useToast()
  const { id } = useParams(); const nav = useNavigate(); const { reload, classes } = useData(); const [err, setErr] = useState('')
  const [nameError, setNameError] = useState('')
  const s = students.find((x) => x.id === id)
  if (!s) return <EmptyState title="Aluno não encontrado" description="Volte à lista de alunos." />
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr('')
    const f = new FormData(e.currentTarget)
    const name = String(f.get('name') || '').trim()
    if (name.length < 3) { setNameError('Introduza o nome completo do aluno (pelo menos 3 caracteres).'); notify('error', 'Verifique os campos assinalados.'); return }
    setNameError('')
    try {
      await notifyAction(() => api(`/alunos/${s!.dbId}`, { method: 'PATCH', json: {
        nome: name, turmaId: classes.find((c) => c.name === f.get('class'))?.id, encarregado: f.get('guardian') !== (s!.guardian === '—' ? '' : s!.guardian) || f.get('phone') !== (s!.phone === '—' ? '' : s!.phone) ? { nome: f.get('guardian'), telefone: f.get('phone') } : undefined } }), 'Aluno actualizado.')
      await reload(); nav(`/alunos/${s!.id}`)
    } catch (e2) { setErr(msg(e2)) }
  }
  return <>
    <PageHeader eyebrow="ALUNOS / EDITAR" title={`Editar ${s.name}`} description="Actualize os dados do aluno e do encarregado de educação." />
    <form noValidate onSubmit={submit} className="card grid max-w-2xl gap-5 p-6">
      <FormField id="e-name" label="Nome completo" error={nameError}><input id="e-name" name="name" className="field" defaultValue={s.name} required minLength={3} maxLength={120} /></FormField>
      <FormField id="e-class" label="Turma"><select id="e-class" name="class" className="field" defaultValue={s.className}>{classes.map((c) => <option key={c.name}>{c.name}</option>)}</select></FormField>
      <FormField id="e-guardian" label="Encarregado de educação"><input id="e-guardian" name="guardian" maxLength={120} className="field" defaultValue={s.guardian === '—' ? '' : s.guardian} /></FormField>
      <FormField id="e-phone" label="Telefone do encarregado"><input id="e-phone" name="phone" type="tel" maxLength={25} className="field" defaultValue={s.phone === '—' ? '' : s.phone} /></FormField>
      {err && <p role="alert" className="text-sm text-[#a34442]">{err}</p>}
      <div className="flex gap-3"><button className="btn btn-primary">Guardar alterações</button><button type="button" className="btn btn-light" onClick={() => nav(-1)}>Cancelar</button></div>
    </form>
  </>
}

interface Opcoes { cursos: string[]; turnos: string[]; classes: string[] }

/** Criar (/turmas/nova) ou editar (/turmas/:id/editar) uma turma. Curso, turno e classe aceitam um nome novo. */
export function ClassForm() {
  const notifyAction = useNotifiedAction()
  const notify = useToast()
  const { id } = useParams(); const nav = useNavigate(); const { reload, classes } = useData()
  const atual = id ? classes.find((c) => c.id === Number(id)) : undefined
  const [op, setOp] = useState<Opcoes>({ cursos: [], turnos: [], classes: [] }); const [err, setErr] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<'name'|'course'|'shift'|'grade',string>>>({})
  useEffect(() => { api<Opcoes>('/turmas/opcoes').then(setOp).catch(() => {}) }, [])
  if (id && !atual) return <EmptyState title="Turma não encontrada" description="Volte à lista de turmas." />

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr('')
    const f = new FormData(e.currentTarget)
    const nome = String(f.get('name') || '').trim()
    const curso = String(f.get('course') || '').trim()
    const turno = String(f.get('shift') || '').trim()
    const classe = String(f.get('grade') || '').trim()
    const nextErrors: typeof fieldErrors = {}
    if (!nome) nextErrors.name = 'Indique o nome da turma, por exemplo, 10ª C.'
    if (!curso) nextErrors.course = 'Indique o curso da turma.'
    if (!turno) nextErrors.shift = 'Indique o turno da turma.'
    if (!classe) nextErrors.grade = 'Indique a classe da turma.'
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length) { notify('error', 'Verifique os campos assinalados.'); return }
    const json = { nome, curso, turno, classe }
    try {
      await notifyAction(() => api(atual ? `/turmas/${atual.id}` : '/turmas', { method: atual ? 'PATCH' : 'POST', json }), atual ? 'Turma actualizada.' : 'Turma registada.')
      await reload(); nav('/turmas')
    } catch (e2) { setErr(msg(e2)) }
  }
  const lista = (nome: string, itens: string[]) => <datalist id={nome}>{itens.map((i) => <option key={i} value={i} />)}</datalist>
  return <>
    <PageHeader eyebrow="TURMAS" title={atual ? `Editar turma ${atual.name}` : 'Nova turma'} description="Escolha um valor existente ou escreva um novo curso, turno ou classe." />
    <form noValidate onSubmit={submit} className="card grid max-w-2xl gap-5 p-6">
      <FormField id="c-name" label="Nome da turma" error={fieldErrors.name}><input id="c-name" name="name" maxLength={20} className="field" defaultValue={atual?.name} placeholder="Ex.: 10ª C" required /></FormField>
      <FormField id="c-course" label="Curso" error={fieldErrors.course}><input id="c-course" name="course" maxLength={80} className="field" list="l-cursos" defaultValue={atual?.course} required />{lista('l-cursos', op.cursos)}</FormField>
      <FormField id="c-shift" label="Turno" error={fieldErrors.shift}><input id="c-shift" name="shift" maxLength={30} className="field" list="l-turnos" defaultValue={atual?.shift} required />{lista('l-turnos', op.turnos)}</FormField>
      <FormField id="c-grade" label="Classe" error={fieldErrors.grade}><input id="c-grade" name="grade" maxLength={30} className="field" list="l-classes" defaultValue={atual?.grade} required />{lista('l-classes', op.classes)}</FormField>
      {err && <p role="alert" className="text-sm text-[#a34442]">{err}</p>}
      <div className="flex gap-3"><button className="btn btn-primary">Guardar turma</button><button type="button" className="btn btn-light" onClick={() => nav('/turmas')}>Cancelar</button></div>
    </form>
  </>
}
