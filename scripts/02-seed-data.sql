-- Seed data for Property Management System
-- Insert sample data for testing and demonstration

-- Insert admin user
INSERT INTO users (id, email, full_name, phone, role) VALUES 
('00000000-0000-0000-0000-000000000001', 'admin@propertymanager.com', 'System Administrator', '+254700000001', 'admin'),
('00000000-0000-0000-0000-000000000002', 'caretaker@propertymanager.com', 'John Caretaker', '+254700000002', 'caretaker');

-- Insert sample properties
INSERT INTO properties (id, name, address, description, total_units, caretaker_id) VALUES 
('10000000-0000-0000-0000-000000000001', 'Sunrise Apartments', '123 Nairobi Road, Nairobi', 'Modern apartment complex with 20 units', 20, '00000000-0000-0000-0000-000000000002'),
('10000000-0000-0000-0000-000000000002', 'Garden View Estate', '456 Mombasa Avenue, Nairobi', 'Family-friendly estate with garden views', 15, '00000000-0000-0000-0000-000000000002');

-- Insert sample units
INSERT INTO units (id, property_id, unit_number, unit_type, monthly_rent, status) VALUES 
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'A001', '1 bedroom', 25000.00, 'occupied'),
('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'A002', '1 bedroom', 25000.00, 'occupied'),
('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'A003', '2 bedroom', 35000.00, 'occupied'),
('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000001', 'B001', '2 bedroom', 35000.00, 'occupied'),
('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000001', 'B002', '1 bedroom', 25000.00, 'vacant'),
('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000002', 'C001', '2 bedroom', 40000.00, 'occupied');

-- Insert sample tenant users
INSERT INTO users (id, email, full_name, phone, role) VALUES 
('30000000-0000-0000-0000-000000000001', 'john.doe@email.com', 'John Doe', '+254712345678', 'tenant'),
('30000000-0000-0000-0000-000000000002', 'jane.smith@email.com', 'Jane Smith', '+254723456789', 'tenant'),
('30000000-0000-0000-0000-000000000003', 'mike.johnson@email.com', 'Mike Johnson', '+254734567890', 'tenant'),
('30000000-0000-0000-0000-000000000004', 'sarah.wilson@email.com', 'Sarah Wilson', '+254745678901', 'tenant');

-- Insert sample tenants
INSERT INTO tenants (id, user_id, id_number, full_name, phone, email, unit_id, lease_start_date, lease_end_date, deposit_amount, status) VALUES 
('40000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', '12345678', 'John Doe', '+254712345678', 'john.doe@email.com', '20000000-0000-0000-0000-000000000001', '2024-01-01', '2024-12-31', 50000.00, 'active'),
('40000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', '23456789', 'Jane Smith', '+254723456789', 'jane.smith@email.com', '20000000-0000-0000-0000-000000000002', '2024-02-01', '2025-01-31', 50000.00, 'active'),
('40000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000003', '34567890', 'Mike Johnson', '+254734567890', 'mike.johnson@email.com', '20000000-0000-0000-0000-000000000003', '2024-01-15', '2024-12-15', 70000.00, 'active'),
('40000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000004', '45678901', 'Sarah Wilson', '+254745678901', 'sarah.wilson@email.com', '20000000-0000-0000-0000-000000000004', '2024-03-01', '2025-02-28', 70000.00, 'active');

-- Insert sample payments (some paid, some pending)
INSERT INTO payments (tenant_id, unit_id, amount, payment_type, payment_date, due_date, status, reference_number) VALUES 
('40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 25000.00, 'rent', '2025-01-02', '2025-01-01', 'paid', 'PAY001'),
('40000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', 25000.00, 'rent', '2025-01-02', '2025-01-01', 'paid', 'PAY002'),
('40000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000003', 35000.00, 'rent', '2025-01-15', '2025-01-15', 'paid', 'PAY003'),
('40000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000004', 35000.00, 'rent', NULL, '2025-02-01', 'pending', NULL);

-- Insert sample utility bills
INSERT INTO utility_bills (unit_id, bill_type, amount, billing_period_start, billing_period_end, due_date, status, meter_reading_previous, meter_reading_current, rate_per_unit) VALUES 
('20000000-0000-0000-0000-000000000001', 'water', 1500.00, '2024-12-01', '2024-12-31', '2025-01-15', 'paid', 100.0, 150.0, 30.0),
('20000000-0000-0000-0000-000000000001', 'electricity', 3200.00, '2024-12-01', '2024-12-31', '2025-01-15', 'paid', 500.0, 580.0, 40.0),
('20000000-0000-0000-0000-000000000002', 'water', 1200.00, '2024-12-01', '2024-12-31', '2025-01-15', 'pending', 80.0, 120.0, 30.0),
('20000000-0000-0000-0000-000000000003', 'electricity', 4500.00, '2024-12-01', '2024-12-31', '2025-01-15', 'overdue', 600.0, 712.5, 40.0);

-- Insert sample maintenance requests
INSERT INTO maintenance_requests (tenant_id, unit_id, title, description, priority, status, estimated_cost) VALUES 
('40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Leaking Faucet', 'Kitchen faucet is leaking and needs repair', 'medium', 'pending', 2000.00),
('40000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000003', 'Broken Window', 'Bedroom window glass is cracked', 'high', 'in_progress', 5000.00);
