import os
import json
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional

from .database import get_db, engine, Base
from .models import Memory, Decision, AgentLog, AuditLog
from .schemas import (
    QueryRequest, QueryResponse, SimulationRequest, SimulationResult, 
    SettingsUpdate, MemoryResponse, DecisionResponse
)
from .orchestrator import MasterOrchestrator
from .agents.document_agent import DocumentAgent
from .agents.memory_agent import MemoryAgent
from .agents.analytics_agent import AnalyticsAgent
from .agents.simulator_agent import SimulatorAgent
from .agents.learning_agent import LearningAgent
from .agents.graph_agent import GraphAgent
from .config import settings
from .seed import seed_database

# Initialize FastAPI app
app = FastAPI(title="DecisionDNA AI API", version="1.0.0")

# Enable CORS for the Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify frontend origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database tables
Base.metadata.create_all(bind=engine)

# Auto-seed database if empty
db = Session(bind=engine)
try:
    if db.query(Memory).count() == 0:
        print("Empty database detected. Seeding initial enterprise records...")
        seed_database()
finally:
    db.close()

# Core Orchestration Instance
orchestrator = MasterOrchestrator()

@app.get("/")
def read_root():
    return {"message": "Welcome to DecisionDNA AI Enterprise Operating System API"}

@app.post("/api/orchestrator/query", response_model=QueryResponse)
async def query_decision_dna(payload: QueryRequest, db: Session = Depends(get_db)):
    """
    Core entrypoint for user queries. Runs the 10-Agent pipeline in sequence.
    """
    if not payload.query.strip():
        raise HTTPException(status_code=400, detail="Query text cannot be empty.")
    try:
        response = await orchestrator.execute_pipeline(db, payload.query, payload.filters)
        return response
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Orchestration Error: {str(e)}")

