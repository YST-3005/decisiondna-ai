import json
import math
from datetime import datetime
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from ..models import Memory, MemoryRelation

class MemoryAgent:
    def __init__(self):
        self.agent_name = "Enterprise Memory Agent (Hindsight)"
        self.color = "Neon Purple"
        self.theme = "Purple Neural Brain"

    def calculate_decay(self, memory: Memory) -> float:
        """
        Applies Hindsight memory decay formula: S(t) = S0 * e^(-lambda * t)
        t = hours elapsed since last accessed
        """
        hours_elapsed = (datetime.utcnow() - memory.last_accessed).total_seconds() / 3600.0
        decayed_score = memory.importance_score * math.exp(-memory.decay_rate * hours_elapsed)
        return round(max(decayed_score, 0.05), 3)

    def search_memories(self, db: Session, query: str, limit: int = 5) -> List[Dict[str, Any]]:
        """
        Performs semantic lookup across persistent memories.
        Finds matching words or metadata.
        """
        memories = db.query(Memory).all()
        results = []
        query_words = query.lower().split()

        for m in memories:
            # Update access and recalculate decay
            decay_score = self.calculate_decay(m)
            
            # Simple keyword matching score
            match_score = 0.0
            content_lower = m.content.lower()
            title_lower = m.title.lower()
            
            for word in query_words:
                if word in title_lower:
                    match_score += 1.0
                if word in content_lower:
                    match_score += 0.5

            if match_score > 0 or len(query_words) == 0:
                # Update last accessed time to simulate learning/retrieval reinforcement
                m.last_accessed = datetime.utcnow()
                db.add(m)
                
                tags_list = json.loads(m.tags) if isinstance(m.tags, str) else m.tags
                metadata = json.loads(m.metadata_json) if isinstance(m.metadata_json, str) else m.metadata_json

                results.append({
                    "id": m.id,
                    "title": m.title,
                    "content": m.content,
                    "category": m.category,
                    "tags": tags_list,
                    "original_importance": m.importance_score,
                    "decayed_importance": decay_score,
                    "metadata": metadata,
                    "match_score": match_score,
                    "created_at": m.created_at.isoformat()
                })
        
        db.commit()
        # Sort by match score and then decayed importance
        results.sort(key=lambda x: (x["match_score"], x["decayed_importance"]), reverse=True)
        return results[:limit]

    def add_memory(self, db: Session, title: str, content: str, category: str, tags: List[str], metadata: Dict[str, Any] = None) -> Memory:
        """
        Saves a new enterprise memory into persistent Hindsight storage.
        """
        metadata = metadata or {}
        # Set default higher decay for temporary files/emails, lower for policies
        decay_rate = 0.005 if category == "Policy" else 0.02

        importance = 0.9 if category in ["Policy", "Architecture"] else 0.7

        new_mem = Memory(
            title=title,
            content=content,
            category=category,
            tags=json.dumps(tags),
            importance_score=importance,
            decay_rate=decay_rate,
            last_accessed=datetime.utcnow(),
            created_at=datetime.utcnow(),
            archived=False,
            metadata_json=json.dumps(metadata)
        )
        db.add(new_mem)
        db.commit()
        db.refresh(new_mem)
        return new_mem
