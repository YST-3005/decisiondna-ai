from typing import Dict, Any
from sqlalchemy.orm import Session
from ..models import Decision, AuditLog

class LearningAgent:
    def __init__(self):
        self.agent_name = "Learning Agent"
        self.color = "Neon Blue/Purple"
        self.theme = "Neon DNA Helix"

    def record_feedback(self, db: Session, decision_id: int, accepted: bool) -> Dict[str, Any]:
        """
        Learns from accepted/rejected decision recommendations.
        Adjusts decision confidence metrics and logs organizational reinforcement.
        """
        decision = db.query(Decision).filter(Decision.id == decision_id).first()
        if not decision:
            return {"status": "error", "message": "Decision not found"}

        old_score = decision.score
        # Accept increases the score, reject decreases the score and confidence
        if accepted:
            decision.score = min(decision.score + 0.2, 10.0)
            decision.confidence = min(decision.confidence + 0.05, 0.99)
            action_desc = f"Reinforced recommendation for decision '{decision.title}'. Confidence increased."
        else:
            decision.score = max(decision.score - 0.5, 1.0)
            decision.confidence = max(decision.confidence - 0.10, 0.10)
            action_desc = f"Learned from rejection of decision '{decision.title}'. Score downgraded to prevent similar future paths."

        # Add audit log
        audit = AuditLog(
            user_email="operator@decisiondna.ai",
            action="LEARNING_REINFORCEMENT",
            details=action_desc,
            ip_address="127.0.0.1"
        )
        db.add(audit)
        db.add(decision)
        db.commit()

        return {
            "status": "success",
            "decision_id": decision_id,
            "previous_score": old_score,
            "new_score": decision.score,
            "confidence": decision.confidence,
            "reinforcement": "positive" if accepted else "negative"
        }
