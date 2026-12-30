import { useEffect, useState, type FormEvent } from 'react'
import { useTitulo } from '@/lib/titulo'
import { ArrowRight, BookOpenCheck, LoaderCircle, ShieldCheck } from 'lucide-react'
import { DataTable, FormField, PageHeader, PageHighlights, StatusBadge } from './common'
import { api, setToken } from '@/lib/api'
import { PERFIL_LABEL, useSession, type SessionUser } from '@/lib/session'

export function Login({ onLogin }: { onLogin: (u: SessionUser) => void }) {
  useTitulo('Iniciar sessão')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    if (!pending) return
    const timer = window.setTimeout(() => setSlow(true), 8000)
    return () => window.clearTimeout(timer)
  }, [pending])

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setError(''); setSlow(false); setPending(true)
    try {
      const r = await api<{ token: string; user: SessionUser }>('/auth/login', { method: 'POST', json: { email: f.get('email'), password: f.get('password') } })
      setToken(r.token)
      onLogin(r.user)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível entrar.')
    } finally { setPending(false) }
  }

  return <main className="flex min-h-screen items-center justify-center bg-[#edf5f7] p-5"><div className="card grid w-full max-w-4xl overflow-hidden md:grid-cols-2"><div className="hidden flex-col justify-between bg-[var(--dashboard-blue)] p-10 md:flex"><div className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-xl bg-primary text-white"><BookOpenCheck/></span><strong className="text-lg">Caderneta Digital</strong></div><div><span className="flex size-16 items-center justify-center rounded-2xl bg-[var(--dashboard-lilac)] text-[var(--dashboard-ink)]"><ShieldCheck size={32}/></span><p className="mt-6 text-3xl font-bold leading-tight">Cuidar da escola começa por acompanhar.</p><p className="mt-4 leading-relaxed text-[#2f4f5c]">Um espaço para organizar o turno, acompanhar situações e construir uma comunidade escolar mais próxima.</p></div><p className="text-xs text-[#2f4f5c]">COORDENAÇÃO DE TURNO · ENSINO TÉCNICO-PROFISSIONAL</p></div><div className="p-7 md:p-10"><p className="text-xs font-bold tracking-widest text-primary">BEM-VINDO</p><h1 className="mt-3 text-2xl font-bold">Entrar na caderneta</h1><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Aceda ao espaço de acompanhamento da sua escola.</p><form className="mt-8 flex flex-col gap-5" onSubmit={submit}><FormField label="E-mail" id="login-email"><input id="login-email" name="email" type="email" autoComplete="username" className="field" placeholder="nome@escola.ao" required/></FormField><FormField label="Palavra-passe" id="login-password" error={error}><input id="login-password" name="password" type="password" autoComplete="current-password" className="field" placeholder="Introduza a palavra-passe" required/></FormField><button type="submit" className="btn btn-primary w-full" disabled={pending} aria-busy={pending}>{pending ? <><LoaderCircle size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/> A entrar...</> : <>Entrar <ArrowRight size={16} aria-hidden="true"/></>}</button><div role="status" aria-live="polite" className="text-sm text-muted-foreground">{pending && (slow ? 'O servidor pode estar a iniciar. Aguarde um pouco mais enquanto tentamos entrar.' : 'A aguardar resposta do servidor...')}</div></form><p className="mt-5 text-center text-xs text-muted-foreground">Não existe registo público. Contacte a administração da escola.</p></div></div></main>
}

interface UserRow { id: number; nome: string; email: string; perfil: keyof typeof PERFIL_LABEL; ativo: number }

