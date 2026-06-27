import json
from datetime import datetime, timedelta
from .database import SessionLocal, engine, Base
from .models import Memory, Decision, MemoryRelation, AgentLog, AuditLog

def seed_database():
    # Drop and recreate tables to ensure fresh seed
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    try:
        # ----------------------------------------------------
        # 1. Seed Memories (Hindsight persistent storage)
        # ----------------------------------------------------
        memories = [
            Memory(
                title="Cloud Migration Core Standard v4",
                content="This policy establishes cloud operational limits. All databases containing customer PII must reside within VPC boundaries. Data egress should utilize compressed gzip protocols. Auto-scale triggers must be set at 75% CPU load with a cooldown window of 10 minutes. Approved by Security Oversight Committee on Jan 12, 2026.",
                category="Policy",
                tags=json.dumps(["Finance", "Legal", "Engineering", "Policy"]),
                importance_score=0.95,
                decay_rate=0.002,
                last_accessed=datetime.utcnow() - timedelta(hours=2),
                created_at=datetime.utcnow() - timedelta(days=90),
                archived=False,
                metadata_json=json.dumps({"departments": ["Engineering", "Legal"], "projects": ["Project Horizon"]})
            ),
            Memory(
                title="Q1 Tech Steering Committee Minutes",
                content="CTO David Chen highlighted the need to migrate off legacy mainframe systems to containerized microservices. VP Engineering Sarah Jenkins reported that legacy service uptime dropped to 98.4% due to database deadlocks. Elana Vance approved an initial Q2 cloud migration budget of $180,000. Risk flagged: transition team lacks training on Terraform deployment scripts.",
                category="Meeting",
                tags=json.dumps(["Engineering", "Finance", "Meeting"]),
                importance_score=0.88,
                decay_rate=0.015,
                last_accessed=datetime.utcnow() - timedelta(hours=6),
                created_at=datetime.utcnow() - timedelta(days=45),
                archived=False,
                metadata_json=json.dumps({"departments": ["Engineering", "Finance"], "projects": ["Project Cosmos"], "attendees": ["Sarah Jenkins", "David Chen", "Elana Vance"]})
            ),
            Memory(
                title="Vendor NDA & SLA - HyperScale Cloud",
                content="Standard SLA guarantees 99.99% service availability. GDPR compliance requires data centers to reside inside the European Union or United States. Early contract termination clause requires a 60-day notice and incur a 15% remainder liability. Monthly support retainer is fixed at $2,500 for gold support tier.",
                category="Contract",
                tags=json.dumps(["Legal", "Finance", "Contract"]),
                importance_score=0.90,
                decay_rate=0.005,
                last_accessed=datetime.utcnow() - timedelta(hours=1),
                created_at=datetime.utcnow() - timedelta(days=60),
                archived=False,
                metadata_json=json.dumps({"vendor": "HyperScale Cloud Inc.", "departments": ["Legal", "Finance"]})
            ),
            Memory(
                title="Project Apollo Phase 1 Lessons Learned",
                content="During the Apollo migration, database migration took 48 hours instead of the scheduled 12 hours. Egress costs spiked by 140% because compression was not enabled. Action item: always enable multi-part parallel indexing on target database prior to migration. Do not run indexing during peak active hours.",
                category="Architecture",
                tags=json.dumps(["Engineering", "Architecture"]),
                importance_score=0.85,
                decay_rate=0.010,
                last_accessed=datetime.utcnow() - timedelta(hours=12),
                created_at=datetime.utcnow() - timedelta(days=30),
                archived=False,
                metadata_json=json.dumps({"projects": ["Project Apollo"], "departments": ["Engineering"]})
            ),
            Memory(
                title="Corporate Carbon Offset Mandate",
                content="Environmental impact standard: all cloud services must target net-zero operations. Virtual servers should operate on carbon-neutral hosting grids. Legacy hardware decommissioning must pass local recycling certifications. Corporate governance targets 10% annual green energy sourcing improvement.",
                category="Policy",
                tags=json.dumps(["Legal", "Policy"]),
                importance_score=0.80,
                decay_rate=0.003,
                last_accessed=datetime.utcnow() - timedelta(days=1),
                created_at=datetime.utcnow() - timedelta(days=120),
                archived=False,
                metadata_json=json.dumps({"departments": ["Legal"]})
            )
        ]

        for m in memories:
            db.add(m)
        db.commit()

        # ----------------------------------------------------
        # 2. Seed Decisions (Decision DNA)
        # ----------------------------------------------------
        decisions = [
            Decision(
                title="Containerization of Billing Modules",
                summary="Decision to refactor legacy billing scripts to containerized Docker pods running on Kubernetes to resolve database locking bottlenecks.",
                alternatives=json.dumps([
                    "Keep legacy billing mainframe and apply lock tuning",
                    "Migrate to standard cloud billing third-party platform",
                    "Containerize billing scripts into Kubernetes pods"
                ]),
                makers=json.dumps(["Sarah Jenkins (VP Engineering)", "David Chen (CTO)"]),
                confidence=0.89,
                expected_outcome="Sub-second billing checkout and 0% lock timeout errors.",
                actual_outcome="Uptime restored to 99.99%. Billing queries run 3x faster.",
                lessons_learned="Always isolate memory allocations per pod to prevent sibling crash propagation.",
                risks=json.dumps(["High integration testing window requirements", "Temporary billing API interruptions"]),
                business_impact=json.dumps({
                    "financial": "Saves $45,000 annually in server over-provisioning.",
                    "technical": "Refactors billing debt, but requires Docker training.",
                    "legal": "Credit card data conforms to PCI compliance.",
                    "environmental": "Reduces server grid usage by 22%."
                }),
                score=8.5,
                fingerprint="DNA-BILLCONTAINER",
                project="Project Cosmos",
                department="Engineering",
                created_at=datetime.utcnow() - timedelta(days=15)
            ),
            Decision(
                title="Single-Vendor Cloud Selection",
                summary="Consolidation of general analytics workloads on HyperScale Cloud to secure a 15% corporate volume discount, avoiding multi-cloud management friction.",
                alternatives=json.dumps([
                    "Maintain multi-cloud strategy (AWS + GCP)",
                    "Migrate entirely to HyperScale Cloud",
                    "Keep analytics workloads on local hybrid racks"
                ]),
                makers=json.dumps(["David Chen (CTO)", "Elana Vance (Director of Finance)"]),
                confidence=0.91,
                expected_outcome="Simplified networking overhead and $30k volume cost savings.",
                actual_outcome="Volume discount active, but data migration latency higher than expected.",
                lessons_learned="Examine geographical region latency options prior to consolidations.",
                risks=json.dumps(["Vendor lock-in constraints", "Single-point-of-failure vulnerabilities"]),
                business_impact=json.dumps({
                    "financial": "Saves $30,000 annually in billing overhead.",
                    "technical": "High lock-in but simpler tooling integration.",
                    "legal": "Regulated policies map to vendor SLA guarantees.",
                    "environmental": "Reduces server count by 10%."
                }),
                score=7.8,
                fingerprint="DNA-CLOUDSINGLE",
                project="Project Horizon",
                department="Finance",
                created_at=datetime.utcnow() - timedelta(days=28)
            )
        ]

        for d in decisions:
            db.add(d)
        db.commit()

        # ----------------------------------------------------
        # 3. Seed Memory Relations
        # ----------------------------------------------------
        # Fetch seeded memory IDs
        m_policy = db.query(Memory).filter(Memory.title.like("%Cloud Migration%")).first()
        m_meeting = db.query(Memory).filter(Memory.title.like("%Committee%")).first()
        m_nda = db.query(Memory).filter(Memory.title.like("%NDA%")).first()

        if m_policy and m_meeting:
            r1 = MemoryRelation(source_id=m_meeting.id, target_id=m_policy.id, relationship_type="references")
            db.add(r1)
        if m_policy and m_nda:
            r2 = MemoryRelation(source_id=m_policy.id, target_id=m_nda.id, relationship_type="belongs_to")
            db.add(r2)
        db.commit()

        # ----------------------------------------------------
        # 4. Seed initial Agent Logs (to feed analytics)
        # ----------------------------------------------------
        agents = [
            "Enterprise Memory Agent (Hindsight)",
            "Knowledge Graph Agent",
            "Decision Intelligence Agent",
            "Devil's Advocate Agent",
            "Model Routing Agent (cascadeflow)",
            "Response Generation Agent",
            "Learning Agent"
        ]

        for i, agent in enumerate(agents):
            log = AgentLog(
                session_id="sess-init101",
                agent_name=agent,
                step_index=i+1,
                status="success",
                task=f"Initializing {agent} systems and caching defaults.",
                input_data="System Bootstrap",
                output_data="Agent Ready and Seed Checked",
                execution_time_ms=85.0 + (i * 20),
                cost=0.0001 if "Routing" in agent else 0.0,
                created_at=datetime.utcnow() - timedelta(days=2)
            )
            db.add(log)
        
        # 5. Audit Log entry
        audit = AuditLog(
            user_email="system@decisiondna.ai",
            action="DATABASE_SEED",
            details="Initial setup database seed containing mock enterprise documents and decisions completed.",
            ip_address="127.0.0.1"
        )
        db.add(audit)
        db.commit()

        print("Database seeded successfully with premium enterprise data!")
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
