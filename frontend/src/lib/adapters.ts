// Converte as linhas da API (nomes em português, ids numéricos) nos tipos usados pelas páginas.
import type { Incident, Klass, Measure, Student } from './tipos'

const pad = (n: number) => String(n).padStart(3, '0')
const dia = (d?: string | null) => (d ?? '').slice(0, 10)
export const refOcorrencia = (id: number) => `OC-${pad(id)}`

export const toClass = (r: any): Klass => ({ id: r.id, name: r.nome, course: r.curso, shift: r.turno, grade: r.classe, count: Number(r.alunos) })

export const toStudent = (r: any): Student => ({
  id: r.numero_processo ?? `A-${pad(r.id)}`, dbId: r.id, name: r.nome, className: r.turma, course: r.curso, shift: r.turno,
  guardian: r.encarregado ?? '—', phone: r.telefone ?? '—',
})

export const toIncident = (r: any): Incident => {
  const alunos: any[] = typeof r.alunos_json === 'string' ? JSON.parse(r.alunos_json) : (r.alunos_json ?? [])
  return {
    id: refOcorrencia(r.id), date: dia(r.data), type: r.tipo, location: r.local, className: alunos[0]?.turma ?? '',
    students: alunos.map((a) => a.numero ?? `A-${pad(a.id)}`), severity: r.gravidade, status: r.estado,
    description: r.descricao, people: r.intervenientes ?? '—', witnesses: r.testemunhas ?? '',
  }
}

export const toMeasure = (r: any): Measure => ({
  id: `M-${pad(r.id)}`, incidentId: refOcorrencia(r.ocorrencia_id), student: r.aluno, name: r.descricao, deadline: dia(r.prazo), status: r.estado,
})