export function UsersPage() {
  const { user } = useSession()
  const [list, setList] = useState<UserRow[]>([])
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const [pwFor, setPwFor] = useState<number | null>(null)
  const load = () => api<UserRow[]>('/utilizadores').then(setList).catch((e) => setError(e.message))
  useEffect(() => { load() }, [])

  async function patch(id: number, json: Record<string, unknown>) {
    setError('')
    try { await api(`/utilizadores/${id}`, { method: 'PATCH', json }); setPwFor(null); await load() } catch (err) { setError(err instanceof Error ? err.message : 'Não foi possível actualizar.') }
  }
  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setError('')
    try {
      await api('/utilizadores', { method: 'POST', json: { nome: f.get('name'), email: f.get('email'), perfil: f.get('role'), password: f.get('password') } })
      setOpen(false); load()
    } catch (err) { setError(err instanceof Error ? err.message : 'Não foi possível criar o utilizador.') }
  }

  return <>
    <div className="flex flex-wrap items-end justify-between gap-3">
      <PageHeader eyebrow="ADMINISTRAÇÃO" title="Utilizadores" description="Crie contas, altere perfis, suspenda acessos e reponha palavras-passe."/>
      <button onClick={() => setOpen(!open)} className="btn btn-primary mb-6">+ Novo utilizador</button>
    </div>
    {error && <p role="alert" className="mb-4 rounded-lg bg-[#fcebea] p-3 text-sm text-[#a34442]">{error}</p>}
    {open && <form className="card mb-5 flex flex-wrap items-end gap-3 p-5" onSubmit={create}>
      <div className="min-w-48 flex-1"><FormField id="user-name" label="Nome"><input className="field" id="user-name" name="name" required/></FormField></div>
      <div className="min-w-48 flex-1"><FormField id="user-email" label="E-mail"><input className="field" id="user-email" name="email" type="email" required/></FormField></div>
      <div className="min-w-40"><FormField id="user-pass" label="Palavra-passe (mín. 8)"><input className="field" id="user-pass" name="password" type="password" minLength={8} required autoComplete="new-password"/></FormField></div>
      <div><FormField id="user-role" label="Perfil"><select className="field" id="user-role" name="role"><option value="coordenador">Coordenador</option><option value="administrador">Administrador</option><option value="direcao">Direcção</option></select></FormField></div>
      <button className="btn btn-primary">Guardar</button><button type="button" onClick={() => setOpen(false)} className="btn btn-light">Cancelar</button>
    </form>}
    <PageHighlights items={[{label:'Utilizadores',value:list.length,caption:'Contas registadas'},{label:'Activos',value:list.filter(u=>u.ativo).length,caption:'Contas disponíveis'},{label:'Perfis',value:new Set(list.map(u=>u.perfil)).size,caption:'Tipos de acesso'}]}/>
    <section className="card overflow-hidden"><div className="p-5"><h2 className="font-bold">Lista de utilizadores</h2></div>
      <DataTable headers={['Nome','E-mail','Perfil','Estado','Acções']} empty={!list.length}>{list.map(u => { const eu = u.id === user?.id; return <tr key={u.id}>
        <td><strong>{u.nome}</strong></td><td>{u.email}</td>
        <td><select className="field !min-h-9 !w-auto !py-1 text-sm" aria-label={`Perfil de ${u.nome}`} value={u.perfil} disabled={eu} onChange={(e) => patch(u.id, { perfil: e.target.value })}><option value="coordenador">Coordenador</option><option value="administrador">Administrador</option><option value="direcao">Direcção</option></select></td>
        <td><StatusBadge status={u.ativo ? 'Activo' : 'Suspenso'}/></td>
        <td><div className="flex flex-wrap items-center gap-2">
          <button className="btn btn-light !min-h-9 !py-1 text-sm" disabled={eu} onClick={() => patch(u.id, { ativo: !u.ativo })}>{u.ativo ? 'Suspender' : 'Reactivar'}</button>
          {pwFor === u.id ? <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); patch(u.id, { password: new FormData(e.currentTarget).get('pw') }) }}>
            <label className="sr-only" htmlFor={`pw-${u.id}`}>Nova palavra-passe de {u.nome}</label><input id={`pw-${u.id}`} name="pw" type="password" minLength={8} required autoComplete="new-password" placeholder="Mín. 8 caracteres" className="field !min-h-9 !py-1 text-sm"/>
            <button className="btn btn-primary !min-h-9 !py-1 text-sm">Guardar</button></form>
            : <button className="btn btn-light !min-h-9 !py-1 text-sm" onClick={() => setPwFor(u.id)}>Repor palavra-passe</button>}
        </div></td></tr> })}</DataTable>
    </section>
  </>
}
