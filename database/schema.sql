-- Caderneta Digital do Coordenador de Turno: esquema MySQL/MariaDB
--
-- Como aplicar (a partir da raiz do projecto), por esta ordem:
--   mysql -u root -p < database/schema.sql
--   mysql -u root -p < database/seeds.sql
--
-- ATENÇÃO: este script APAGA as tabelas e os dados que já existam na base
-- `caderneta_digital` e volta a criá-las vazias. Por isso pode ser repetido
-- sempre que se quiser recomeçar do zero (depois, voltar a correr o seeds.sql).
CREATE DATABASE IF NOT EXISTS caderneta_digital CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE caderneta_digital;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS contacto_encarregado, reuniao, medida, ocorrencia_aluno, ocorrencia, aluno_encarregado, encarregado,
  aluno, turma, classe, turno, curso, utilizador;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE utilizador (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nome          VARCHAR(100) NOT NULL,
  email         VARCHAR(100) NOT NULL UNIQUE,
  senha_hash    VARCHAR(255) NOT NULL,
  perfil        ENUM('administrador','coordenador','direcao') NOT NULL DEFAULT 'coordenador',
  ativo         BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ultimo_acesso TIMESTAMP NULL
);

CREATE TABLE curso  (id INT AUTO_INCREMENT PRIMARY KEY, nome VARCHAR(80) NOT NULL UNIQUE);
CREATE TABLE turno  (id INT AUTO_INCREMENT PRIMARY KEY, nome VARCHAR(30) NOT NULL UNIQUE);
CREATE TABLE classe (id INT AUTO_INCREMENT PRIMARY KEY, nome VARCHAR(30) NOT NULL UNIQUE);

CREATE TABLE turma (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nome       VARCHAR(20) NOT NULL UNIQUE,
  curso_id   INT NOT NULL, turno_id INT NOT NULL, classe_id INT NOT NULL,
  FOREIGN KEY (curso_id)  REFERENCES curso(id),
  FOREIGN KEY (turno_id)  REFERENCES turno(id),
  FOREIGN KEY (classe_id) REFERENCES classe(id)
);

CREATE TABLE aluno (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  numero_processo VARCHAR(20) UNIQUE,
  nome            VARCHAR(120) NOT NULL,
  turma_id        INT NOT NULL,
  ativo           BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (turma_id) REFERENCES turma(id),
  INDEX idx_aluno_nome (nome)
);

CREATE TABLE encarregado (id INT AUTO_INCREMENT PRIMARY KEY, nome VARCHAR(120) NOT NULL, telefone VARCHAR(25));
CREATE TABLE aluno_encarregado (
  aluno_id INT NOT NULL, encarregado_id INT NOT NULL, parentesco VARCHAR(30),
  PRIMARY KEY (aluno_id, encarregado_id),
  FOREIGN KEY (aluno_id) REFERENCES aluno(id) ON DELETE CASCADE,
  FOREIGN KEY (encarregado_id) REFERENCES encarregado(id) ON DELETE CASCADE
);

CREATE TABLE ocorrencia (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  data           DATE NOT NULL,
  local          VARCHAR(100) NOT NULL,
  tipo           VARCHAR(100) NOT NULL,
  gravidade      ENUM('Leve','Grave','Muito grave') NOT NULL DEFAULT 'Leve',
  estado         ENUM('Nova','Em curso','Resolvida') NOT NULL DEFAULT 'Nova',
  descricao      TEXT NOT NULL,
  intervenientes TEXT NULL,
  testemunhas    TEXT NULL,
  registado_por  INT NOT NULL,
  criado_em      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (registado_por) REFERENCES utilizador(id),
  INDEX idx_oc_data (data), INDEX idx_oc_estado (estado)
);

CREATE TABLE contacto_encarregado (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ocorrencia_id INT NOT NULL,
  data DATE NOT NULL,
  meio ENUM('Telefone','Presencial') NOT NULL,
  resumo VARCHAR(2000) NOT NULL,
  FOREIGN KEY (ocorrencia_id) REFERENCES ocorrencia(id) ON DELETE CASCADE,
  INDEX idx_contacto_ocorrencia_data (ocorrencia_id, data)
);
-- Uma ocorrência pode envolver vários alunos (relação N:N).
CREATE TABLE ocorrencia_aluno (
  ocorrencia_id INT NOT NULL, aluno_id INT NOT NULL,
  PRIMARY KEY (ocorrencia_id, aluno_id),
  FOREIGN KEY (ocorrencia_id) REFERENCES ocorrencia(id) ON DELETE CASCADE,
  FOREIGN KEY (aluno_id) REFERENCES aluno(id)
);

CREATE TABLE medida (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  ocorrencia_id INT NOT NULL, aluno_id INT NOT NULL,
  descricao     VARCHAR(255) NOT NULL,
  prazo         DATE NULL,
  estado        ENUM('Pendente','Cumprida','Incumprida') NOT NULL DEFAULT 'Pendente',
  decidida_por  INT NOT NULL,
  criado_em     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ocorrencia_id) REFERENCES ocorrencia(id) ON DELETE CASCADE,
  FOREIGN KEY (aluno_id) REFERENCES aluno(id),
  FOREIGN KEY (decidida_por) REFERENCES utilizador(id),
  INDEX idx_medida_estado (estado)
);

CREATE TABLE reuniao (
  id INT AUTO_INCREMENT PRIMARY KEY,
  data DATE NOT NULL,
  hora TIME NOT NULL,
  participantes VARCHAR(1000) NOT NULL,
  realizada BOOLEAN NOT NULL DEFAULT FALSE,
  INDEX idx_reuniao_data (data, hora)
);
