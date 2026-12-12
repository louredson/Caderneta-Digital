import { ArrowRight, ArrowUpRight, CalendarDays, CheckCircle2, ClipboardCheck, ClipboardList, Clock3, FilePlus2, GraduationCap, Layers3, UsersRound } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from 'recharts'
import { Link } from 'react-router'
import { useData, useSession } from '@/lib/session'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Avatar, DataTable, PageHeader, SectionHeading, StatusBadge } from './common'
import { formatDate, type Incident, type Measure, type Student } from '@/lib/tipos'

const statIcons = [ClipboardList, Clock3, ClipboardCheck, UsersRound]
const statClasses = ['stat-lilac', 'stat-yellow', 'stat-blue', 'stat-lilac']

function StatCard({label, value, caption, index, to}: {label:string; value:number; caption:string; index:number; to:string}) {
  const Icon = statIcons[index]
  return <Link to={to} className={`stat-card ${statClasses[index]}`}>
    <div className="flex items-start justify-between gap-3"><span className="stat-icon"><Icon size={20}/></span><ArrowUpRight size={17} aria-hidden="true"/></div>
    <div><p className="text-3xl font-bold tracking-tight">{String(value).padStart(2, '0')}</p><p className="mt-1 text-sm font-semibold">{label}</p><p className="mt-1 text-xs leading-relaxed">{caption}</p></div>
  </Link>
}

