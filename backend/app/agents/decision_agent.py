import json
import hashlib
from typing import Dict, Any, List

class DecisionAgent:
    def __init__(self):
        self.agent_name = "Decision Intelligence Agent"
        self.color = "Gold"
        self.theme = "Golden Balance"

    def evaluate_decision(self, query: str, memories: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Synthesizes recommendations based on historical Hindsight context.
        Generates Decision DNA structure.
        """
        # Determine fingerprint
        hash_input = f"{query}-{len(memories)}".encode('utf-8')
        fingerprint = "DNA-" + hashlib.sha256(hash_input).hexdigest()[:8].upper()

        # Build options/alternatives based on query
        alternatives = [
            "Proceed with full cloud migration & legacy deprecation",
            "Implement a hybrid infrastructure with on-premises retention",
            "Postpone migration by 12 months & run local cluster upgrades"
        ]

        if "vendor" in query.lower() or "pricing" in query.lower():
            alternatives = [
                "Select Premium Enterprise tier (AWS/Azure premium services)",
                "Engage Tier-2 local cloud service provider",
                "Deploy on-premises hardware with self-managed open-source solutions"
            ]

        # Calculate a simulated confidence score based on memory match strength
        avg_decayed_importance = 0.8
        if memories:
            avg_decayed_importance = sum(m["decayed_importance"] for m in memories) / len(memories)
        
        confidence = round(0.7 + (avg_decayed_importance * 0.25), 2)
        decision_score = round(confidence * 10, 1)

        # Impact categories
        financial_impact = "High initial capital requirements ($250k) offset by 30% operational savings over 3 years."
        technical_impact = "Decreases technical debt, removes legacy COBOL runtimes, but requires dev training."
        legal_impact = "GDPR compliant data residency guarantees provided by cloud provider SLAs."
        environmental_impact = "Reduces corporate footprint by migrating to LEED-certified hyper-scaler datacenters."

        return {
            "title": f"Recommendation: Optimize {query.replace('?', '')}",
            "summary": f"Historical data indicates that projects resembling '{query}' benefit most from modern decoupled API patterns. We recommend prioritizing modular services.",
            "alternatives": alternatives,
            "makers": ["Sarah Jenkins (VP Engineering)", "David Chen (CTO)", "Elana Vance (Director of Finance)"],
            "confidence": confidence,
            "expected_outcome": "Seamless scalability up to 10M active connections with zero manual failover steps.",
            "actual_outcome": None,
            "lessons_learned": "Ensure local staging mirrors container configuration exactly to avoid load balancer latency gaps.",
            "risks": [
                "Temporary integration degradation during transition window",
                "Vendor lock-in if using native cloud services",
                "Operational budget adjustments needed for variable usage tiers"
            ],
            "business_impact": {
                "financial": financial_impact,
                "technical": technical_impact,
                "legal": legal_impact,
                "environmental": environmental_impact
            },
            "score": decision_score,
            "fingerprint": fingerprint,
            "project": "Project Cosmos",
            "department": "Engineering"
        }
