import re
from typing import Dict, Any, List

class DocumentAgent:
    def __init__(self):
        self.agent_name = "Document Intelligence Agent"
        self.color = "Electric Blue"
        self.theme = "Blue Scanner"

    def analyze_document(self, filename: str, content: str) -> Dict[str, Any]:
        """
        Parses raw text file content and extracts enterprise entities:
        Departments, Budgets, Timelines, Risks, People, etc.
        """
        # Determine categories based on filename extensions
        ext = filename.split(".")[-1].lower() if "." in filename else "txt"
        
        # Simple entity matching regex
        departments = list(set(re.findall(r'\b(Engineering|Finance|Marketing|HR|Legal|Operations|Sales|Product)\b', content, re.IGNORECASE)))
        
        # Match dollar values e.g. $120,000 or 500k
        budgets = re.findall(r'\$\d{1,3}(?:,\d{3})*(?:\.\d{2})?|\b\d+k\s*USD\b|\b\d+\s*million\s*USD\b', content, re.IGNORECASE)
        
        # Match typical risk indicators
        risks = []
        risk_keywords = ["risk", "delay", "vulnerability", "bottleneck", "threat", "exposure", "legal issue"]
        for line in content.split("\n"):
            if any(kw in line.lower() for kw in risk_keywords):
                cleaned_line = line.strip()
                if len(cleaned_line) > 10 and len(cleaned_line) < 120:
                    risks.append(cleaned_line)
        
        # Match person names (simple fallback capitalized words representing people)
        people = list(set(re.findall(r'\b[A-Z][a-z]+\s[A-Z][a-z]+\b', content)))
        # Filter typical corporate stopwords
        stopwords = {"Decision Intelligence", "Enterprise Memory", "Knowledge Graph", "Advocate Agent", "Model Router", "Response Agent", "Learning Agent", "United States", "New York"}
        people = [p for p in people if p not in stopwords][:6]

        # Extract title
        title = filename
        first_line = content.split("\n")[0].strip()
        if len(first_line) > 5 and len(first_line) < 80:
            title = re.sub(r'[#*_-]', '', first_line).strip()

        # Categorize
        category = "Policy"
        content_lower = content.lower()
        if "contract" in content_lower or "agreement" in content_lower:
            category = "Contract"
        elif "minutes" in content_lower or "meeting" in content_lower or "call" in content_lower:
            category = "Meeting"
        elif "email" in content_lower or "subject:" in content_lower:
            category = "Email"
        elif "architecture" in content_lower or "design" in content_lower or "technical" in content_lower:
            category = "Architecture"

        tags = []
        if departments:
            tags.extend(departments)
        if category:
            tags.append(category)
        tags.extend(["Intelligence", "Enterprise"])
        tags = list(set(tags))[:5]

        # Summary generation
        summary = f"Summary of {filename}: The document outlines general guidelines and directives. "
        sentences = [s.strip() for s in content.split(".") if len(s.strip()) > 15]
        if len(sentences) > 1:
            summary = sentences[0] + ". " + (sentences[1] if len(sentences) > 2 else "") + "."

        return {
            "title": title,
            "category": category,
            "summary": summary,
            "tags": tags,
            "entities": {
                "departments": departments,
                "budgets": budgets[:3],
                "people": people,
                "risks": risks[:4],
                "filename": filename,
                "extension": ext
            }
        }
