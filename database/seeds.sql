-- Dados FICTÍCIOS (Lei n.º 22/11): nenhum nome, número ou contacto corresponde a uma pessoa real.
-- Palavra-passe de todas as contas de teste: Caderneta2026!
-- Correr SEMPRE depois do schema.sql (que deixa as tabelas vazias).
SET NAMES utf8mb4;
USE caderneta_digital;

INSERT INTO utilizador (nome, email, senha_hash, perfil) VALUES
 ('Paulo Nsimba',   'admin@escola.ao',        '$2b$10$bKiXLJI6FxIm1WPjTb/b0.J7phOFcAlhv1T2jJoLiQq33gfCWd8w2', 'administrador'),
 ('Celina Matondo', 'coordenador@escola.ao',  '$2b$10$bKiXLJI6FxIm1WPjTb/b0.J7phOFcAlhv1T2jJoLiQq33gfCWd8w2', 'coordenador'),
 ('Mário Lussati',  'direcao@escola.ao',      '$2b$10$bKiXLJI6FxIm1WPjTb/b0.J7phOFcAlhv1T2jJoLiQq33gfCWd8w2', 'direcao');

INSERT INTO curso (nome)  VALUES ('Informática'), ('Electrotecnia'), ('Gestão');
INSERT INTO turno (nome)  VALUES ('Manhã'), ('Tarde');
INSERT INTO classe (nome) VALUES ('10ª classe'), ('11ª classe'), ('12ª classe');

INSERT INTO turma (nome, curso_id, turno_id, classe_id) VALUES
 ('10ª A',1,1,1), ('10ª B',2,1,1), ('11ª A',1,2,2), ('11ª B',2,1,2), ('12ª A',3,2,3), ('12ª C',3,2,3);

INSERT INTO aluno (numero_processo, nome, turma_id) VALUES
 ('A-001','Ana Mavungo',1), ('A-002','Daniel Kiala',4), ('A-003','Carla Domingos',1), ('A-004','Mateus Quissanga',6),
 ('A-005','Lídia Cangola',3), ('A-006','Tomás Bunga',2), ('A-007','Milena Cassoma',5), ('A-008','Lucas Tchindele',4);

INSERT INTO encarregado (nome, telefone) VALUES ('Marta Mavungo','+244 923 000 101'), ('José Kiala','+244 923 000 102');
INSERT INTO aluno_encarregado (aluno_id, encarregado_id, parentesco) VALUES (1,1,'Mãe'), (2,2,'Pai');

INSERT INTO ocorrencia (data, local, tipo, gravidade, estado, descricao, intervenientes, testemunhas, registado_por) VALUES
 ('2026-12-01','Pátio','Conflito entre alunos','Grave','Em curso','Desentendimento entre alunos durante o intervalo.','Coord. Celina Matondo','Funcionária de serviço',2),
 ('2026-12-03','Sala de aula','Atraso recorrente','Leve','Nova','Terceiro atraso na mesma semana.','Prof. Mário Lussati','Delegado de turma',2);
INSERT INTO ocorrencia_aluno (ocorrencia_id, aluno_id) VALUES (1,2), (1,8), (2,1);
INSERT INTO medida (ocorrencia_id, aluno_id, descricao, prazo, decidida_por) VALUES
 (1,2,'Sessão de mediação','2026-12-10',2), (2,1,'Conversa com encarregado','2026-12-08',2);
