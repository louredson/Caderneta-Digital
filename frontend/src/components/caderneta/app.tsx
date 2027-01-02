import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router'
import { Layout } from './layout'
import { Dashboard } from './dashboard'
import { StudentsPage, StudentDetail, NewStudent, ClassesPage, ClassDetail } from './people-pages'
import { IncidentsPage, IncidentDetail, MeasuresPage, NewIncident } from './incident-pages'
import { UsersPage, Login } from './account-pages'
import { MeetingsPage } from './meeting-page'
import { ClassForm, EditStudent } from './forms'
import { EmptyState } from './common'
import type { Incident, Klass, Measure, Student } from '@/lib/tipos'
import { api, clearToken, getToken } from '@/lib/api'
import { refOcorrencia, toClass, toIncident, toMeasure, toStudent } from '@/lib/adapters'
import { DataContext, PERFIL_LABEL, SessionContext, type SessionUser } from '@/lib/session'
import { ToastProvider, useNotifiedAction } from './toasts'

export function App() {
  return <BrowserRouter><ToastProvider><Root /></ToastProvider></BrowserRouter>
}

function Root() {
  const nav = useNavigate()
  const [user, setUser] = useState<SessionUser | null>(null)
  const [checking, setChecking] = useState(!!getToken())

  // Restaura a sessão se houver token guardado.
  useEffect(() => {
    if (!getToken()) return
    api<{ user: SessionUser }>('/auth/me').then((r) => setUser(r.user)).catch(() => clearToken()).finally(() => setChecking(false))
  }, [])

  const logout = () => { clearToken(); setUser(null); nav('/login') }

  return (
    <Routes>
      <Route path="/login" element={<Login onLogin={(u) => { setUser(u); nav('/') }} />} />
      <Route path="*" element={
        checking ? <p role="status" className="p-10 text-center">A verificar a sessão...</p>
        : !user ? <Navigate to="/login" replace />
        : <SessionContext.Provider value={{ user, role: PERFIL_LABEL[user.perfil], canWrite: user.perfil !== 'direcao', isAdmin: user.perfil === 'administrador', logout }}><Shell user={user} /></SessionContext.Provider>
      } />
    </Routes>
  )
}

function Shell({ user }: { user: SessionUser }) {
  const notifyAction = useNotifiedAction()
  const role = PERFIL_LABEL[user.perfil]
  const [classes, setClasses] = useState<Klass[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [allStudents, setAllStudents] = useState<Student[]>([]) // inclui desactivados: o histórico das ocorrências mantém-nos
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [measures, setMeasures] = useState<Measure[]>([])
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading')
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    try {
      const [t, a, o, m, todos] = await Promise.all([api<unknown[]>('/turmas'), api<unknown[]>('/alunos'), api<unknown[]>('/ocorrencias'), api<unknown[]>('/medidas'), api<unknown[]>('/alunos?todos=1')])
      setClasses(t.map(toClass))
      setStudents(a.map(toStudent)); setAllStudents(todos.map(toStudent)); setIncidents(o.map(toIncident)); setMeasures(m.map(toMeasure))
      setState('ok')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro desconhecido.'); setState('error')
    }
  }, [])
  useEffect(() => { reload() }, [reload])

  const addStudent = async (s: Student) => {
    const turmaId = classes.find((c) => c.name === s.className)?.id
    await notifyAction(() => api('/alunos', { method: 'POST', json: { nome: s.name, turmaId, encarregado: { nome: s.guardian, telefone: s.phone, parentesco: s.guardianRelation } } }), 'Aluno registado.')
    await reload()
  }
  const addIncident = async (i: Incident) => {
    const alunos = i.students.map((id) => students.find((s) => s.id === id)?.dbId).filter(Boolean)
    const r = await notifyAction(() => api<{ id: number }>('/ocorrencias', { method: 'POST', json: {
      data: i.date, local: i.location, tipo: i.type, gravidade: i.severity, descricao: i.description, intervenientes: i.people, testemunhas: i.witnesses, alunos } }), 'Ocorrência registada.')
    await reload()
    return refOcorrencia(r.id)
  }

  let body: ReactNode
  if (state === 'loading') body = <p role="status" className="p-10 text-center text-muted-foreground">A carregar dados...</p>
  else if (state === 'error') body = <div role="alert" className="p-10 text-center"><p className="font-semibold">Não foi possível carregar os dados.</p><p className="mt-1 text-sm text-muted-foreground">{error}</p><button className="btn btn-primary mt-4" onClick={() => { setState('loading'); reload() }}>Tentar novamente</button></div>
  else body = (
    <Routes>
      <Route path="/" element={<Dashboard incidents={incidents} measures={measures} students={students} />} />
      <Route path="/alunos" element={<StudentsPage students={students} />} />
      <Route path="/alunos/novo" element={<NewStudent onAdd={addStudent} />} />
      <Route path="/alunos/:id/editar" element={<EditStudent students={students} />} />
      <Route path="/alunos/:id" element={<StudentDetail students={students} incidents={incidents} measures={measures} />} />
      <Route path="/turmas" element={<ClassesPage students={students} />} />
      <Route path="/turmas/nova" element={user.perfil === 'administrador' ? <ClassForm /> : <EmptyState title="Página indisponível" description="Só o administrador gere turmas." />} />
      <Route path="/turmas/:id/editar" element={user.perfil === 'administrador' ? <ClassForm /> : <EmptyState title="Página indisponível" description="Só o administrador gere turmas." />} />
      <Route path="/turmas/:id" element={<ClassDetail students={students} />} />
      <Route path="/ocorrencias" element={<IncidentsPage incidents={incidents} students={allStudents} />} />
      <Route path="/ocorrencias/nova" element={<NewIncident students={students} onAdd={addIncident} />} />
      <Route path="/ocorrencias/:id" element={<IncidentDetail incidents={incidents} students={allStudents} measures={measures} />} />
      <Route path="/medidas" element={<MeasuresPage measures={measures} />} />
      <Route path="/reunioes" element={<MeetingsPage />} />
      <Route path="/utilizadores" element={user.perfil === 'administrador' ? <UsersPage /> : <EmptyState title="Página indisponível" description="A gestão de utilizadores só está disponível para o administrador." />} />
      <Route path="*" element={<EmptyState title="Página não encontrada" />} />
    </Routes>
  )

  return <DataContext.Provider value={{ reload, classes }}><Layout role={role} userName={user.nome}>{body}</Layout></DataContext.Provider>
}
