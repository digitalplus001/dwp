-- Digital Wealth Partners — Private Client service orders (manual payment flow)
-- No payment gateway: the admin publishes payment details in site_config, the
-- client pays directly, then uploads proof for admin review.

CREATE TABLE IF NOT EXISTS service_orders (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  service_key     text NOT NULL,
  package_key     text NOT NULL,
  service_name    text NOT NULL,
  package_name    text NOT NULL,
  amount          numeric(12,2) NOT NULL DEFAULT 0,
  billing         text NOT NULL DEFAULT '',
  details         jsonb NOT NULL DEFAULT '{}'::jsonb,
  status          text NOT NULL DEFAULT 'awaiting_payment',
  payment_method  text,
  payment_ref     text,
  proof_path      text,
  proof_url       text,
  proof_name      text,
  admin_note      text,
  paid_at         timestamptz,
  completed_at    timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_service_orders_user    ON service_orders(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_service_orders_status  ON service_orders(status);
CREATE INDEX IF NOT EXISTS idx_service_orders_created ON service_orders(created_at DESC);

-- Private Client payments are crypto only. Payment details come from the
-- admin-managed crypto wallet addresses (site_config "depositWallets").
