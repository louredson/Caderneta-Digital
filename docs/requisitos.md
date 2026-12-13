# Documento de requisitos: Caderneta Digital do Coordenador de Turno

## 1. Actores e perfis de utilizador

| Perfil | Descrição | Pode fazer |
|---|---|---|
| Administrador | Responsável pela configuração do sistema | Gerir utilizadores, permissões, turnos, cursos, classes e turmas |
| Coordenador de turno | Utilizador principal; acompanha alunos e ocorrências | Registar e consultar alunos, ocorrências, medidas, contactos e reuniões; consultar o histórico; gerar relatórios |
| Direcção | Consulta resumos | Consultar relatórios e indicadores (só leitura) |

## 2. Requisitos funcionais

| ID | Requisito | Issue | Prioridade |
|---|---|---|---|
| RF01 | O sistema permite iniciar e terminar sessão com e-mail e palavra-passe | #2 | Mínimo |
| RF02 | O sistema limita o acesso de cada perfil ao que lhe é permitido | #3 | Mínimo |
| RF03 | O administrador gere turnos, cursos, classes e turmas | #4 | Mínimo |
| RF04 | O coordenador regista e pesquisa alunos | #5 | Mínimo |
| RF05 | O coordenador regista ocorrências com data, local, tipo e descrição detalhada | #6 | Mínimo |
| RF06 | O coordenador associa vários alunos à mesma ocorrência | #7 | Mínimo |
| RF07 | O coordenador regista testemunhas e intervenientes | #8 | Mínimo |
| RF08 | O coordenador regista medidas e decisões e acompanha o seu cumprimento | #9 | Mínimo |
| RF09 | O coordenador consulta o histórico individual do aluno | #10 | Mínimo |
| RF10 | O coordenador regista encarregados de educação e associa-os a alunos | #11 | Seguinte |
| RF11 | O coordenador regista contactos com encarregados | #12 | Seguinte |
| RF12 | O coordenador agenda reuniões de acompanhamento | #13 | Seguinte |
| RF13 | O sistema gera relatórios por turma | #14 | Seguinte |
| RF14 | O sistema mostra notificações e lembretes de medidas e reuniões | #15 | Seguinte |
| RF15 | O administrador gere utilizadores e permissões | #18 | Seguinte (implementado) |

## 3. Requisitos não funcionais

| ID | Categoria | Requisito |
|---|---|---|
| RNF01 | Segurança | As palavras-passe são guardadas com hash, nunca em texto simples |
| RNF02 | Segurança | Cada perfil só vê e faz o que lhe é permitido |
| RNF03 | Segurança | Todos os dados de teste, demonstração e publicação são fictícios (Lei n.º 22/11) |
| RNF04 | Usabilidade | Todos os campos dos formulários têm etiquetas claras |
| RNF05 | Usabilidade | As mensagens de erro explicam como corrigir o problema |
| RNF06 | Usabilidade | A interface segue as dez heurísticas de Nielsen |
| RNF07 | Acessibilidade | O contraste entre texto e fundo é suficiente (WCAG 2.2) |
| RNF08 | Acessibilidade | As imagens informativas têm texto alternativo |
| RNF09 | Acessibilidade | Toda a aplicação pode ser usada só com o teclado |
| RNF10 | Portabilidade | A interface adapta-se ao computador e ao telemóvel |
| RNF11 | Execução | A aplicação executa localmente a partir do repositório, seguindo o README |

## 4. Histórias de utilizador e critérios de aceitação

Cada requisito funcional tem uma história de utilizador, no formato «Como <tipo de utilizador>, quero <acção>, para <benefício>», e os respectivos critérios de aceitação, escritos na issue indicada na coluna «Issue» da secção 2. O repositório é a fonte única, para evitar duplicação e divergências.

## 5. Ordem da lista do produto e justificação

A ordem segue as dependências entre funções e o produto mínimo obrigatório do enunciado:

1. **Sprint 1: RF01 e RF02 (login e perfis).** Sem autenticação não há acesso por perfil e todas as outras funções dependem dela.
2. **Sprint 2: RF03 a RF06 (turmas, alunos, ocorrências).** Não se registam ocorrências sem alunos, nem alunos sem turmas.
3. **Sprint 3: RF07 a RF09 (testemunhas, medidas, histórico).** Dependem das ocorrências e completam o produto mínimo.
4. **Sprint 4: RF10 a RF12 e RF15 (encarregados, contactos, reuniões, gestão de utilizadores).** O enunciado deixa-os para depois do produto mínimo; os contactos dependem das ocorrências e dos encarregados.
5. **Sprint 5: RF13 e RF14 (relatórios e notificações).** Precisam de dados já registados para terem utilidade.

## 6. Pedidos acrescentados, adiados e rejeitados

| Decisão | Pedido | Justificação |
|---|---|---|
| Acrescentado | Pesquisa de alunos por nome ou número (RF04) | O coordenador precisa de encontrar rapidamente um aluno entre muitos |
| Adiado e depois implementado | Gerir utilizadores e permissões (RF15) | Foi planeado fora do produto mínimo, onde os utilizadores vêm do script de dados fictícios; acabou implementado (issue #18) |
| Adiado | Notificações e lembretes (RF14) | Só fazem sentido depois de existirem medidas e reuniões registadas |
| Rejeitado | Envio de SMS ou e-mail reais nas notificações | Exige serviços externos e dados pessoais reais, o que contraria o uso de dados fictícios; as notificações ficam dentro da aplicação |

## 7. Diagramas

- Casos de uso: `../casos-de-uso.png`
- Modelo de dados: `../modelo-de-dados.png`
