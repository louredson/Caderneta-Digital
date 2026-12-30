import { ArrowRight, ChevronLeft, ChevronRight, ClipboardList, FileSearch, GraduationCap, Plus, ShieldCheck, UserRound, UsersRound } from 'lucide-react'
import { Link } from 'react-router'
import { useSession } from '@/lib/session'
import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react'

export function PageHeader({ eyebrow='VISÃO GERAL', title, description, action, to }: {eyebrow?:string; title:string; description:string; action?:string; to?:string}) {
  const { canWrite } = useSession()
  const isDashboard = title === 'Painel de acompanhamento'
  const section = `${eyebrow} ${title}`.toLowerCase()
  const Icon = section.includes('ocorrência') ? ClipboardList : section.includes('medida') ? ShieldCheck : section.includes('turma') ? UsersRound : section.includes('utilizador') ? UserRound : GraduationCap
  return <div className={isDashboard ? 'mb-6 flex flex-wrap items-end justify-between gap-4' : 'page-banner mb-5 flex flex-wrap items-center justify-between gap-4'}><div className="flex items-center gap-4">{!isDashboard && <span className="page-banner-icon"><Icon size={24} aria-hidden="true"/></span>}<div><div className="mb-2 text-[11px] font-bold tracking-[.15em] text-primary">{eyebrow}</div><h1 className="text-2xl font-bold tracking-tight md:text-[28px]">{title}</h1><p className={isDashboard ? 'mt-1 text-sm text-muted-foreground' : 'mt-1 text-sm leading-relaxed'}>{description}</p></div></div>{action && to && canWrite && <Link className="btn btn-primary" to={to}><Plus size={16}/>{action}</Link>}</div>
}

export function PageHighlights({items}:{items:{label:string;value:number;caption:string}[]}) {
  const icons = [UsersRound, ClipboardList, ShieldCheck]
  const colors = ['stat-lilac', 'stat-yellow', 'stat-blue']
  return <div className="mb-5 grid gap-3 sm:grid-cols-3">{items.map((item,index)=>{const Icon=icons[index%icons.length];return <div key={item.label} className={`page-highlight ${colors[index%colors.length]}`}><span className="page-highlight-icon"><Icon size={20} aria-hidden="true"/></span><div><strong className="text-xl leading-none">{String(item.value).padStart(2,'0')}</strong><p className="mt-1 text-sm font-semibold">{item.label}</p><p className="mt-1 text-xs">{item.caption}</p></div></div>})}</div>
}
export function StatusBadge({ status }: {status:string}) { const cls = ['Resolvida','Cumprida','Activo'].includes(status) ? 'badge-green' : ['Nova','Pendente','Leve'].includes(status) ? 'badge-blue' : ['Em curso','Grave'].includes(status) ? 'badge-amber' : ['Muito grave','Incumprida'].includes(status) ? 'badge-red' : 'badge-neutral'; return <span className={`badge ${cls}`}><span aria-hidden="true">●</span>{status}</span> }
export function Avatar({name, size='normal'}:{name:string;size?:'normal'|'large'}) { return <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[#e4f3f7] font-bold text-[#297994] ${size === 'large' ? 'size-16 text-xl' : 'size-9 text-xs'}`}>{name.split(' ').slice(0,2).map(x=>x[0]).join('')}</span> }
function describeError(children: ReactNode, errorId: string): ReactNode {
  return Children.map(children, child => {
    if (!isValidElement(child)) return child
    if (typeof child.type === 'string' && ['input', 'select', 'textarea'].includes(child.type)) {
      const field = child as ReactElement<{ 'aria-describedby'?: string; 'aria-invalid'?: boolean }>
      const describedBy = field.props['aria-describedby']
      return cloneElement(field, {
        'aria-invalid': true,
        'aria-describedby': [describedBy, errorId].filter(Boolean).join(' '),
      })
    }
    return child
  })
}

export function FormField({label, id, children, error}:{label:string;id:string;children:ReactNode;error?:string}) {return <div><label className="label" htmlFor={id}>{label}</label>{error ? describeError(children, `${id}-error`) : children}{error && <p id={`${id}-error`} className="mt-1 text-xs text-[#a34442]" role="alert" aria-live="assertive">{error}</p>}</div>}
export function EmptyState({title='Nenhum resultado encontrado',description='Experimente alterar os filtros ou a pesquisa.'}:{title?:string;description?:string}) {return <div className="flex flex-col items-center gap-2 px-4 py-12 text-center"><FileSearch className="text-primary" size={24}/><strong>{title}</strong><p className="text-sm text-muted-foreground">{description}</p></div>}
export function DataTable({headers,children,empty=false,loading=false,error}:{headers:string[];children:ReactNode;empty?:boolean;loading?:boolean;error?:string}) {return <div className="table-wrap">{loading ? <p role="status" className="p-8 text-center text-muted-foreground">A carregar registos...</p> : error ? <div role="alert" className="p-8 text-center text-muted-foreground">Não foi possível apresentar os registos. {error}</div> : <><table className="mobile-table"><thead><tr>{headers.map((h,n)=><th key={n} scope="col">{h||<span className="sr-only">Acções</span>}</th>)}</tr></thead><tbody>{children}</tbody></table>{empty && <EmptyState/>}</>}</div>}
export function Timeline({ items }: {
  items: { title: string; date: string; description: string; href?: string }[]
}) {
  return (
    <ol className="flex flex-col">
      {items.map((item, i) => (
        <li key={i} className="relative flex gap-4 pb-6 last:pb-0">
          <span className="relative mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
            <span className="size-2 rounded-full bg-primary"/>
          </span>
          <div>
            {item.href ? (
              <Link to={item.href} className="font-semibold text-primary underline">
                {item.title}
              </Link>
            ) : (
              <p className="font-semibold">{item.title}</p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">{item.date}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
export function Pagination({page,total,onPage}:{page:number;total:number;onPage:(p:number)=>void}) { return <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-4 text-xs text-muted-foreground"><span>Página {page} de {Math.max(1,total)}</span><div className="flex gap-2"><button className="btn btn-light !min-h-8 !p-2 disabled:opacity-40" disabled={page<=1} onClick={()=>onPage(page-1)} aria-label="Página anterior"><ChevronLeft size={15}/></button><button className="btn btn-light !min-h-8 !p-2 disabled:opacity-40" disabled={page>=total} onClick={()=>onPage(page+1)} aria-label="Página seguinte"><ChevronRight size={15}/></button></div></div> }
export function SectionHeading({title,subtitle,to,link='Ver tudo'}:{title:string;subtitle?:string;to?:string;link?:string}) {return <div className="flex items-start justify-between gap-3"><div><h2 className="font-bold text-foreground">{title}</h2>{subtitle && <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>}</div>{to && <Link to={to} className="inline-flex items-center gap-1 text-xs font-semibold text-primary">{link}<ArrowRight size={14}/></Link>}</div>}
