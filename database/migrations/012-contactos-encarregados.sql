-- Aplicar à base existente sem apagar os dados.
CREATE TABLE IF NOT EXISTS contacto_encarregado (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ocorrencia_id INT NOT NULL,
  data DATE NOT NULL,
  meio ENUM('Telefone','Presencial') NOT NULL,
  resumo VARCHAR(2000) NOT NULL,
  FOREIGN KEY (ocorrencia_id) REFERENCES ocorrencia(id) ON DELETE CASCADE,
  INDEX idx_contacto_ocorrencia_data (ocorrencia_id, data)
);