/** Calendário do mês actual, com o dia de hoje assinalado. */
function Calendario() {
  const hoje = new Date()
  const primeiroDia = (new Date(hoje.getFullYear(), hoje.getMonth(), 1).getDay() + 6) % 7 // segunda-feira = 0
  const diasNoMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).getDate()
  const mes = hoje.toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' })
  return <section aria-labelledby="titulo-calendario" className="calendar-card p-5">
    <div className="flex items-center justify-between gap-3"><div><h2 id="titulo-calendario" className="font-bold">Calendário</h2><p className="mt-1 text-xs">Mês actual</p></div><CalendarDays size={20} aria-hidden="true"/></div>
    <div className="mt-5 flex items-center justify-between"><strong className="capitalize">{mes}</strong></div>
    <div className="mt-4 grid grid-cols-7 gap-y-2 text-center text-xs">
      {['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(d => <span key={d} aria-hidden="true">{d}</span>)}
      {Array.from({length:42},(_,i)=>{const d=i-primeiroDia+1;const dia=d>0&&d<=diasNoMes;const eHoje=dia&&d===hoje.getDate();return <span key={i} aria-current={eHoje?'date':undefined} className={eHoje?'calendar-day-selected py-1':'py-1'}>{dia?d:''}</span>})}
    </div>
  </section>
}

export function Dashboard({incidents, measures, students}: {incidents:Incident[]; measures:Measure[]; students:Student[]}) {
  const { canWrite, user } = useSession()
  const { classes } = useData()
  const hora = new Date().getHours()
  const saudacao = hora < 12 ? 'Bom dia' : hora < 19 ? 'Boa tarde' : 'Boa noite'
  const chart = classes.map(c => c.name).map(name => ({turma:name, total:incidents.filter(i => i.className === name).length}))
  const pending = measures.filter(m => m.status === 'Pendente')
  const repeatStudents = students.filter(s => incidents.filter(i => i.students.includes(s.id)).length > 1).length
  const statuses = [
    {label:'Nova', count:incidents.filter(i => i.status === 'Nova').length, className:'status-dot-blue'},
    {label:'Em curso', count:incidents.filter(i => i.status === 'Em curso').length, className:'status-dot-yellow'},
    {label:'Resolvida', count:incidents.filter(i => i.status === 'Resolvida').length, className:'status-dot-lilac'},
  ]
  return <>
    <PageHeader title="Painel de acompanhamento" description="Uma visão geral do que acontece no seu turno."/>
    <section className="welcome-banner mb-5 flex flex-wrap items-center justify-between gap-4 p-5">
      <div className="flex items-center gap-4"><span className="welcome-icon"><GraduationCap size={26}/></span><div><p className="text-base font-bold">{saudacao}, {user?.nome.split(' ')[0]}!</p><p className="mt-1 text-sm leading-relaxed">Tudo o que precisa para acompanhar o seu turno, num só lugar.</p></div></div>
      {canWrite && <Link to="/ocorrencias/nova" className="btn btn-primary"><FilePlus2 size={16}/> Nova ocorrência</Link>}
    </section>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      <StatCard label="Ocorrências registadas" value={incidents.length} caption="Total registado" index={0} to="/ocorrencias"/>
      <StatCard label="Em aberto" value={incidents.filter(i => i.status !== 'Resolvida').length} caption="A precisar de atenção" index={1} to="/ocorrencias"/>
      <StatCard label="Medidas por cumprir" value={pending.length} caption="Acompanhamento pendente" index={2} to="/medidas"/>
      <StatCard label="Alunos com reincidência" value={repeatStudents} caption="Mais de uma ocorrência" index={3} to="/alunos"/>
    </div>
    <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex min-w-0 flex-col gap-5">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(220px,1fr)]">
          <section className="card min-w-0 p-5"><SectionHeading title="Ocorrências por turma" subtitle="Distribuição dos registos por turma"/><div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"><span className="chart-legend-dot"/> Ocorrências registadas</div><ChartContainer config={{total:{label:'Ocorrências',color:'var(--chart-1)'}}} className="mt-3 h-[210px] w-full"><BarChart accessibilityLayer data={chart} margin={{left:-25,right:8,top:5}}><CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3"/><XAxis dataKey="turma" tickLine={false} axisLine={false} tickMargin={10} fontSize={11}/><YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11}/><ChartTooltip content={<ChartTooltipContent/>}/><Bar dataKey="total" radius={[6,6,0,0]} barSize={35} isAnimationActive={false}>{chart.map((item,index)=><Cell key={item.turma} fill={index % 2 ? 'var(--chart-2)' : 'var(--chart-1)'}/>)}</Bar></BarChart></ChartContainer><ul className="sr-only">{chart.map(c=><li key={c.turma}>Turma {c.turma}: {c.total} ocorrências</li>)}</ul></section>
          <section className="card p-5"><SectionHeading title="Estado dos registos" subtitle="Como estão as ocorrências"/><div className="mt-5 flex items-center gap-3"><span className="summary-icon"><Layers3 size={22}/></span><div><p className="text-2xl font-bold">{incidents.length}</p><p className="text-xs text-muted-foreground">Ocorrências no total</p></div></div><div className="mt-5 flex h-3 overflow-hidden rounded-full bg-muted" aria-hidden="true">{statuses.map(s=><span key={s.label} className={s.className} style={{width: `${incidents.length ? s.count / incidents.length * 100 : 0}%`}}/>)}</div><div className="mt-5 flex flex-col gap-3">{statuses.map(s=><div key={s.label} className="flex items-center justify-between gap-3 text-sm"><span className="flex items-center gap-2"><span className={`size-2 rounded-full ${s.className}`}/>{s.label}</span><strong>{String(s.count).padStart(2,'0')}</strong></div>)}</div></section>
        </div>
        <section className="card overflow-hidden"><div className="p-5"><SectionHeading title="Ocorrências recentes" subtitle="Últimos registos efectuados" to="/ocorrencias"/></div><DataTable headers={['Referência','Aluno / Turma','Tipo','Data','Estado','']} empty={incidents.length===0}>{incidents.slice(0,5).map(i=><tr key={i.id}><td><Link className="font-bold text-primary" to={`/ocorrencias/${i.id}`}>{i.id}</Link></td><td><div className="flex items-center gap-3"><Avatar name={students.find(s=>s.id===i.students[0])?.name||'Aluno'}/><span><strong className="block">{students.find(s=>s.id===i.students[0])?.name||'Aluno'}</strong><span className="text-xs text-muted-foreground">{i.className}</span></span></div></td><td>{i.type}</td><td>{formatDate(i.date)}</td><td><StatusBadge status={i.status}/></td><td><Link aria-label={`Ver ocorrência ${i.id}`} to={`/ocorrencias/${i.id}`} className="text-primary"><ArrowUpRight size={16}/></Link></td></tr>)}</DataTable></section>
      </div>
      <div className="flex min-w-0 flex-col gap-5">
        <Calendario/>
        <section className="card p-5"><SectionHeading title="A precisar de atenção" subtitle="Medidas com acompanhamento pendente" to="/medidas"/><div className="mt-5 flex flex-col gap-3">{pending.slice(0,3).map(m=><Link to={`/ocorrencias/${m.incidentId}`} key={m.id} className="attention-item"><span className="attention-icon"><Clock3 size={16}/></span><span className="min-w-0"><strong className="block text-sm">{m.name}</strong><span className="mt-1 block text-xs text-muted-foreground">{m.student}</span><span className="mt-1 block text-xs font-semibold">Prazo: {formatDate(m.deadline)}</span></span></Link>)}{pending.length===0&&<p className="text-sm text-muted-foreground">Não há medidas pendentes.</p>}</div></section>
        <section className="card p-5"><SectionHeading title="Acesso rápido" subtitle="Continue o seu trabalho"/><div className="mt-4 flex flex-col gap-2"><Link className="quick-link" to="/alunos"><UsersRound size={17}/> Consultar alunos <ArrowRight size={15} className="ml-auto"/></Link><Link className="quick-link" to="/turmas"><GraduationCap size={17}/> Ver turmas <ArrowRight size={15} className="ml-auto"/></Link><Link className="quick-link" to="/medidas"><CheckCircle2 size={17}/> Acompanhar medidas <ArrowRight size={15} className="ml-auto"/></Link></div></section>
      </div>
    </div>
  </>
}
