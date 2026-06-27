import time
import httpx
from typing import Dict, Any, Tuple
from ..config import settings

class ModelRoutingAgent:
    def __init__(self):
        self.agent_name = "Model Routing Agent (cascadeflow)"
        self.color = "Emerald Green"
        self.theme = "Green AI Chip"

    def select_model(self, prompt: str, config: Dict[str, Any] = None) -> Dict[str, Any]:
        """
        cascadeflow intelligent routing logic.
        Analyzes prompt length, keyword complexity, and user settings to pick the best model.
        """
        config = config or {}
        complexity = config.get("complexity", "medium")
        latency_priority = config.get("latency_priority", "medium")
        budget_priority = config.get("budget_priority", "medium")
        privacy_required = config.get("privacy_required", False)
        reasoning_depth = config.get("reasoning_depth", "medium")

        # Let's inspect length and prompt tokens approximately
        prompt_len = len(prompt)
        
        # Determine routing
        selected_model = "Ollama (Llama-3 Local)"
        reason = "Local model selected due to high privacy requirements."
        est_latency = 1.2
        est_cost = 0.000000
        money_saved = 0.04
        confidence = 0.95

        if privacy_required:
            selected_model = "Ollama (Llama-3 Local)"
            reason = "Routed to local Ollama instance to ensure zero data leakage as requested by enterprise privacy policies."
            est_latency = 1.8
            est_cost = 0.0
            money_saved = 0.03
            confidence = 0.99
        elif complexity == "high" or reasoning_depth == "high":
            if settings.ANTHROPIC_API_KEY:
                selected_model = "Claude 3.5 Sonnet"
                reason = "Routed to Claude 3.5 Sonnet because of high reasoning complexity and superior code/logic intelligence."
                est_cost = 0.015
                est_latency = 2.4
                money_saved = 0.0
                confidence = 0.92
            elif settings.OPENAI_API_KEY:
                selected_model = "GPT-4o"
                reason = "Routed to GPT-4o for complex corporate reasoning and structural synthesis."
                est_cost = 0.02
                est_latency = 2.1
                money_saved = 0.0
                confidence = 0.90
            elif settings.GEMINI_API_KEY:
                selected_model = "Gemini 1.5 Pro"
                reason = "Routed to Gemini 1.5 Pro for deep cross-document context analyzing capabilities."
                est_cost = 0.007
                est_latency = 2.8
                money_saved = 0.013
                confidence = 0.88
            else:
                selected_model = "Ollama (DeepSeek-R1 Simulated)"
                reason = "Routed to local DeepSeek-R1 (simulated) for high reasoning complexity due to missing API keys."
                est_cost = 0.0
                est_latency = 3.5
                money_saved = 0.02
                confidence = 0.85
        else:
            # Low to medium complexity: check latency vs budget
            if latency_priority == "high":
                if settings.GROQ_API_KEY:
                    selected_model = "Groq (Mixtral-8x7b)"
                    reason = "Routed to Groq to meet ultra-low latency constraints (sub-second inference)."
                    est_cost = 0.0002
                    est_latency = 0.4
                    money_saved = 0.0198
                    confidence = 0.94
                else:
                    selected_model = "Ollama (Llama-3 Local)"
                    reason = "Routed to local Ollama Llama-3 for quick execution with low overhead."
                    est_cost = 0.0
                    est_latency = 0.9
                    money_saved = 0.02
                    confidence = 0.90
            else: # budget or standard
                if settings.GEMINI_API_KEY:
                    selected_model = "Gemini 1.5 Flash"
                    reason = "Routed to Gemini 1.5 Flash to achieve optimal balance of efficiency and intelligence."
                    est_cost = 0.0001
                    est_latency = 1.1
                    money_saved = 0.0199
                    confidence = 0.93
                elif settings.GROQ_API_KEY:
                    selected_model = "Groq (Llama-3-8b)"
                    reason = "Routed to Groq (Llama-3-8b) for highly cost-efficient query response."
                    est_cost = 0.00005
                    est_latency = 0.5
                    money_saved = 0.01995
                    confidence = 0.95
                else:
                    selected_model = "Ollama (Llama-3 Local)"
                    reason = "Local Llama-3 selected for standard operational cost savings."
                    est_cost = 0.0
                    est_latency = 1.2
                    money_saved = 0.02
                    confidence = 0.91

        # Check if keys are actually present for real execution
        has_keys = bool(
            (selected_model.startswith("GPT") and settings.OPENAI_API_KEY) or
            (selected_model.startswith("Claude") and settings.ANTHROPIC_API_KEY) or
            (selected_model.startswith("Gemini") and settings.GEMINI_API_KEY) or
            (selected_model.startswith("Groq") and settings.GROQ_API_KEY)
        )

        return {
            "selected_model": selected_model,
            "reason": reason,
            "estimated_cost": est_cost,
            "estimated_latency": est_latency,
            "money_saved": money_saved,
            "routing_confidence": confidence,
            "simulation_mode": not has_keys
        }

    async def generate_response(self, model: str, system_prompt: str, user_prompt: str) -> str:
        """
        Executes real LLM call if keys are present; otherwise returns mock response
        matching the specific agent style.
        """
        # Checks keys for OpenAI
        if model.startswith("GPT-4") and settings.OPENAI_API_KEY:
            try:
                import openai
                client = openai.OpenAI(api_key=settings.OPENAI_API_KEY)
                response = client.chat.completions.create(
                    model="gpt-4o",
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ]
                )
                return response.choices[0].message.content
            except Exception as e:
                return f"[OpenAI Error: {str(e)}] Falling back to core decision engine response."

        # Checks keys for Claude
        elif model.startswith("Claude") and settings.ANTHROPIC_API_KEY:
            try:
                import anthropic
                client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
                message = client.messages.create(
                    model="claude-3-5-sonnet-20240620",
                    max_tokens=2048,
                    system=system_prompt,
                    messages=[
                        {"role": "user", "content": user_prompt}
                    ]
                )
                return message.content[0].text
            except Exception as e:
                return f"[Claude Error: {str(e)}] Falling back to core decision engine response."

        # Checks keys for Gemini
        elif model.startswith("Gemini") and settings.GEMINI_API_KEY:
            try:
                import google.generativeai as genai
                genai.configure(api_key=settings.GEMINI_API_KEY)
                # Select flash or pro
                model_name = "gemini-1.5-flash" if "Flash" in model else "gemini-1.5-pro"
                gemini_model = genai.GenerativeModel(
                    model_name=model_name,
                    system_instruction=system_prompt
                )
                response = gemini_model.generate_content(user_prompt)
                return response.text
            except Exception as e:
                return f"[Gemini Error: {str(e)}] Falling back to core decision engine response."

        # Default fallback to simulation or Ollama local check
        if model.startswith("Ollama") and settings.OLLAMA_API_URL:
            try:
                # Attempt to query local ollama if running
                async with httpx.AsyncClient(timeout=5.0) as client:
                    model_name = "llama3" if "Llama-3" in model else "deepseek-r1"
                    res = await client.post(
                        f"{settings.OLLAMA_API_URL}/api/generate",
                        json={
                            "model": model_name,
                            "prompt": f"{system_prompt}\n\nUser: {user_prompt}",
                            "stream": False
                        }
                    )
                    if res.status_code == 200:
                        return res.json().get("response", "")
            except Exception:
                pass # Continue to generic simulation response

        # Standard simulated output placeholder if no key
        return ""
