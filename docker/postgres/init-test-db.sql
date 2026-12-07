-- Executado só na PRIMEIRA vez que o volume do banco é criado.
-- Cria um banco separado para os testes automatizados, para que eles
-- nunca apaguem os dados do banco principal (mercado).
CREATE DATABASE mercado_test;
