#!/usr/bin/env bash
# Seed script: creates admin user + sample data
set -e

cd "$(dirname "$0")/../backend"

if [ ! -f .env ]; then
  cp .env.example .env
  echo "Created .env from .env.example — update DATABASE_URL if needed."
fi

echo "Running Alembic migrations..."
alembic upgrade head

echo "Seeding sample data via Python..."
python - << 'EOF'
import sys, uuid
sys.path.insert(0, ".")
from datetime import datetime, date, timedelta
from app.database import SessionLocal
from app.models.driver import User, UserRole
from app.models.vehicle import Vehicle, VehicleType
from app.models.parking_lot import ParkingLot
from app.models.parking_spot import ParkingSpot, SpotType, SpotStatus
from app.models.session import ParkingSession, SessionStatus
from app.models.citation import Citation, CitationStatus, ViolationType
from app.models.permit import Permit, PermitType, PermitStatus
from app.models.payment import Payment, PaymentType, PaymentStatus, PaymentMethod
from app.core.security import hash_password

db = SessionLocal()
try:
    # ── Users ────────────────────────────────────────────────────────────────
    def get_or_create_user(email, **kwargs):
        u = db.query(User).filter(User.email == email).first()
        if not u:
            u = User(email=email, **kwargs)
            db.add(u)
        return u

    admin   = get_or_create_user("admin@example.com",   hashed_password=hash_password("admin123"),   full_name="Admin User",       role=UserRole.admin,   is_active=True, phone="555-0100")
    officer = get_or_create_user("officer@example.com", hashed_password=hash_password("officer123"), full_name="Officer Martinez",  role=UserRole.officer, is_active=True, phone="555-0101")
    d1      = get_or_create_user("alice@example.com",   hashed_password=hash_password("driver123"),  full_name="Alice Johnson",     role=UserRole.driver,  is_active=True, phone="555-0102")
    d2      = get_or_create_user("bob@example.com",     hashed_password=hash_password("driver123"),  full_name="Bob Williams",      role=UserRole.driver,  is_active=True, phone="555-0103")
    d3      = get_or_create_user("carol@example.com",   hashed_password=hash_password("driver123"),  full_name="Carol Davis",       role=UserRole.driver,  is_active=True, phone="555-0104")
    d4      = get_or_create_user("dan@example.com",     hashed_password=hash_password("driver123"),  full_name="Dan Brown",         role=UserRole.driver,  is_active=True, phone="555-0105")
    d5      = get_or_create_user("eva@example.com",     hashed_password=hash_password("driver123"),  full_name="Eva Martinez",      role=UserRole.driver,  is_active=True, phone="555-0106")
    db.flush()
    print("✔ Users seeded")

    # ── Parking Lots ─────────────────────────────────────────────────────────
    def get_or_create_lot(name, **kwargs):
        l = db.query(ParkingLot).filter(ParkingLot.name == name).first()
        if not l:
            l = ParkingLot(name=name, **kwargs)
            db.add(l)
        return l

    lot_a = get_or_create_lot("Lot A – Downtown",  address="123 Main St",       total_floors=1, hourly_rate=3.00, daily_max_rate=25.00, description="Surface lot in downtown core")
    lot_b = get_or_create_lot("Garage B – North",  address="456 Oak Ave",       total_floors=3, hourly_rate=2.50, daily_max_rate=20.00, description="Multi-story garage, covered")
    lot_c = get_or_create_lot("Lot C – Airport",   address="789 Airport Blvd",  total_floors=1, hourly_rate=5.00, daily_max_rate=40.00, description="Airport long-term surface lot")
    db.flush()
    print("✔ Parking lots seeded")

    # ── Parking Spots ─────────────────────────────────────────────────────────
    def spot_exists(lot_id, spot_number):
        return db.query(ParkingSpot).filter_by(lot_id=lot_id, spot_number=spot_number).first()

    spot_defs = [
        # Lot A – 10 spots, floor 1
        (lot_a, "A01", 1, SpotType.regular,   SpotStatus.occupied),
        (lot_a, "A02", 1, SpotType.regular,   SpotStatus.available),
        (lot_a, "A03", 1, SpotType.regular,   SpotStatus.occupied),
        (lot_a, "A04", 1, SpotType.ev,        SpotStatus.available),
        (lot_a, "A05", 1, SpotType.handicap,  SpotStatus.available),
        (lot_a, "A06", 1, SpotType.regular,   SpotStatus.occupied),
        (lot_a, "A07", 1, SpotType.reserved,  SpotStatus.reserved),
        (lot_a, "A08", 1, SpotType.regular,   SpotStatus.available),
        (lot_a, "A09", 1, SpotType.motorcycle,SpotStatus.available),
        (lot_a, "A10", 1, SpotType.regular,   SpotStatus.out_of_service),
        # Lot B – 12 spots, floors 1-3
        (lot_b, "B1-01", 1, SpotType.regular,   SpotStatus.occupied),
        (lot_b, "B1-02", 1, SpotType.regular,   SpotStatus.available),
        (lot_b, "B1-03", 1, SpotType.handicap,  SpotStatus.available),
        (lot_b, "B1-04", 1, SpotType.ev,        SpotStatus.occupied),
        (lot_b, "B2-01", 2, SpotType.regular,   SpotStatus.available),
        (lot_b, "B2-02", 2, SpotType.regular,   SpotStatus.available),
        (lot_b, "B2-03", 2, SpotType.reserved,  SpotStatus.reserved),
        (lot_b, "B2-04", 2, SpotType.regular,   SpotStatus.occupied),
        (lot_b, "B3-01", 3, SpotType.regular,   SpotStatus.available),
        (lot_b, "B3-02", 3, SpotType.regular,   SpotStatus.available),
        (lot_b, "B3-03", 3, SpotType.motorcycle,SpotStatus.available),
        (lot_b, "B3-04", 3, SpotType.regular,   SpotStatus.available),
        # Lot C – 8 spots
        (lot_c, "C01", 1, SpotType.regular,   SpotStatus.occupied),
        (lot_c, "C02", 1, SpotType.regular,   SpotStatus.available),
        (lot_c, "C03", 1, SpotType.ev,        SpotStatus.available),
        (lot_c, "C04", 1, SpotType.regular,   SpotStatus.occupied),
        (lot_c, "C05", 1, SpotType.reserved,  SpotStatus.reserved),
        (lot_c, "C06", 1, SpotType.regular,   SpotStatus.available),
        (lot_c, "C07", 1, SpotType.handicap,  SpotStatus.available),
        (lot_c, "C08", 1, SpotType.regular,   SpotStatus.available),
    ]
    spots = {}
    for lot, num, floor, stype, sstatus in spot_defs:
        s = spot_exists(lot.id, num)
        if not s:
            s = ParkingSpot(lot_id=lot.id, spot_number=num, floor=floor, spot_type=stype, status=sstatus)
            db.add(s)
        spots[num] = s
    db.flush()
    print("✔ Parking spots seeded")

    # ── Vehicles ──────────────────────────────────────────────────────────────
    def get_or_create_vehicle(plate, **kwargs):
        v = db.query(Vehicle).filter(Vehicle.plate_number == plate).first()
        if not v:
            v = Vehicle(plate_number=plate, **kwargs)
            db.add(v)
        return v

    v1 = get_or_create_vehicle("ABC-1234", make="Toyota",  model="Camry",     color="Silver",  year=2021, vehicle_type=VehicleType.car,        owner_id=d1.id)
    v2 = get_or_create_vehicle("XYZ-5678", make="Ford",    model="F-150",     color="Blue",    year=2020, vehicle_type=VehicleType.truck,      owner_id=d2.id)
    v3 = get_or_create_vehicle("DEF-9012", make="Tesla",   model="Model 3",   color="White",   year=2023, vehicle_type=VehicleType.ev,         owner_id=d3.id)
    v4 = get_or_create_vehicle("GHI-3456", make="Honda",   model="Civic",     color="Red",     year=2019, vehicle_type=VehicleType.car,        owner_id=d4.id)
    v5 = get_or_create_vehicle("JKL-7890", make="Harley",  model="Sportster", color="Black",   year=2022, vehicle_type=VehicleType.motorcycle, owner_id=d5.id)
    v6 = get_or_create_vehicle("MNO-2345", make="Chevy",   model="Spark",     color="Green",   year=2018, vehicle_type=VehicleType.car,        owner_id=d1.id)
    v7 = get_or_create_vehicle("PQR-6789", make="Rivian",  model="R1T",       color="Yellow",  year=2024, vehicle_type=VehicleType.ev,         owner_id=d2.id)
    db.flush()
    print("✔ Vehicles seeded")

    # ── Parking Sessions ──────────────────────────────────────────────────────
    now = datetime.utcnow()

    def session_exists(vehicle_id, spot_id, status):
        return db.query(ParkingSession).filter_by(vehicle_id=vehicle_id, spot_id=spot_id, status=status).first()

    sess_data = [
        # Completed sessions (past)
        dict(vehicle_id=v1.id, spot_id=spots["A01"].id, entry_time=now - timedelta(hours=26),  exit_time=now - timedelta(hours=24), fee=6.00,  status=SessionStatus.completed),
        dict(vehicle_id=v2.id, spot_id=spots["B1-01"].id,entry_time=now - timedelta(hours=50), exit_time=now - timedelta(hours=46), fee=10.00, status=SessionStatus.completed),
        dict(vehicle_id=v4.id, spot_id=spots["C01"].id,  entry_time=now - timedelta(hours=72), exit_time=now - timedelta(hours=68), fee=20.00, status=SessionStatus.completed),
        dict(vehicle_id=v6.id, spot_id=spots["A03"].id,  entry_time=now - timedelta(hours=10), exit_time=now - timedelta(hours=8),  fee=6.00,  status=SessionStatus.completed),
        dict(vehicle_id=v3.id, spot_id=spots["B2-04"].id,entry_time=now - timedelta(hours=5),  exit_time=now - timedelta(hours=3),  fee=5.00,  status=SessionStatus.completed),
        dict(vehicle_id=v7.id, spot_id=spots["C04"].id,  entry_time=now - timedelta(hours=3),  exit_time=now - timedelta(hours=1),  fee=10.00, status=SessionStatus.completed),
        # Active sessions (ongoing)
        dict(vehicle_id=v1.id, spot_id=spots["A06"].id,  entry_time=now - timedelta(hours=2),  exit_time=None, fee=None, status=SessionStatus.active),
        dict(vehicle_id=v3.id, spot_id=spots["B1-04"].id,entry_time=now - timedelta(hours=1),  exit_time=None, fee=None, status=SessionStatus.active),
    ]
    sessions = []
    for sd in sess_data:
        existing = db.query(ParkingSession).filter_by(vehicle_id=sd["vehicle_id"], spot_id=sd["spot_id"], status=sd["status"]).first()
        if not existing:
            s = ParkingSession(**sd)
            db.add(s)
            sessions.append(s)
        else:
            sessions.append(existing)
    db.flush()
    print("✔ Parking sessions seeded")

    # ── Citations ─────────────────────────────────────────────────────────────
    def citation_exists(vehicle_id, violation_type, issued_at):
        return db.query(Citation).filter_by(vehicle_id=vehicle_id, violation_type=violation_type).filter(
            Citation.issued_at >= issued_at - timedelta(minutes=1)
        ).first()

    cit_data = [
        dict(vehicle_id=v2.id, spot_id=spots["A05"].id, officer_id=officer.id, violation_type=ViolationType.handicap_violation, fine_amount=250.00, notes="Parked in handicap spot without permit", status=CitationStatus.unpaid,      issued_at=now - timedelta(days=5)),
        dict(vehicle_id=v4.id, spot_id=spots["A01"].id, officer_id=officer.id, violation_type=ViolationType.expired_meter,      fine_amount=50.00,  notes="Meter expired 45 min",                  status=CitationStatus.paid,        issued_at=now - timedelta(days=10)),
        dict(vehicle_id=v6.id, spot_id=spots["B1-01"].id,officer_id=officer.id, violation_type=ViolationType.no_permit,          fine_amount=75.00,  notes="No valid permit for reserved zone",      status=CitationStatus.appealed,    issued_at=now - timedelta(days=3),  appeal_notes="I purchased a permit online but hadn't received it yet"),
        dict(vehicle_id=v1.id, spot_id=spots["C01"].id, officer_id=officer.id, violation_type=ViolationType.double_parking,     fine_amount=100.00, notes="Blocking adjacent spot",                 status=CitationStatus.under_review,issued_at=now - timedelta(days=1)),
        dict(vehicle_id=v5.id, spot_id=spots["A07"].id, officer_id=officer.id, violation_type=ViolationType.wrong_spot_type,   fine_amount=60.00,  notes="Motorcycle in standard spot",            status=CitationStatus.dismissed,   issued_at=now - timedelta(days=15)),
        dict(vehicle_id=v7.id, spot_id=spots["B2-03"].id,officer_id=officer.id, violation_type=ViolationType.no_parking_zone,   fine_amount=150.00, notes="Parked in fire lane",                    status=CitationStatus.unpaid,      issued_at=now - timedelta(hours=6)),
    ]
    citations = []
    for cd in cit_data:
        existing = db.query(Citation).filter_by(vehicle_id=cd["vehicle_id"], violation_type=cd["violation_type"]).first()
        if not existing:
            c = Citation(**cd)
            db.add(c)
            citations.append(c)
        else:
            citations.append(existing)
    db.flush()
    print("✔ Citations seeded")

    # ── Permits ───────────────────────────────────────────────────────────────
    today = date.today()
    permit_data = [
        dict(vehicle_id=v1.id, lot_id=lot_a.id, permit_type=PermitType.monthly, start_date=today - timedelta(days=15), end_date=today + timedelta(days=15), status=PermitStatus.active),
        dict(vehicle_id=v3.id, lot_id=lot_b.id, permit_type=PermitType.annual,  start_date=today - timedelta(days=90), end_date=today + timedelta(days=275),status=PermitStatus.active),
        dict(vehicle_id=v5.id, lot_id=lot_a.id, permit_type=PermitType.weekly,  start_date=today - timedelta(days=3),  end_date=today + timedelta(days=4),  status=PermitStatus.active),
        dict(vehicle_id=v2.id, lot_id=lot_c.id, permit_type=PermitType.monthly, start_date=today - timedelta(days=45), end_date=today - timedelta(days=15), status=PermitStatus.expired),
        dict(vehicle_id=v4.id, lot_id=lot_b.id, permit_type=PermitType.monthly, start_date=today - timedelta(days=20), end_date=today + timedelta(days=10), status=PermitStatus.revoked),
    ]
    permits = []
    for pd in permit_data:
        existing = db.query(Permit).filter_by(vehicle_id=pd["vehicle_id"], lot_id=pd["lot_id"], permit_type=pd["permit_type"]).first()
        if not existing:
            p = Permit(**pd)
            db.add(p)
            permits.append(p)
        else:
            permits.append(existing)
    db.flush()
    print("✔ Permits seeded")

    # ── Payments ──────────────────────────────────────────────────────────────
    completed_sessions = [s for s in sessions if s.status == SessionStatus.completed]
    paid_citations     = [c for c in citations if c.status == CitationStatus.paid]

    payment_data = [
        # Session payments
        dict(user_id=d1.id, session_id=completed_sessions[0].id, amount=6.00,  payment_type=PaymentType.session, payment_method=PaymentMethod.credit_card, status=PaymentStatus.completed, transaction_ref=str(uuid.uuid4())[:12], created_at=completed_sessions[0].exit_time),
        dict(user_id=d2.id, session_id=completed_sessions[1].id, amount=10.00, payment_type=PaymentType.session, payment_method=PaymentMethod.mobile_pay,  status=PaymentStatus.completed, transaction_ref=str(uuid.uuid4())[:12], created_at=completed_sessions[1].exit_time),
        dict(user_id=d4.id, session_id=completed_sessions[2].id, amount=20.00, payment_type=PaymentType.session, payment_method=PaymentMethod.cash,         status=PaymentStatus.completed, transaction_ref=str(uuid.uuid4())[:12], created_at=completed_sessions[2].exit_time),
        dict(user_id=d1.id, session_id=completed_sessions[3].id, amount=6.00,  payment_type=PaymentType.session, payment_method=PaymentMethod.debit_card,  status=PaymentStatus.completed, transaction_ref=str(uuid.uuid4())[:12], created_at=completed_sessions[3].exit_time),
        dict(user_id=d3.id, session_id=completed_sessions[4].id, amount=5.00,  payment_type=PaymentType.session, payment_method=PaymentMethod.credit_card, status=PaymentStatus.completed, transaction_ref=str(uuid.uuid4())[:12], created_at=completed_sessions[4].exit_time),
        dict(user_id=d2.id, session_id=completed_sessions[5].id, amount=10.00, payment_type=PaymentType.session, payment_method=PaymentMethod.mobile_pay,  status=PaymentStatus.completed, transaction_ref=str(uuid.uuid4())[:12], created_at=completed_sessions[5].exit_time),
        # Citation payment
        dict(user_id=d4.id, citation_id=paid_citations[0].id,    amount=50.00, payment_type=PaymentType.citation, payment_method=PaymentMethod.credit_card, status=PaymentStatus.completed, transaction_ref=str(uuid.uuid4())[:12], created_at=now - timedelta(days=9)),
        # Permit payments
        dict(user_id=d1.id, permit_id=permits[0].id, amount=60.00,  payment_type=PaymentType.permit, payment_method=PaymentMethod.credit_card, status=PaymentStatus.completed, transaction_ref=str(uuid.uuid4())[:12], created_at=datetime.combine(permits[0].start_date, datetime.min.time())),
        dict(user_id=d3.id, permit_id=permits[1].id, amount=480.00, payment_type=PaymentType.permit, payment_method=PaymentMethod.debit_card,  status=PaymentStatus.completed, transaction_ref=str(uuid.uuid4())[:12], created_at=datetime.combine(permits[1].start_date, datetime.min.time())),
        dict(user_id=d5.id, permit_id=permits[2].id, amount=20.00,  payment_type=PaymentType.permit, payment_method=PaymentMethod.mobile_pay,  status=PaymentStatus.completed, transaction_ref=str(uuid.uuid4())[:12], created_at=datetime.combine(permits[2].start_date, datetime.min.time())),
    ]
    for pd in payment_data:
        ref = pd.get("transaction_ref")
        existing = db.query(Payment).filter_by(transaction_ref=ref).first() if ref else None
        if not existing:
            db.add(Payment(**pd))
    db.flush()
    print("✔ Payments seeded")

    db.commit()
    print("")
    print("═══════════════════════════════════════")
    print("  Seed complete!")
    print("  Accounts:")
    print("    admin@example.com    / admin123   (admin)")
    print("    officer@example.com  / officer123 (officer)")
    print("    alice@example.com    / driver123  (driver)")
    print("    bob@example.com      / driver123  (driver)")
    print("    carol@example.com    / driver123  (driver)")
    print("═══════════════════════════════════════")

except Exception as e:
    db.rollback()
    raise e
finally:
    db.close()
EOF

echo "Done! Backend is ready."
