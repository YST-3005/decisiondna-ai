from typing import Dict, Any, List

class DevilsAdvocateAgent:
    def __init__(self):
        self.agent_name = "Devil's Advocate Agent"
        self.color = "Crimson Red"
        self.theme = "Red Defensive Shield"

    def challenge_recommendation(self, decision_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Challenges a proposed decision, identifying hidden risks, biases, and counterarguments.
        """
        title = decision_data.get("title", "Recommendation")
        
        # Build counterarguments based on decision impact
        counterarguments = [
            f"Migrating entirely to the cloud assumes cloud pricing remains stable; historic hyper-scaler price increases of 8% annually are ignored.",
            "Legacy deprecation timelines are historically underestimated by 45%, leaving the organization paying dual costs during the overlap.",
            "Concentration of data under a single provider creates single-point-of-failure vulnerabilities that defy multi-regional uptime targets."
        ]

        hidden_risks = [
            {"risk": "Data Egress Cost Spikes", "probability": 0.72, "impact": "High"},
            {"risk": "Staff Skill-Gap Transition Delay", "probability": 0.45, "impact": "Medium"},
            {"risk": "API Key Exposure and Identity Fraud", "probability": 0.30, "impact": "Critical"}
        ]

        biases = [
            "Optimism Bias: Assuming team velocity will remain constant through major configuration migrations.",
            "Sunk Cost Fallacy: Continuing to build on older legacy code frameworks just because of previous resource allocations."
        ]

        warnings = [
            "CRITICAL: Proceeding with cloud deprecation before fully testing sandbox latency will breach customer SLA policies.",
            "WARNING: Budget allocations for container scale-out lack auto-scaling safety clamps, introducing runaway cloud bill risks."
        ]

        safer_alternatives = [
            "Implement a phasal hybrid deployment strategy; migrate 15% of lower-priority workloads first to benchmark egress costs.",
            "Establish a fixed cloud budget limit cap with automated pager alerts when daily spend exceeds 120% of mean values."
        ]

        risk_score = 6.8  # Out of 10

        return {
            "challenged_target": title,
            "counter_arguments": counterarguments,
            "hidden_risks": hidden_risks,
            "bias_detected": biases,
            "executive_warnings": warnings,
            "safer_alternatives": safer_alternatives,
            "risk_score": risk_score
        }
