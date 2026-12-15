CREATE ROLE app_readonly LOGIN PASSWORD 'app_readonly';
GRANT CONNECT ON DATABASE app TO app_readonly;
REVOKE CREATE, TEMPORARY ON DATABASE app FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO app_readonly;
ALTER DEFAULT PRIVILEGES FOR ROLE app IN SCHEMA public GRANT SELECT ON TABLES TO app_readonly;
ALTER ROLE app_readonly SET default_transaction_read_only = on;
ALTER ROLE app_readonly SET statement_timeout = '10s';
