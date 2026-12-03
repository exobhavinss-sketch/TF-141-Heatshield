# HeatShield — DBMS Viva Preparation Suite

**Project:** HeatShield — Urban Heat Exposure Analysis and Cooling Intelligence Platform  
**Team:** TF-141  
**University:** MIT Vishwaprayag University (MIT-VPU), Solapur, Maharashtra, India  
**Candidate:** Bhavin Shankur (`SCFU425014`) — Team Leader, Backend Development & Database Management  
**Team Members:** Furqan Bagwan (`SCFU425004` — FSD-1 Frontend), Aman Shaikh (`SCFU425013` — EDADV Analysis & Visualization)

---

## 1. Repository Ground-Truth Overview

This preparation suite was compiled after directly inspecting every schema, migration, dataset CSV, Python ETL/EDADV script, Supabase Edge Function, and React frontend source file in the repository. It documents both verified database layers in HeatShield:

1. **Academic Normalized Relational Database (`heatshield_db`)** — 6 normalized tables (`locations`, `land_cover`, `weather_observations`, `surface_observations`, `heat_assessments`, `interventions`) + 1 staging table (`heatshield_master`), deployed via [`DBMS Presentation/schema.sql`](../DBMS%20Presentation/schema.sql) (MySQL 8.0+/9.x InnoDB) and [`Datasets/database/heatshield_schema_postgres.sql`](../Datasets/database/heatshield_schema_postgres.sql) (PostgreSQL 14+).
2. **Production Cloud Backend (`Supabase PostgreSQL 14+`)** — 7 `public` tables (`profiles`, `user_settings`, `heat_readings`, `saved_analyses`, `contact_messages`, `security_audit_logs`, `heatshield_master`) with Row Level Security (RLS), column-level `GRANT`s, PL/pgSQL triggers, RPCs, and 2 Deno Edge Functions (`submit-contact`, `delete-account`).

---

## 2. Files in `DBMS_VIVA_PREPARATION/`

| Order | File Name | Purpose | Estimated Study Time |
|---|---|---|---|
| **1** | [`DATABASE_TABLE_REFERENCE.md`](./DATABASE_TABLE_REFERENCE.md) | Complete column-by-column reference for all 6 `heatshield_db` tables and all 7 Supabase tables | 15–20 min |
| **2** | [`HEATSHIELD_ER_DIAGRAM.md`](./HEATSHIELD_ER_DIAGRAM.md) | Mermaid ER diagrams and relationship/cardinality tables for both schemas | 10–15 min |
| **3** | [`NORMALIZATION_COMPLETE_EXPLANATION.md`](./NORMALIZATION_COMPLETE_EXPLANATION.md) | Step-by-step UNF → 1NF → 2NF → 3NF → BCNF proofs, FDs, closures, and empirical BCNF audit | 20–25 min |
| **4** | [`SQL_PRACTICAL_QUESTION_BANK.md`](./SQL_PRACTICAL_QUESTION_BANK.md) | DDL/DML/DQL/DCL/TCL commands + 25+ verified practical SQL queries | 20–25 min |
| **5** | [`FRONTEND_BACKEND_DATABASE_FLOW.md`](./FRONTEND_BACKEND_DATABASE_FLOW.md) | Exact React → Supabase PostgREST / Auth / RLS / Triggers / Edge Functions workflow | 15 min |
| **6** | [`DBMS_VIVA_COMPLETE_QUESTION_ANSWER_REPORT.md`](./DBMS_VIVA_COMPLETE_QUESTION_ANSWER_REPORT.md) | Master 15-chapter viva preparation report (~135 structured Q&As + diagrams) | 60–90 min |
| **7** | [`LAST_MINUTE_REVISION.md`](./LAST_MINUTE_REVISION.md) | 50 one-line Q&As, 25 core SQL queries, keys summary, and top 20 probable questions | 30–45 min (morning of viva) |

---

## 3. Recommended Reading Order Before Tomorrow's Viva

1. **Start with [`DATABASE_TABLE_REFERENCE.md`](./DATABASE_TABLE_REFERENCE.md) & [`HEATSHIELD_ER_DIAGRAM.md`](./HEATSHIELD_ER_DIAGRAM.md)** to lock in exact table names, PKs, FKs, and cardinalities.
2. **Study [`NORMALIZATION_COMPLETE_EXPLANATION.md`](./NORMALIZATION_COMPLETE_EXPLANATION.md)** so you can write FDs, compute attribute closures, and explain 1NF→BCNF on a whiteboard.
3. **Practice [`SQL_PRACTICAL_QUESTION_BANK.md`](./SQL_PRACTICAL_QUESTION_BANK.md)** and [`FRONTEND_BACKEND_DATABASE_FLOW.md`](./FRONTEND_BACKEND_DATABASE_FLOW.md)** to master SQL queries and live app integration.
4. **Read through [`DBMS_VIVA_COMPLETE_QUESTION_ANSWER_REPORT.md`](./DBMS_VIVA_COMPLETE_QUESTION_ANSWER_REPORT.md)** (focusing especially on Chapters 13 and 14 for faculty & tricky questions).
5. **Tomorrow morning (last 30–45 minutes):** Revise exclusively from [`LAST_MINUTE_REVISION.md`](./LAST_MINUTE_REVISION.md).
