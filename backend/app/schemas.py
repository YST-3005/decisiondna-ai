from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional, Dict, Any

# Memory Schemas
class MemoryBase(BaseModel):
    title: str
    content: str
    category: str
    tags: List[str] = []
    importance_score: float = 1.0
    decay_rate: float = 0.01
    metadata_json: Dict[str, Any] = {}

class MemoryCreate(MemoryBase):
    pass

class MemoryResponse(MemoryBase):
    id: int
    last_accessed: datetime
    created_at: datetime
    archived: bool

    class Config:
        from_attributes = True

# Memory Relation Schema
class MemoryRelationSchema(BaseModel):
    source_id: int
    target_id: int
    relationship_type: str

# Decision Schemas
class DecisionBase(BaseModel):
    title: str
    summary: str
    alternatives: List[str] = []
    makers: List[str] = []
    confidence: float
    expected_outcome: str
    actual_outcome: Optional[str] = None
    lessons_learned: Optional[str] = None
    risks: List[str] = []
    business_impact: Dict[str, Any] = {}
    score: float
    fingerprint: str
    project: str
    department: str

class DecisionCreate(DecisionBase):
    pass

class DecisionResponse(DecisionBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# Agent Log Schema
class AgentLogSchema(BaseModel):
    id: int
    session_id: str
    agent_name: str
    step_index: int
    status: str
    task: str
    input_data: str
    output_data: str
    execution_time_ms: float
    cost: float
    created_at: datetime

    class Config:
        from_attributes = True

# Query Execution Schemas
class QueryRequest(BaseModel):
    query: str
    filters: Optional[Dict[str, Any]] = None

class AgentStepDetails(BaseModel):
    agent_name: str
    status: str
    execution_time_ms: float
    confidence: float
    reasoning_summary: str
    memory_used: Optional[str] = None
    model_used: Optional[str] = None
    estimated_cost: float
    latency_savings: float
    output: Dict[str, Any]

class QueryResponse(BaseModel):
    session_id: str
    answer: str
    confidence: float
    model_used: str
    why_model_selected: str
    estimated_cost: float
    latency_ms: float
    explainability: Dict[str, Any]
    steps: List[AgentStepDetails]

# What-if Simulation Schemas
class SimulationRequest(BaseModel):
    decision_id: Optional[int] = None
    variable_changes: Dict[str, Any]  # e.g. {"budget": -20000, "timeline_weeks": 4, "vendor": "Alternative B"}

class SimulationResult(BaseModel):
    success_probability: float
    expected_roi: float
    risks_detected: List[str]
    impact_metrics: Dict[str, Any]
    comparison_chart_data: List[Dict[str, Any]]

# Settings update
class SettingsUpdate(BaseModel):
    openai_key: Optional[str] = None
    anthropic_key: Optional[str] = None
    gemini_key: Optional[str] = None
    groq_key: Optional[str] = None
    ollama_url: Optional[str] = None
