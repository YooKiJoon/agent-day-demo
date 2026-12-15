CREATE TABLE production_batches (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  production_volume integer NOT NULL,
  production_cost numeric NOT NULL,
  supplier_quality numeric NOT NULL,
  delivery_delay integer NOT NULL,
  defect_rate numeric NOT NULL,
  quality_score numeric NOT NULL,
  maintenance_hours integer NOT NULL,
  downtime_percentage numeric NOT NULL,
  inventory_turnover numeric NOT NULL,
  stockout_rate numeric NOT NULL,
  worker_productivity numeric NOT NULL,
  safety_incidents integer NOT NULL,
  energy_consumption numeric NOT NULL,
  energy_efficiency numeric NOT NULL,
  additive_process_time numeric NOT NULL,
  additive_material_cost numeric NOT NULL,
  defect_status integer NOT NULL
);

CREATE TABLE corrective_actions (
  batch_id integer PRIMARY KEY REFERENCES production_batches (id),
  content text NOT NULL CHECK (content ~ '[^[:space:]]')
);

REVOKE ALL ON corrective_actions FROM app_readonly;
