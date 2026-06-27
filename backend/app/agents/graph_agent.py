import json
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from ..models import Memory, Decision, MemoryRelation

class GraphAgent:
    def __init__(self):
        self.agent_name = "Knowledge Graph Agent"
        self.color = "Cyan"
        self.theme = "Cyan Network Sphere"

    def build_graph(self, db: Session) -> Dict[str, Any]:
        """
        Builds the complete node-link structure of the Enterprise Knowledge Graph.
        """
        memories = db.query(Memory).all()
        decisions = db.query(Decision).all()
        relations = db.query(MemoryRelation).all()

        nodes = []
        links = []
        node_map = {}

        # Add permanent Department & Project hubs to give the graph structural anchor hubs
        hubs = [
            ("dept_engineering", "Engineering", "Department", "Cyan"),
            ("dept_finance", "Finance", "Department", "Orange"),
            ("dept_marketing", "Marketing", "Department", "Pink"),
            ("dept_legal", "Legal", "Department", "Red"),
            ("proj_apollo", "Project Apollo", "Project", "Gold"),
            ("proj_horizon", "Project Horizon", "Project", "Purple"),
            ("proj_cosmos", "Project Cosmos", "Project", "Blue")
        ]
        for nid, label, category, color in hubs:
            nodes.append({
                "id": nid,
                "label": label,
                "category": category,
                "val": 15,  # Size in graph
                "color": color
            })
            node_map[nid] = True

        # Add memory nodes
        for m in memories:
            m_id = f"mem_{m.id}"
            tags = json.loads(m.tags) if isinstance(m.tags, str) else m.tags
            metadata = json.loads(m.metadata_json) if isinstance(m.metadata_json, str) else m.metadata_json
            
            nodes.append({
                "id": m_id,
                "label": m.title,
                "category": "Memory",
                "val": 10,
                "color": "Neon Purple" if m.category == "Meeting" else "Electric Blue",
                "details": {
                    "content": m.content,
                    "category": m.category,
                    "importance": m.importance_score,
                    "tags": tags
                }
            })
            node_map[m_id] = True

            # Connect to category hubs if they match
            for tag in tags:
                tag_lower = tag.lower()
                # Connect to department hub
                if tag_lower in ["engineering", "finance", "marketing", "legal"]:
                    links.append({
                        "source": m_id,
                        "target": f"dept_{tag_lower}",
                        "label": "affects"
                    })
                # Connect to project hub
                if "apollo" in tag_lower:
                    links.append({"source": m_id, "target": "proj_apollo", "label": "relates_to"})
                elif "horizon" in tag_lower:
                    links.append({"source": m_id, "target": "proj_horizon", "label": "relates_to"})
                elif "cosmos" in tag_lower:
                    links.append({"source": m_id, "target": "proj_cosmos", "label": "relates_to"})

        # Add decision nodes
        for d in decisions:
            d_id = f"dec_{d.id}"
            nodes.append({
                "id": d_id,
                "label": d.title,
                "category": "Decision",
                "val": 12,
                "color": "Gold",
                "details": {
                    "summary": d.summary,
                    "confidence": d.confidence,
                    "score": d.score,
                    "fingerprint": d.fingerprint,
                    "project": d.project,
                    "department": d.department
                }
            })
            node_map[d_id] = True

            # Connect decision to hubs
            dept_lower = d.department.lower()
            if f"dept_{dept_lower}" in node_map:
                links.append({"source": d_id, "target": f"dept_{dept_lower}", "label": "owned_by"})

            proj_lower = d.project.lower().replace("project ", "")
            if f"proj_{proj_lower}" in node_map:
                links.append({"source": d_id, "target": f"proj_{proj_lower}", "label": "impacts"})

        # Add explicitly saved links
        for rel in relations:
            src = f"mem_{rel.source_id}"
            tgt = f"mem_{rel.target_id}"
            if src in node_map and tgt in node_map:
                links.append({
                    "source": src,
                    "target": tgt,
                    "label": rel.relationship_type
                })

        return {"nodes": nodes, "links": links}
