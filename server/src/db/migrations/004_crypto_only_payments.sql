-- Private Client payments are crypto only.
-- Payment details now come from the admin-managed crypto wallet addresses
-- (site_config "depositWallets"). Remove the old editable payment methods
-- table entry that held bank transfer details.

DELETE FROM site_config WHERE key = 'servicePaymentMethods';
