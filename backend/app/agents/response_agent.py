from typing import Dict, Any, List

class ResponseAgent:
    def __init__(self):
        self.agent_name = "Response Generation Agent"
        self.color = "White"
        self.theme = "White Holographic Assistant"

    def compile_response(self, 
                         query: str, 
                         memories: List[Dict[str, Any]], 
                         decision: Dict[str, Any], 
                         challenge: Dict[str, Any], 
                         simulation: Dict[str, Any], 
                         routing: Dict[str, Any]) -> str:
        """
        Merges results from all agents and generates a comprehensive, executive-ready response.
        """
        # Format citations
        citations = []
        for i, m in enumerate(memories):
            citations.append(f"[{i+1}] **{m['title']}** (Decayed strength: {m['decayed_importance']}, Category: {m['category']})")
        
        citations_str = "\n".join([f"- {c}" for c in citations]) if citations else "No historical memories were directly cited."

        # Alternatives list
        alts_str = "\n".join([f"- {a}" for a in decision.get('alternatives', [])])
        
        # Risk levels
        risks_str = "\n".join([f"- **{r['risk']}** (Failure Probability: {int(r['probability']*100)}%, Impact: {r['impact']})" for r in challenge.get('hidden_risks', [])])

        # Executive warnings
        warnings_str = "\n".join([f"> [!WARNING]\n> {w}" for w in challenge.get('executive_warnings', [])])

        # Selected model detail
        model = routing.get("selected_model", "Unknown Model")
        cost = routing.get("estimated_cost", 0.0)
        latency = routing.get("estimated_latency", 0.0)
        savings = routing.get("money_saved", 0.0)
        why_selected = routing.get("reason", "")
        sim_header = ""
        if routing.get("simulation_mode", False):
            sim_header = "\n> [!NOTE]\n> **Simulation Mode Active**: Showing modeled local inference parameters due to lack of API key overrides.\n"

        markdown_body = f"""# Executive Decision Brief: {decision['title']}
{sim_header}
## Recommendation Summary
{decision['summary']}

### Expected Outcomes & Milestones
- **Primary Goal**: {decision['expected_outcome']}
- **Confidence Rating**: `{int(decision['confidence']*100)}%` (based on Hindsight persistent memory nodes)
- **Decision DNA Score**: `{decision['score']}/10`
- **Fingerprint**: `{decision['fingerprint']}`

---

## Decision DNA Options & Alternatives
The system evaluated the following pathways:
{alts_str}

---

## 😈 Devil's Advocate Risk Analysis
The Devil's Advocate has assessed the proposed choice and flagged structural weaknesses:

### Key Vulnerabilities Detected
{risks_str}

### Executive Compliance Warnings
{warnings_str}

### Recommended Mitigations (Safer Alternatives)
{chr(10).join([f"- {sa}" for sa in challenge.get('safer_alternatives', [])])}

---

## 📊 What-if Simulation Summary (Base vs. Projected)
The What-if Simulator evaluated variable tolerances under custom parameters:
- **Projected Success Likelihood**: `{int(simulation['success_probability']*100)}%` (Base Case: 85%)
- **Projected ROI Hurdle**: `{simulation['expected_roi']}%`
- **Simulation Findings**: {simulation['risks_detected'][0]}

---

## 📚 Hindsight Persistent Citations
Historical contexts retrieved to compile this intelligence brief:
{citations_str}

---

## 💰 cascadeflow Routing Explainability
- **Engine Selected**: `{model}`
- **Reasoning**: {why_selected}
- **Telemetry**: Cost: `${cost:.5f}` | Latency: `{latency}s` | Estimated Savings: `${savings:.4f}`
"""
        return markdown_body
