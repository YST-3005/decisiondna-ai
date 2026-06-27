from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class Memory(Base):
    __tablename__ = "memories"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    content = Column(Text, nullable=False)
    category = Column(String, index=True)  # Meetings, Emails, Policies, Contracts, Architecture
    tags = Column(String, default="[]")    # JSON list of tags
    importance_score = Column(Float, default=1.0)
    decay_rate = Column(Float, default=0.01)
    last_accessed = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)
    archived = Column(Boolean, default=False)
    metadata_json = Column(Text, default="{}")  # JSON containing departments, projects, people involved

class MemoryRelation(Base):
    __tablename__ = "memory_relations"

    id = Column(Integer, primary_key=True, index=True)
    source_id = Column(Integer, index=True)
    target_id = Column(Integer, index=True)
    relationship_type = Column(String)  # references, conflicts, updates, belongs_to

class Decision(Base):
    __tablename__ = "decisions"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    summary = Column(Text, nullable=False)
    alternatives = Column(Text, default="[]")  # JSON list
    makers = Column(Text, default="[]")        # JSON list
    confidence = Column(Float, default=0.9)
    expected_outcome = Column(Text)
    actual_outcome = Column(Text, nullable=True)
    lessons_learned = Column(Text, nullable=True)
    risks = Column(Text, default="[]")          # JSON list
    business_impact = Column(Text, default="{}") # JSON dict (financial, technical, etc.)
    score = Column(Float, default=7.0)
    fingerprint = Column(String, unique=True, index=True)
    project = Column(String, index=True)
    department = Column(String, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class AgentLog(Base):
    __tablename__ = "agent_logs"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, index=True)
    agent_name = Column(String, index=True)
    step_index = Column(Integer)
    status = Column(String)  # processing, success, failed
    task = Column(Text)
    input_data = Column(Text)
    output_data = Column(Text)
    execution_time_ms = Column(Float)
    cost = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_email = Column(String, index=True)
    action = Column(String)
    details = Column(Text)
    ip_address = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
