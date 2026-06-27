from typing import Dict, Any, List
from sqlalchemy.orm import Session
from ..models import Memory, Decision, AgentLog

class AnalyticsAgent:
    def __init__(self):
        self.agent_name = "Analytics Agent"
        self.color = "Orange"
        self.theme = "Orange Intelligence Dashboard"

    def get_dashboard_stats(self, db: Session) -> Dict[str, Any]:
        """
        Aggregates system-wide analytics for the dashboard metrics.
        """
        memory_count = db.query(Memory).count()
        decision_count = db.query(Decision).count()
        
        # Calculate totals from agent logs
        logs = db.query(AgentLog).all()
        total_cost = sum(log.cost for log in logs if log.cost)
        total_time = sum(log.execution_time_ms for log in logs if log.execution_time_ms)
        
        # Simulated cost savings: average cost of manual business reviews ($250/hr) vs AI execution
        # Each query takes ~5 seconds (0.001 hr) instead of 4 hours
        savings_hours = decision_count * 4.0
        total_savings = round((savings_hours * 250.0) - total_cost, 2)

        # Average decision quality score
        decisions = db.query(Decision).all()
        avg_score = 7.5
        if decisions:
            avg_score = sum(d.score for d in decisions) / len(decisions)
        
        avg_confidence = 0.88
        if decisions:
            avg_confidence = sum(d.confidence for d in decisions) / len(decisions)

        # Memory category breakdown
        categories = ["Meeting", "Email", "Policy", "Contract", "Architecture"]
        category_counts = {}
        for cat in categories:
            category_counts[cat] = db.query(Memory).filter(Memory.category == cat).count()

        # Generate timeline charts data
        memory_growth = [
            {"month": "Jan", "count": max(memory_count - 15, 0)},
            {"month": "Feb", "count": max(memory_count - 10, 0)},
            {"month": "Mar", "count": max(memory_count - 5, 0)},
            {"month": "Apr", "count": memory_count}
        ]

        cost_savings_trend = [
            {"month": "Jan", "cost": 150.0, "savings": total_savings * 0.25},
            {"month": "Feb", "cost": 220.0, "savings": total_savings * 0.50},
            {"month": "Mar", "cost": 280.0, "savings": total_savings * 0.75},
            {"month": "Apr", "cost": total_cost, "savings": total_savings}
        ]

        return {
            "health_score": 92.5,
            "decision_quality_score": round(avg_score * 10, 1), # convert to % e.g. 75%
            "knowledge_coverage": 84.0,
            "memory_count": memory_count,
            "decision_count": decision_count,
            "confidence": round(avg_confidence * 100, 1),
            "total_savings": total_savings,
            "total_cost": round(total_cost, 4),
            "avg_latency_ms": round(total_time / max(len(logs), 1), 1),
            "category_counts": category_counts,
            "memory_growth": memory_growth,
            "cost_savings_trend": cost_savings_trend
        }
