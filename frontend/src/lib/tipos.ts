// Tipos usados pelas páginas e função de formatação de datas.
// (Os dados vêm sempre da API: aqui não há dados de exemplo.)

export type Student = { id: string; dbId?: number; name: string; className: string; course: string; shift: string; guardian: string; phone: string; guardianRelation?: string }
export type Incident = { id: string; date: string; type: string; location: string; className: string; students: string[]; severity: string; status: string; description: string; people: string; witnesses: string }
export type Measure = { id: string; incidentId: string; student: string; name: string; deadline: string; status: string }
export type Klass = { id?: number; name: string; course: string; shift: string; grade: string; count: number }

export const formatDate = (date: string) => date ? new Date(`${date}T12:00:00`).toLocaleDateString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric' }).replace('.', '') : '—'