@app.post("/api/documents/upload")
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Document Intelligence endpoint: reads and parses the document text, 
    extracts corporate entities, and commits it as a Hindsight memory node.
    """
    try:
        content_bytes = await file.read()
        content = content_bytes.decode("utf-8", errors="ignore")
        
        doc_agent = DocumentAgent()
        analysis = doc_agent.analyze_document(file.filename, content)
        
        # Save memory into Hindsight
        mem_agent = MemoryAgent()
        metadata = analysis["entities"]
        metadata["summary"] = analysis["summary"]
        
        new_memory = mem_agent.add_memory(
            db=db,
            title=analysis["title"],
            content=content,
            category=analysis["category"],
            tags=analysis["tags"],
            metadata=metadata
        )

        # Log audit action
        audit = AuditLog(
            user_email="operator@decisiondna.ai",
            action="DOCUMENT_UPLOAD",
            details=f"Uploaded and parsed file '{file.filename}' (Category: {analysis['category']}). Created Memory ID: {new_memory.id}.",
            ip_address="127.0.0.1"
        )
        db.add(audit)
        db.commit()

        return {
            "status": "success",
            "memory_id": new_memory.id,
            "analysis": analysis
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"File Processing Error: {str(e)}")

@app.get("/api/dashboard/stats")
def get_stats(db: Session = Depends(get_db)):
    """
    Returns high-level statistics for the dashboard dashboard widgets.
    """
    analytics = AnalyticsAgent()
    return analytics.get_dashboard_stats(db)

@app.get("/api/graph/data")
def get_graph_data(db: Session = Depends(get_db)):
    """
    Returns nodes and link arrays representing the Enterprise Memory Galaxy.
    """
    graph = GraphAgent()
    return graph.build_graph(db)

@app.get("/api/timeline/decisions", response_model=List[DecisionResponse])
def get_timeline_decisions(db: Session = Depends(get_db)):
    """
    Returns all previous corporate decisions sorted chronologically.
    """
    decisions = db.query(Decision).order_by(Decision.created_at.desc()).all()
    results = []
    for decision in decisions:
        results.append(DecisionResponse(
            id=decision.id,
            title=decision.title,
            summary=decision.summary,
            alternatives=json.loads(decision.alternatives) if isinstance(decision.alternatives, str) else decision.alternatives,
            makers=json.loads(decision.makers) if isinstance(decision.makers, str) else decision.makers,
            confidence=decision.confidence,
            expected_outcome=decision.expected_outcome,
            actual_outcome=decision.actual_outcome,
            lessons_learned=decision.lessons_learned,
            risks=json.loads(decision.risks) if isinstance(decision.risks, str) else decision.risks,
            business_impact=json.loads(decision.business_impact) if isinstance(decision.business_impact, str) else decision.business_impact,
            score=decision.score,
            fingerprint=decision.fingerprint,
            project=decision.project,
            department=decision.department,
            created_at=decision.created_at,
        ))
    return results

@app.post("/api/simulator/run", response_model=SimulationResult)
def run_simulation(payload: SimulationRequest):
    """
    Runs a What-if stress simulation on custom inputs.
    """
    sim = SimulatorAgent()
    return sim.run_simulation(payload.variable_changes)

@app.post("/api/learning/feedback")
def submit_feedback(decision_id: int, accepted: bool, db: Session = Depends(get_db)):
    """
    Fills reinforcement feedback loop to train learning agents.
    """
    learner = LearningAgent()
    return learner.record_feedback(db, decision_id, accepted)

@app.get("/api/logs/agents", response_model=List[Dict[str, Any]])
def get_agent_logs(db: Session = Depends(get_db)):
    """
    Retrieves execution logs for the Agent Inspector drawer.
    """
    logs = db.query(AgentLog).order_by(AgentLog.created_at.desc()).limit(100).all()
    results = []
    for log in logs:
        results.append({
            "id": log.id,
            "session_id": log.session_id,
            "agent_name": log.agent_name,
            "step_index": log.step_index,
            "status": log.status,
            "task": log.task,
            "input_data": log.input_data,
            "output_data": log.output_data,
            "execution_time_ms": log.execution_time_ms,
            "cost": log.cost,
            "created_at": log.created_at.isoformat()
        })
    return results

@app.get("/api/memories", response_model=List[MemoryResponse])
def list_memories(db: Session = Depends(get_db)):
    """
    Returns list of all available memories, running decay checks beforehand.
    """
    mem_agent = MemoryAgent()
    memories = db.query(Memory).all()
    results = []
    for m in memories:
        decay_score = mem_agent.calculate_decay(m)
        results.append(MemoryResponse(
            id=m.id,
            title=m.title,
            content=m.content,
            category=m.category,
            tags=m.tags if isinstance(m.tags, list) else eval(m.tags),
            importance_score=decay_score,
            decay_rate=m.decay_rate,
            metadata_json=m.metadata_json if isinstance(m.metadata_json, dict) else eval(m.metadata_json),
            last_accessed=m.last_accessed,
            created_at=m.created_at,
            archived=m.archived
        ))
    return results

@app.get("/api/settings")
def get_api_settings():
    """
    Checks what models are configured based on keys.
    """
    return {
        "openai_configured": bool(settings.OPENAI_API_KEY),
        "anthropic_configured": bool(settings.ANTHROPIC_API_KEY),
        "gemini_configured": bool(settings.GEMINI_API_KEY),
        "groq_configured": bool(settings.GROQ_API_KEY),
        "ollama_url": settings.OLLAMA_API_URL,
        "simulation_mode_active": not (
            settings.OPENAI_API_KEY or 
            settings.ANTHROPIC_API_KEY or 
            settings.GEMINI_API_KEY or 
            settings.GROQ_API_KEY
        )
    }

@app.post("/api/settings")
def update_settings(payload: SettingsUpdate):
    """
    Updates operational API Keys in-memory.
    """
    if payload.openai_key is not None:
        settings.OPENAI_API_KEY = payload.openai_key
    if payload.anthropic_key is not None:
        settings.ANTHROPIC_API_KEY = payload.anthropic_key
    if payload.gemini_key is not None:
        settings.GEMINI_API_KEY = payload.gemini_key
    if payload.groq_key is not None:
        settings.GROQ_API_KEY = payload.groq_key
    if payload.ollama_url is not None:
        settings.OLLAMA_API_URL = payload.ollama_url
    return {"status": "success", "message": "Settings updated"}
