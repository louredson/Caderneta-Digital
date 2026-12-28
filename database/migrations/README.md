# Migração das reuniões

Para uma base já existente, selecione a base da aplicação e execute
`013-reunioes.sql` no MySQL Workbench. O ficheiro cria a tabela de reuniões
sem apagar as tabelas existentes.

Numa instalação nova, a tabela já está incluída em `database/schema.sql`.
O esquema completo apaga e recria tabelas, pelo que não deve ser executado
sobre uma base com dados que pretende conservar.
