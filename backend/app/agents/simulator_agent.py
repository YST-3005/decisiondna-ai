from typing import Dict, Any, List

class SimulatorAgent:
    def __init__(self):
        self.agent_name = "What-if Simulation Agent"
        self.color = "Orange"
        self.theme = "Orange Intelligence Dashboard"

    def run_simulation(self, variables: Dict[str, Any]) -> Dict[str, Any]:
        """
        Simulates the effect of variable adjustments on project success.
        Accepts dictionary: e.g. {"budget": -20000, "timeline_weeks": 4, "vendor": "Alternative B"}
        """
        budget_change = float(variables.get("budget", 0))
        timeline_change = int(variables.get("timeline_weeks", 0))
        vendor = str(variables.get("vendor", "Default"))

        # Base parameters
        base_success_prob = 0.85
        base_roi = 145.0 # percentage
        
        # Calculate impact of budget change
        # A cut in budget reduces success probability but may increase ROI % (lower cost base)
        success_mod = 0.0
        roi_mod = 0.0
        
        if budget_change < 0:
            success_mod += (budget_change / 100000.0) * 0.15 # e.g. -50k cut -> -0.075 prob
            roi_mod += (abs(budget_change) / 100000.0) * 20.0
        else:
            success_mod += min((budget_change / 150000.0) * 0.10, 0.12)
            roi_mod -= (budget_change / 200000.0) * 15.0 # higher cost base lowers return %

        # Calculate impact of timeline changes
        # Negative timeline (compression) decreases success prob significantly
        if timeline_change < 0:
            success_mod += (timeline_change / 12.0) * 0.25
            roi_mod += abs(timeline_change) * 2.5 # faster to market
        else:
            success_mod += min((timeline_change / 20.0) * 0.15, 0.10)
            roi_mod -= timeline_change * 1.8 # carrying costs

        # Calculate impact of vendor
        vendor_success_boost = 0.0
        vendor_roi_boost = 0.0
        if vendor == "Alternative Premium":
            vendor_success_boost = 0.08
            vendor_roi_boost = -10.0
        elif vendor == "Low Cost Vendor":
            vendor_success_boost = -0.15
            vendor_roi_boost = 25.0

        final_success = round(max(min(base_success_prob + success_mod + vendor_success_boost, 0.98), 0.20), 2)
        final_roi = round(max(base_roi + roi_mod + vendor_roi_boost, 10.0), 1)

        # Build comparison charts
        comparison = [
            {"scenario": "Base Case", "success_probability": int(base_success_prob * 100), "roi": int(base_roi)},
            {"scenario": "Simulated Case", "success_probability": int(final_success * 100), "roi": int(final_roi)},
            {"scenario": "Worst Case Risk", "success_probability": int(max(final_success - 0.25, 0.1) * 100), "roi": int(max(final_roi - 40, 0))}
        ]

        risks = []
        if final_success < 0.60:
            risks.append("Critical risk of project abandonment due to extreme constraint bottlenecks.")
        if final_roi < 100:
            risks.append("ROI falls below standard corporate hurdle rate of 120%.")
        if timeline_change < -3:
            risks.append("Extreme timeline compression induces employee burnout and QA slip-ups.")

        return {
            "success_probability": final_success,
            "expected_roi": final_roi,
            "risks_detected": risks if risks else ["No severe simulation flags raised."],
            "impact_metrics": {
                "financial_variance": f"{'+' if budget_change >= 0 else ''}{budget_change} USD",
                "timeline_variance": f"{'+' if timeline_change >= 0 else ''}{timeline_change} weeks",
                "vendor_selected": vendor
            },
            "comparison_chart_data": comparison
        }
