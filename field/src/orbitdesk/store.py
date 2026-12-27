"""Local SQLAlchemy model and a separate schema migration exercise."""
# SQLAlchemy ORM types, pooled engine builder, and Alembic programmatic migration helpers.
from sqlalchemy import String,create_engine,select,UniqueConstraint
from sqlalchemy.orm import DeclarativeBase, Mapped,mapped_column,Session
from sqlalchemy.pool import QueuePool
from alembic.migration import MigrationContext
from alembic.operations import Operations
from sqlalchemy import Column,text

class Base(DeclarativeBase): pass
# Relational mapping for tenant-scoped policy rows with a unique (tenant, code) constraint.
class Policy(Base):
    __tablename__="policy"
    id:Mapped[int]=mapped_column(primary_key=True)
    tenant:Mapped[str]=mapped_column(String(40))
    code:Mapped[str]=mapped_column(String(40))
    body:Mapped[str]
    __table_args__=(UniqueConstraint("tenant","code"),)

def demo():
    # Create an in-memory SQLite engine with a single-connection pool and emit the initial schema.
    engine=create_engine("sqlite://",poolclass=QueuePool,pool_size=1,max_overflow=0)
    Base.metadata.create_all(engine)
    # Seed initial return policies for two tenants inside an explicit transaction.
    with Session(engine) as s, s.begin():
        s.add_all([Policy(tenant=t,code="return",body=b) for t,b in [("north","30 days"),("south","7 days")]])
    # Apply an online Alembic column addition with a server default and verify backfilled counts.
    with engine.begin() as conn:
        ops=Operations(MigrationContext.configure(conn))
        ops.add_column("policy",Column("revision",String(20),server_default="v1",nullable=False))
        print(conn.execute(text("select revision, count(*) from policy group by revision")).all())
    # Query the north tenant's return policy back through the ORM session.
    with Session(engine) as s:
        print(s.scalars(select(Policy.body).where(Policy.tenant=="north",Policy.code=="return")).one())
if __name__=="__main__": demo()