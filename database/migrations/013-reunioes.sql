-- Aplicar à base existente sem apagar os dados.
CREATE TABLE IF NOT EXISTS reuniao (
  id INT AUTO_INCREMENT PRIMARY KEY,
  data DATE NOT NULL,
  hora TIME NOT NULL,
  participantes VARCHAR(1000) NOT NULL,
  realizada BOOLEAN NOT NULL DEFAULT FALSE,
  INDEX idx_reuniao_data (data, hora)
);
