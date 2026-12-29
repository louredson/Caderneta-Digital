# Migração das reuniões

Para uma base já existente, selecione a base da aplicação e execute
`013-reunioes.sql` no MySQL Workbench. O ficheiro cria a tabela de reuniões
sem apagar as tabelas existentes.

Numa instalação nova, a tabela já está incluída em `database/schema.sql`.
O esquema completo apaga e recria tabelas, pelo que não deve ser executado
sobre uma base com dados que pretende conservar.

# Migração dos contactos com encarregados

Numa base existente, selecione a base da aplicação no MySQL Workbench e execute
`012-contactos-encarregados.sql`. A migração cria a tabela de contactos sem apagar
os dados existentes. Numa instalação nova, a tabela já consta de
`database/schema.sql`.

Não execute o esquema completo numa base com dados que pretende conservar.
