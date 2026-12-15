-- Archivo: database/migrations/001_r5_oauth.sql
-- Proyecto: R5 Sistema de usuarios.
-- Propósito: Módulo 001_r5_oauth: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
-- Seguridad: conserva las restricciones y contratos de persistencia existentes.

USE sistema_usuarios_r5;

-- Ejecutar una sola vez sobre una instalación R3 existente.
ALTER TABLE users
  MODIFY COLUMN email VARCHAR(160) NULL,
  MODIFY COLUMN password_hash VARCHAR(255) NULL,
  ADD COLUMN avatar_url VARCHAR(500) NULL;

CREATE TABLE IF NOT EXISTS oauth_accounts (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  provider VARCHAR(30) NOT NULL,
  provider_user_id VARCHAR(255) NOT NULL,
  email_provider VARCHAR(160) NULL,
  avatar_url VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_oauth_provider_user (provider, provider_user_id),
  UNIQUE KEY uq_oauth_user_provider (user_id, provider),
  CONSTRAINT fk_oauth_accounts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
