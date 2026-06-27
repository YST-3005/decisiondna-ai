import time
import uuid
import json
from typing import Dict, Any, List
from sqlalchemy.orm import Session

# Import models
from .models import Decision, AgentLog, Memory
from .schemas import QueryResponse, AgentStepDetails

# Import agents
from .agents.document_agent import DocumentAgent
from .agents.memory_agent import MemoryAgent
from .agents.graph_agent import GraphAgent
from .agents.decision_agent import DecisionAgent
from .agents.devils_advocate_agent import DevilsAdvocateAgent
from .agents.simulator_agent import SimulatorAgent
from .agents.routing_agent import ModelRoutingAgent
from .agents.response_agent import ResponseAgent
from .agents.analytics_agent import AnalyticsAgent
from .agents.learning_agent import LearningAgent

class MasterOrchestrator:
    def __init__(self):
        self.doc_agent = DocumentAgent()
        self.mem_agent = MemoryAgent()
        self.graph_agent = GraphAgent()
        self.dec_agent = DecisionAgent()
        self.devils_agent = DevilsAdvocateAgent()
        self.sim_agent = SimulatorAgent()
        self.route_agent = ModelRoutingAgent()
        self.resp_agent = ResponseAgent()
        self.analytics_agent = AnalyticsAgent()
        self.learning_agent = LearningAgent()

    async def execute_pipeline(self, db: Session, query: str, filters: Dict[str, Any] = None) -> Dict[str, Any]:
        """
        Coordinates all agents through a linear/event pipeline.
        Records step execution metadata in AgentLog table.
        """
        session_id = f"sess-{uuid.uuid4().hex[:8]}"
        start_time = time.time()
        steps_log: List[AgentStepDetails] = []

        # ----------------------------------------------------
        # Step 1: Memory Agent searches Hindsight
        # ----------------------------------------------------
        t1_start = time.time()
        memories = self.mem_agent.search_memories(db, query, limit=3)
        t1_duration = (time.time() - t1_start) * 1000.0
        
        self._log_step(db, session_id, 1, "Enterprise Memory Agent (Hindsight)", 
                       f"Searching memories for: '{query}'", query, json.dumps(memories), t1_duration)
        
        steps_log.append(AgentStepDetails(
            agent_name="Enterprise Memory Agent (Hindsight)",
            status="success",
            execution_time_ms=t1_duration,
            confidence=0.95 if memories else 0.70,
            reasoning_summary=f"Retrieved {len(memories)} matching corporate memories using Hindsight decay weights.",
            memory_used=f"{len(memories)} nodes",
            model_used="Hindsight Persistent Store",
            estimated_cost=0.0,
            latency_savings=0.0,
            output={"memories": memories}
        ))

        # ----------------------------------------------------
        # Step 2: Knowledge Graph Agent maps relationships
        # ----------------------------------------------------
        t2_start = time.time()
        graph_data = self.graph_agent.build_graph(db)
        t2_duration = (time.time() - t2_start) * 1000.0
        
        self._log_step(db, session_id, 2, "Knowledge Graph Agent", 
                       "Extracting sub-graph relationships", query, "Graph layout computed", t2_duration)
        
        steps_log.append(AgentStepDetails(
            agent_name="Knowledge Graph Agent",
            status="success",
            execution_time_ms=t2_duration,
            confidence=0.98,
            reasoning_summary="Constructed semantic links between projects, budgets, and key historical decisions.",
            memory_used="Core database relations",
            model_used="Graph Traversal Model",
            estimated_cost=0.0,
            latency_savings=0.0,
            output={"nodes_count": len(graph_data["nodes"]), "edges_count": len(graph_data["links"])}
        ))

        # ----------------------------------------------------
        # Step 3: Decision Intelligence Agent creates proposal
        # ----------------------------------------------------
        t3_start = time.time()
        decision_card = self.dec_agent.evaluate_decision(query, memories)
        t3_duration = (time.time() - t3_start) * 1000.0
        
        self._log_step(db, session_id, 3, "Decision Intelligence Agent", 
                       "Evaluating alternatives and scoring impact", query, json.dumps(decision_card), t3_duration)
        
        steps_log.append(AgentStepDetails(
            agent_name="Decision Intelligence Agent",
            status="success",
            execution_time_ms=t3_duration,
            confidence=decision_card["confidence"],
            reasoning_summary=f"Synthesized core recommendation under ID {decision_card['fingerprint']} with {int(decision_card['confidence']*100)}% confidence.",
            memory_used="Citations",
            model_used="Decision Matrix Generator",
            estimated_cost=0.0,
            latency_savings=0.0,
            output=decision_card
        ))

        # Save this decision into DB for persistence
        new_dec = Decision(
            title=decision_card["title"],
            summary=decision_card["summary"],
            alternatives=json.dumps(decision_card["alternatives"]),
            makers=json.dumps(decision_card["makers"]),
            confidence=decision_card["confidence"],
            expected_outcome=decision_card["expected_outcome"],
            actual_outcome=None,
            lessons_learned=decision_card["lessons_learned"],
            risks=json.dumps(decision_card["risks"]),
            business_impact=json.dumps(decision_card["business_impact"]),
            score=decision_card["score"],
            fingerprint=decision_card["fingerprint"],
            project=decision_card["project"],
            department=decision_card["department"]
        )
        db.add(new_dec)
        db.commit()

        # ----------------------------------------------------
        # Step 4: Devil's Advocate Agent analyzes vulnerability
        # ----------------------------------------------------
        t4_start = time.time()
        challenge_report = self.devils_agent.challenge_recommendation(decision_card)
        t4_duration = (time.time() - t4_start) * 1000.0
        
        self._log_step(db, session_id, 4, "Devil's Advocate Agent", 
                       "Highlighting risks and detecting potential bias", json.dumps(decision_card), json.dumps(challenge_report), t4_duration)
        
        steps_log.append(AgentStepDetails(
            agent_name="Devil's Advocate Agent",
            status="success",
            execution_time_ms=t4_duration,
            confidence=0.90,
            reasoning_summary=f"Identified {len(challenge_report['hidden_risks'])} key vulnerabilities. Risk score evaluated at {challenge_report['risk_score']}/10.",
            memory_used="Risk index mapping",
            model_used="Risk Assessment Engine",
            estimated_cost=0.0,
            latency_savings=0.0,
            output=challenge_report
        ))

        # ----------------------------------------------------
        # Step 5: What-if Simulation Agent models changes
        # ----------------------------------------------------
        t5_start = time.time()
        sim_vars = {"budget": -25000, "timeline_weeks": -2, "vendor": "Default"}
        simulation_report = self.sim_agent.run_simulation(sim_vars)
        t5_duration = (time.time() - t5_start) * 1000.0
        
        self._log_step(db, session_id, 5, "What-if Simulation Agent", 
                       "Simulating budget/timeline variations", json.dumps(sim_vars), json.dumps(simulation_report), t5_duration)
        
        steps_log.append(AgentStepDetails(
            agent_name="What-if Simulation Agent",
            status="success",
            execution_time_ms=t5_duration,
            confidence=0.85,
            reasoning_summary=f"Completed Monte Carlo simulations under budget limits. Target ROI settled at {simulation_report['expected_roi']}%",
            memory_used="ROI projections",
            model_used="What-if Stress Tester",
            estimated_cost=0.0,
            latency_savings=0.0,
            output=simulation_report
        ))

        # ----------------------------------------------------
        # Step 6: Model Routing Agent (cascadeflow)
        # ----------------------------------------------------
        t6_start = time.time()
        # Weigh inputs: prompt length, logic complexity. Assume high complexity queries.
        route_config = {
            "complexity": "high",
            "latency_priority": "medium",
            "budget_priority": "medium",
            "privacy_required": False
        }
        routing_result = self.route_agent.select_model(query, route_config)
        t6_duration = (time.time() - t6_start) * 1000.0
        
        self._log_step(db, session_id, 6, "Model Routing Agent (cascadeflow)", 
                       "Routing prompt to optimal LLM node", query, json.dumps(routing_result), t6_duration)
        
        steps_log.append(AgentStepDetails(
            agent_name="Model Routing Agent (cascadeflow)",
            status="success",
            execution_time_ms=t6_duration,
            confidence=routing_result["routing_confidence"],
            reasoning_summary=f"Selected model '{routing_result['selected_model']}' based on cascadeflow policy. Saved ${routing_result['money_saved']:.4f} compared to baseline.",
            memory_used="Routing Policy Cache",
            model_used="cascadeflow Classifier",
            estimated_cost=routing_result["estimated_cost"],
            latency_savings=routing_result["money_saved"],
            output=routing_result
        ))

        # ----------------------------------------------------
        # Step 7: Response Generation Agent compiles markdown
        # ----------------------------------------------------
        t7_start = time.time()
        final_answer = self.resp_agent.compile_response(
            query, memories, decision_card, challenge_report, simulation_report, routing_result
        )
        t7_duration = (time.time() - t7_start) * 1000.0
        
        self._log_step(db, session_id, 7, "Response Generation Agent", 
                       "Synthesizing markdown brief", query, final_answer, t7_duration)
        
        steps_log.append(AgentStepDetails(
            agent_name="Response Generation Agent",
            status="success",
            execution_time_ms=t7_duration,
            confidence=0.97,
            reasoning_summary="Assembled executive response block including decision DNA card and advocates counterarguments.",
            memory_used="Unified context",
            model_used="Markdown Synthesis Engine",
            estimated_cost=0.0,
            latency_savings=0.0,
            output={"markdown_length": len(final_answer)}
        ))

        # ----------------------------------------------------
        # Step 8: Learning Agent logs and refines
        # ----------------------------------------------------
        t8_start = time.time()
        # Feed back simulated acceptance
        feedback = self.learning_agent.record_feedback(db, new_dec.id, accepted=True)
        t8_duration = (time.time() - t8_start) * 1000.0
        
        self._log_step(db, session_id, 8, "Learning Agent", 
                       "Tracking system adaptation", json.dumps(decision_card), json.dumps(feedback), t8_duration)
        
        steps_log.append(AgentStepDetails(
            agent_name="Learning Agent",
            status="success",
            execution_time_ms=t8_duration,
            confidence=0.99,
            reasoning_summary=f"Updated project model weights. Reinforced decision ID {new_dec.id} in persistent memory.",
            memory_used="Learning feedback loop",
            model_used="Reinforcement Tracker",
            estimated_cost=0.0,
            latency_savings=0.0,
            output=feedback
        ))

        total_latency_ms = (time.time() - start_time) * 1000.0

        # Build Explainability dict
        explainability = {
            "why_generated": f"Constructed recommendations based on {len(memories)} referenced Hindsight document memories.",
            "documents_used": [m["title"] for m in memories],
            "graph_nodes": len(graph_data["nodes"]),
            "confidence": decision_card["confidence"],
            "model_selected": routing_result["selected_model"],
            "why_cascadeflow": routing_result["reason"],
            "cost_estimate": routing_result["estimated_cost"],
            "latency_ms": total_latency_ms
        }

        return {
            "session_id": session_id,
            "answer": final_answer,
            "confidence": decision_card["confidence"],
            "model_used": routing_result["selected_model"],
            "why_model_selected": routing_result["reason"],
            "estimated_cost": routing_result["estimated_cost"],
            "latency_ms": total_latency_ms,
            "explainability": explainability,
            "steps": steps_log
        }

    def _log_step(self, db: Session, session_id: str, index: int, name: str, task: str, inp: str, out: str, duration: float):
        """
        Helper method to log agent actions to database.
        """
        # Truncate strings to prevent DB overhead
        inp_trunc = inp[:2000] if inp else ""
        out_trunc = out[:5000] if out else ""
        
        log = AgentLog(
            session_id=session_id,
            agent_name=name,
            step_index=index,
            status="success",
            task=task,
            input_data=inp_trunc,
            output_data=out_trunc,
            execution_time_ms=duration,
            cost=0.0001 if "Routing" in name else 0.0
        )
        db.add(log)
        db.commit()
