#!/bin/bash
set -euo pipefail

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "postgres" <<-EOSQL
    CREATE USER ${IDENTITY_DB_USER:-identity_user} WITH PASSWORD '${IDENTITY_DB_PASSWORD:-identity_dev_change_me}';
    CREATE DATABASE ${IDENTITY_DB_NAME:-identity_db} OWNER ${IDENTITY_DB_USER:-identity_user};

    CREATE USER ${LEARNING_DB_USER:-learning_user} WITH PASSWORD '${LEARNING_DB_PASSWORD:-learning_dev_change_me}';
    CREATE DATABASE ${LEARNING_DB_NAME:-learning_db} OWNER ${LEARNING_DB_USER:-learning_user};

    CREATE USER ${ASSESSMENT_DB_USER:-assessment_user} WITH PASSWORD '${ASSESSMENT_DB_PASSWORD:-assessment_dev_change_me}';
    CREATE DATABASE ${ASSESSMENT_DB_NAME:-assessment_db} OWNER ${ASSESSMENT_DB_USER:-assessment_user};

    CREATE USER ${AI_DB_USER:-ai_user} WITH PASSWORD '${AI_DB_PASSWORD:-ai_dev_change_me}';
    CREATE DATABASE ${AI_DB_NAME:-ai_db} OWNER ${AI_DB_USER:-ai_user};
EOSQL

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "${AI_DB_NAME:-ai_db}" <<-EOSQL
    CREATE EXTENSION IF NOT EXISTS vector;
    CREATE EXTENSION IF NOT EXISTS pg_trgm;
EOSQL

