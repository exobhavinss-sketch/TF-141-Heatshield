# HeatShield — Complete DBMS Viva Preparation Report (Chapters 1–15)

**Project Name:** HeatShield — Urban Heat Exposure Analysis and Cooling Intelligence Platform  
**Team Name:** TF-141 | **University:** MIT Vishwaprayag University (MIT-VPU), Solapur, Maharashtra, India  
**Study Area:** Solapur Urban Agglomeration (`17.6120°N–17.7220°N`, `75.8360°E–75.9620°E`)  
**Candidate:** Bhavin Shankur (`SCFU425014`) — Team Leader, Backend Development & Database Management  
**Team Members:** Furqan Bagwan (`SCFU425004`, FSD-1 Frontend) | Aman Shaikh (`SCFU425013`, EDADV Analysis & Visualization)  
**Integrated Tracks:** DBMS (Database Management Systems) + EDADV (Exploratory Data Analysis & Data Visualization) + FSD-1 (Full Stack Development)

> [!IMPORTANT]
> **Verified Repository Ground Truth:**  
> Every table name, column name, data type, constraint, dataset metric, SQL query, and API integration documented in this report has been verified directly against the HeatShield repository files:
> - **Academic Normalized Relational Database (`heatshield_db`)**: [`DBMS Presentation/schema.sql`](../DBMS%20Presentation/schema.sql) (MySQL 8.0+/9.x InnoDB) and [`Datasets/database/heatshield_schema_postgres.sql`](../Datasets/database/heatshield_schema_postgres.sql) (PostgreSQL 14+).
> - **Production Web Application Backend (`Supabase PostgreSQL 14+`)**: [`supabase/migrations/`](../supabase/migrations/) (`20261020000001_heatshield_backend.sql`, `20261020000002_heatshield_master.sql`, `20261028000001_profiles_limit_self_writable_columns.sql`, `20261201000001_security_hardening.sql`) and [`supabase/functions/`](../supabase/functions/).
> - **Dataset & Frontend/ETL Code**: [`Heat Shield Master Dataset(2).csv`](../Heat%20Shield%20Master%20Dataset(2).csv), [`DBMS Presentation/dataset/*.csv`](../DBMS%20Presentation/dataset/), [`src/services/`](../src/services/), [`src/pages/`](../src/pages/), and [`scripts/`](../scripts/).

---

## Table of Contents

- [Chapter 1 — Project Introduction and Domain](#chapter-1--project-introduction-and-domain)
- [Chapter 2 — Complete Dataset Explanation](#chapter-2--complete-dataset-explanation)
- [Chapter 3 — Database Architecture and Table-by-Table Explanation](#chapter-3--database-architecture-and-table-by-table-explanation)
- [Chapter 4 — ER Diagram and Relationships](#chapter-4--er-diagram-and-relationships)
- [Chapter 5 — Keys and Database Constraints](#chapter-5--keys-and-database-constraints)
- [Chapter 6 — Functional Dependencies](#chapter-6--functional-dependencies)
- [Chapter 7 — Normalization from 1NF to BCNF](#chapter-7--normalization-from-1nf-to-bcnf)
- [Chapter 8 — Complete SQL Question Bank](#chapter-8--complete-sql-question-bank)
- [Chapter 9 — Joins and Subqueries](#chapter-9--joins-and-subqueries)
- [Chapter 10 — Frontend, Backend and Database Integration](#chapter-10--frontend-backend-and-database-integration)
- [Chapter 11 — Transactions and ACID Properties](#chapter-11--transactions-and-acid-properties)
- [Chapter 12 — Indexing and Advanced Database Concepts](#chapter-12--indexing-and-advanced-database-concepts)
- [Chapter 13 — Project-Specific Faculty Questions (40 Questions)](#chapter-13--project-specific-faculty-questions-40-questions)
- [Chapter 14 — Tricky and Extreme Difficulty Questions (30 Questions)](#chapter-14--tricky-and-extreme-difficulty-questions-30-questions)
- [Chapter 15 — Last-Minute Viva Revision](#chapter-15--last-minute-viva-revision)

---

# Chapter 1 — Project Introduction and Domain

### Q1. What is HeatShield?
**Question:** What is HeatShield?  
**Short viva answer:** HeatShield is an integrated urban microclimate analytics and cooling intelligence platform built for Solapur, Maharashtra, combining relational database engineering (DBMS), exploratory data analysis (EDADV), and a React/Supabase web application (FSD-1).  
**Detailed explanation:** Semi-arid cities like Solapur experience intense summer heat exceeding 42°C–46°C, intensified by concrete/asphalt impervious surfaces and scarce tree canopy—a phenomenon known as the Urban Heat Island (UHI) effect. HeatShield manages 150,000 simulated spatio-temporal environmental records across 100 locations (2021–2025) alongside live user-submitted field readings to identify thermal hotspots and prioritize cooling interventions.  
**HeatShield example:** Using SQL queries on `heatshield_db`, we rank which Solapur wards (such as Commercial or Industrial zones) have the highest `cooling_priority_score` and lowest `ndvi` to recommend targeted interventions like cool roofs or urban forestry.  
**Possible follow-up question:** Is your dataset collected from physical municipal sensors or simulated? *(Answer: Computationally simulated synthetic academic dataset calibrated to Solapur's coordinates; live user-contributed readings are stored separately in `public.heat_readings`.)*

---

### Q2. What is the full form and purpose of the project?
**Question:** What is the full title and core purpose of HeatShield?  
**Short viva answer:** The full title is *HeatShield: Urban Heat Exposure Analysis and Cooling Intelligence Platform*, and its purpose is to store, analyze, and visualize urban heat stress so planners can prioritize cooling infrastructure.  
**Detailed explanation:** Rather than merely displaying raw temperatures, HeatShield links meteorological conditions (air temperature, humidity, wind, solar radiation), satellite-derived surface indices (LST, NDVI, NDBI, NDWI), demographic vulnerability, and Multi-Criteria Decision Making (MCDM) intervention recommendations into one queryable system.  
**HeatShield example:** The `interventions` table stores `shade_gap_index`, `green_cover_deficit_pct`, `cooling_priority_score`, `recommended_intervention`, and `estimated_cooling_potential_c`.  
**Possible follow-up question:** Who are the intended end users of HeatShield? *(Researchers, urban planners, students, and citizen scientists submitting field readings.)*

---

### Q3. What is the domain of HeatShield?
**Question:** What is the domain of HeatShield?  
**Short viva answer:** The project domain is **Environmental Data Management and Urban Heat Analysis** (specifically Urban Microclimatology, Spatial Telemetry, and Municipal Cooling Decision Support).  
**Detailed explanation:** In database terms, HeatShield handles hybrid **OLAP/time-series environmental telemetry** (150,000 historical observation records across 100 locations) and **OLTP user-contributed field telemetry** (authenticated reading submissions, researcher profiles, saved analyses, and audit logs).  
**HeatShield example:** In [`DBMS Presentation/schema.sql`](../DBMS%20Presentation/schema.sql), domain physics are enforced directly in the database via `CHECK` constraints such as `ndvi BETWEEN -1.000 AND 1.000` and `min_air_temperature_c <= air_temperature_c <= max_air_temperature_c`.  
**Possible follow-up question:** Why is environmental data challenging to model in a database? *(Because it mixes static spatial metadata, multi-year high-frequency time-series data, and derived analytical scores.)*

---

### Q4. Why does this project require a database?
**Question:** Why does HeatShield require a database instead of reading directly from CSV files?  
**Short viva answer:** A 62.95 MB, 150,000-row CSV cannot support multi-user concurrency, indexed fast filtering, referential integrity, ACID transactions, or row-level security for live user submissions.  
**Detailed explanation:** Loading a 63 MB CSV into browser memory crashes or freezes client devices, lacks B-tree indexing for instant date/zone filtering, repeats station metadata 1,500 times per site, and cannot persist new readings submitted by authenticated users through `/submit-reading`.  
**HeatShield example:** In [`src/services/masterDataService.js`](../src/services/masterDataService.js), the React Data Explorer queries Supabase PostgreSQL with `.range(from, to)` server-side pagination (20 rows at a time) using B-tree indexes like `idx_master_zone` and `idx_master_obs_date`.  
**Possible follow-up question:** What happened when someone tried full substring search on the 150,000-row table? *(It triggered PostgreSQL statement timeouts `57014`, which we fixed by routing prefix searches onto indexed `location_id` and `record_id` columns.)*

---

### Q5. What problem does the database solve?
**Question:** What specific problems does the HeatShield database solve?  
**Short viva answer:** It solves data redundancy, modification anomalies, slow flat-file scanning, multi-user telemetry persistence, and unauthorized data access.  
**Detailed explanation:**
1. **Eliminates Redundancy:** Normalization splits 100 static stations into `locations` and `land_cover` instead of repeating station metadata 1,500 times.
2. **Enforces Data Quality:** `CHECK`, `NOT NULL`, `UNIQUE`, and `FOREIGN KEY` constraints block physically invalid temperatures or orphan records.
3. **Secures User Data:** Supabase Row Level Security (RLS), column-level `GRANT`s, and `BEFORE INSERT` triggers guarantee users only modify their own pending readings within rate limits.  
**HeatShield example:** Updating a Solapur ward's `population_density_per_km2` in `locations` modifies 1 row instead of 1,500 rows.  
**Possible follow-up question:** What is the difference between a flat file and an RDBMS? *(Flat files lack schema enforcement, concurrency control, indexing, and relational integrity.)*

---

### Q6. What is the role of DBMS in HeatShield?
**Question:** What is the role of DBMS in HeatShield?  
**Short viva answer:** The DBMS serves as the single authoritative storage, validation, indexing, and security engine for both the 150,000-row normalized analytical model and the live Supabase web backend.  
**Detailed explanation:** It handles schema definition (DDL), high-throughput ETL ingestion (`import_dataset.py` / `importMasterDataset.js`), complex multi-table analytical queries (`queries.sql`), declarative integrity (`verification.sql`), authentication integration (`auth.users` → `profiles`), and privacy RPCs (`export_my_account_data()`, `purge_my_account_data()`).  
**HeatShield example:** Even client-side UI protections are backed up inside PostgreSQL by `trg_heat_readings_guard`, which blocks unverified accounts and caps submissions at 20 readings/hour/user at the database layer.  
**Possible follow-up question:** Why enforce rules in the database if React already validates the form? *(Because malicious clients can bypass browser JavaScript and call the PostgREST API directly.)*

---

### Q7. What is the difference between DBMS, EDADV, and FSD-1 in HeatShield?
**Question:** How do DBMS, EDADV, and FSD-1 differ and collaborate in this integrated project?  
**Short viva answer:** **DBMS** structures, normalizes, stores, and secures data; **EDADV** statistically analyzes and visualizes patterns in that data; and **FSD-1** delivers the interactive web interface and API integration to end users.  
**Detailed explanation:**
- **DBMS (Bhavin Shankur):** Designs ER models, normalizes 57 columns into 6 tables (`heatshield_db`), writes SQL DDL/DML/queries, configures Supabase PostgreSQL migrations, RLS, triggers, and CSV batch importers.
- **EDADV (Aman Shaikh):** Runs Python statistical audits (`edadv/audit_dataset.py`, `run_phase2_eda.py`, `statistical_inference.py`), generates 300 DPI charts, and exports validated summary JSON (`src/data/edadvSummary.json`).
- **FSD-1 (Furqan Bagwan):** Builds React 18 pages (`Home`, `Dashboard`, `IndiaHeatMap`, `ExploreData`, `SubmitReading`, `Profile`), Leaflet GIS maps, Recharts visuals, and Tailwind Apple-inspired UI.  
**HeatShield example:** EDADV computes station-level means into `edadvSummary.json` for fast map rendering, while FSD-1 queries Supabase DBMS live via `masterDataService.js` for paginated master records and `SubmitReading.jsx` for user telemetry.  
**Possible follow-up question:** How does EDADV interact with the database? *(EDADV reads the verified master CSV / database outputs to compute descriptive statistics and inferential regressions, keeping precomputed research summaries separate from live user submissions.)*

---

### Q8. What is your individual contribution?
**Question:** What was your individual contribution as Bhavin Shankur (`SCFU425014`)?  
**Short viva answer:** As Team Leader and Backend & DBMS Lead, I designed the relational schemas (MySQL & PostgreSQL), normalized the 57-column dataset into 6 BCNF/3NF tables, engineered the Supabase backend (4 migrations, RLS, triggers, RPCs, Edge Functions), and built the Node.js/Python batch ETL pipelines.  
**Detailed explanation:** Specifically verified in the repository:
1. **Academic Relational Schema (`DBMS Presentation/` & `Datasets/database/`):** `schema.sql`, `queries.sql` (28 queries), `verification.sql` (24 checks), `normalization.md`, `functional_dependencies.md`, `data_dictionary.md`, and Python scripts (`prepare_dataset.py`, `validate_dataset.py`, `import_dataset.py`).
2. **Production Supabase Backend (`supabase/`):** 7 tables across 4 migrations, `handle_new_user()` trigger, `enforce_heat_readings_guard()`, `enforce_saved_analyses_guard()`, `enforce_contact_messages_guard()`, `export_my_account_data()`, `purge_my_account_data()`, and Edge Functions (`submit-contact`, `delete-account`).
3. **Ingestion Scripts (`scripts/`):** `importMasterDataset.js` and `import_master_dataset.py` with streaming validation and idempotent upserts.  
**HeatShield example:** In `20261201000001_security_hardening.sql`, I authored column-level `GRANT`s and `security_audit_logs` to prevent timestamp/role tampering.  
**Possible follow-up question:** What was the hardest database problem you solved? *(Handling 150,000-row Supabase pagination without timeouts and hardening RLS against privilege/timestamp tampering.)*

---

### Q9. What is the relationship between the dataset and the database?
**Question:** How are the CSV datasets and the relational database related?  
**Short viva answer:** The CSV (`Heat Shield Master Dataset(2).csv`, 150,000 × 57) is the **raw flat source input**, while the database is the **structured, constrained, indexed, and multi-user persistence layer** built from it.  
**Detailed explanation:** The master CSV is a static single-file export of the Solapur simulation. Through ETL (`prepare_dataset.py` / `import_dataset.py`), it is validated and split into 6 normalized CSVs/tables for `heatshield_db`, and also loaded into `public.heatshield_master` in Supabase for live REST pagination. Meanwhile, the database goes beyond the CSV by also storing live authenticated user data (`profiles`, `heat_readings`, `saved_analyses`, `contact_messages`, `security_audit_logs`).  
**HeatShield example:** `DBMS Presentation/dataset/` contains the exact 6 decomposed CSVs (`locations.csv`, `land_cover.csv`, `weather_observations.csv`, `surface_observations.csv`, `heat_assessments.csv`, `interventions.csv`).  
**Possible follow-up question:** Why keep both the normalized 6-table schema and `heatshield_master`? *(`heatshield_db` optimizes relational integrity and 3NF/BCNF design; `public.heatshield_master` serves as an ETL staging table and fast zero-join read table for the web Data Explorer.)*

---

### Q10. Why did we choose a relational database (RDBMS) instead of NoSQL?
**Question:** Why did you choose a relational database (MySQL / PostgreSQL) over a NoSQL store like MongoDB?  
**Short viva answer:** HeatShield's environmental data is highly structured, numeric, strongly typed, and inherently relational (100 stations linked 1:N to 150,000 readings), requiring strict `CHECK` constraints, `JOIN` aggregations, and ACID guarantees.  
**Detailed explanation:**
1. **Strict Schema & Physical Bounds:** RDBMS `CHECK` constraints enforce physical invariants (`ndvi BETWEEN -1.0 AND 1.0`, `min <= air <= max`).
2. **Complex Aggregations & Joins:** Urban heat analysis relies on `GROUP BY`, `HAVING`, multi-table `JOIN`s, and window functions (`DENSE_RANK()`).
3. **Built-in Auth + RLS (PostgreSQL):** Supabase PostgreSQL gives us Row Level Security and ACID triggers natively, while still supporting `JSONB` in `user_settings`, `saved_analyses`, and `security_audit_logs` where semi-structured filters are needed.  
**HeatShield example:** `saved_analyses` leverages PostgreSQL's hybrid relational + `JSONB` capability (`filters JSONB`, `analysis_data JSONB` with `octet_length` size checks).  
**Possible follow-up question:** Where would NoSQL or time-series extensions help? *(At 100M+ sensor rows, TimescaleDB—a PostgreSQL extension—or partitioned tables would optimize time-range compression.)*

---

### Q11. What is the role of the backend in HeatShield?
**Question:** What is the backend in HeatShield and what role does it play?  
**Short viva answer:** HeatShield uses **Supabase** (managed PostgreSQL + PostgREST API + GoTrue Auth + Deno Edge Functions) as its backend—handling authentication, authorization (RLS), server-side validation, rate limiting, and SQL execution over HTTPS.  
**Detailed explanation:** Unlike projects using a custom Flask or Express middle tier, HeatShield's React SPA communicates directly with Supabase's PostgREST API (`/rest/v1/*`), Auth API (`/auth/v1/*`), PostgreSQL RPCs (`/rest/v1/rpc/*`), and Deno Edge Functions (`/functions/v1/submit-contact`, `/functions/v1/delete-account`). Security logic lives inside PostgreSQL RLS policies, column grants, and `SECURITY DEFINER` triggers.  
**HeatShield example:** When `ExploreData.jsx` saves a query, `supabase.from('saved_analyses').insert(...)` sends an authenticated HTTPS `POST` to PostgREST, which executes an `INSERT` checked by RLS and `trg_saved_analyses_guard`.  
**Possible follow-up question:** Is there any Flask or Node Express backend running in this repo? *(No; `heatmapService.js` includes optional hooks for `VITE_API_BASE_URL`, but no custom Flask/Express server exists in the repository.)*

---

### Q12. How does the database support the overall HeatShield platform?
**Question:** How does the database support all three tracks (DBMS, EDADV, FSD-1) together?  
**Short viva answer:** It acts as the shared backbone: storing validated simulation records for EDADV exploration, structured relational tables for DBMS querying, and secure user/telemetry persistence for the FSD-1 React web application.  
**Detailed explanation:**
- For **FSD-1**, Supabase stores user accounts, settings, field readings, saved explorer queries, and contact messages, plus serves paginated `heatshield_master` rows to `/explore-data`.
- For **DBMS**, `heatshield_db` demonstrates full relational modeling, BCNF/3NF normalization, foreign-key cascading, and 28 analytical SQL queries.
- For **EDADV**, `heatshield_master` and the 6 normalized CSVs share the exact 150,000-row dataset audited by Python scripts and surfaced in `Dashboard.jsx` and `IndiaHeatMap.jsx`.  
**HeatShield example:** On the Solapur map (`heatmapService.js`), HeatShield cleanly merges live `heat_readings` from Supabase PostgreSQL with the 100 research station baselines, clearly labeling each marker's provenance (`is_synthetic: false` vs `true`).  
**Possible follow-up question:** How do you keep synthetic simulation data separate from real user-submitted readings? *(They reside in completely separate tables: `heatshield_master` vs. `heat_readings`, with explicit `is_synthetic` and provenance flags.)*

---

# Chapter 2 — Complete Dataset Explanation

### Q13. What are the exact dimensions, format, and file details of the HeatShield dataset?
**Question:** Describe the HeatShield master dataset's name, format, size, row count, and column count.  
**Short viva answer:** The master file is `Heat Shield Master Dataset(2).csv` (identical copy at `Datasets/datasets/Heat Shield Master Dataset.csv`), in UTF-8 CSV format, measuring **62.95 MB (`66,009,030` bytes)** with **150,000 rows** and **57 columns**.  
**Detailed explanation:** Verified directly via Python inspection:
- **Observation Period:** `2021-01-01T08:00:00Z` to `2025-12-31T12:47:00Z` (5 calendar years: 2021–2025).
- **Spatial Coverage:** **100 unique locations** (`SOL-LOC-001` to `SOL-LOC-100`) across **9 urban zones** in Solapur, with **1,500 observations per location**.
- **Provenance:** 100% synthetic academic simulation (`is_synthetic = True`, `data_source_type = 'Synthetic simulation'` for all 150,000 rows).
- **Missing Values:** Zero unexpected nulls. Only `cooling_infrastructure_type` contains `'None'` (in 84,000 rows where `cooling_infrastructure_present = False`, converted to `NULL` in `DBMS Presentation/schema.sql`).  
**HeatShield example:** Each year contains roughly 30,000 rows (2021: 30,000; 2022: 30,000; 2023: 30,000; 2024 leap year: 30,100; 2025: 29,900).  
**Possible follow-up question:** What does one row and one column represent? *(One row represents a single timestamped observation event at one Solapur location across all meteorological, surface, risk, and intervention metrics; one column represents a single environmental or metadata attribute.)*

---

### Q14. How are the 57 attributes classified by type?
**Question:** Classify all 57 attributes in the HeatShield dataset into numerical, categorical, date/time, location, temperature, and environmental groups.  
**Short viva answer:** The 57 columns divide into **Identifier/Metadata (4)**, **Date/Time (6)**, **Location/Geography (10)**, **Atmospheric/Weather (10)**, **Surface/Remote Sensing (13)**, **Exposure/Vulnerability (7)**, and **Heat Risk/Cooling Intervention Outputs (7)**.  
**Detailed explanation:**
1. **Numerical Attributes (42 columns):**
   - *Continuous floats/decimals:* `latitude`, `longitude`, `air_temperature_c`, `max_air_temperature_c`, `min_air_temperature_c`, `relative_humidity_pct`, `wind_speed_mps`, `wind_direction_deg`, `solar_radiation_w_m2`, `precipitation_mm`, `cloud_cover_pct`, `atmospheric_pressure_hpa`, `land_surface_temperature_c`, `surface_temperature_anomaly_c`, `ndvi`, `ndbi`, `ndwi`, `vegetation_cover_pct`, `impervious_surface_pct`, `building_density_index`, `road_density_km_per_km2`, `tree_canopy_cover_pct`, `shade_availability_pct`, `surface_albedo`, `pedestrian_activity_index`, `traffic_intensity_index`, `built_up_intensity_index`, `heat_exposure_index`, `vulnerable_population_index`, `urban_heat_island_intensity_c`, `shade_gap_index`, `green_cover_deficit_pct`, `cooling_priority_score`, `estimated_cooling_potential_c`.
   - *Integers:* `year`, `month`, `day`, `elevation_m`, `population_density_per_km2`, `distance_to_green_space_m`, `distance_to_water_m`.
2. **Categorical / Text / Boolean Attributes (13 columns):** `record_id`, `location_id`, `season` (4 classes), `data_source_type`, `is_synthetic` (bool), `city`, `state`, `country`, `location_name`, `zone_type` (9 classes), `cooling_infrastructure_present` (bool), `cooling_infrastructure_type` (5 values incl. `'None'`/`NULL`), `heat_risk_category` (4 tiers: `Low`, `Moderate`, `High`, `Very High`), `recommended_intervention` (9 strategies).
3. **Date & Time Attributes (6 columns):** `observation_datetime`, `observation_date`, `year`, `month`, `day`, `season`.  
**HeatShield example:** Verified distribution of `heat_risk_category` across 150,000 rows: `Moderate` (77,145), `High` (37,548), `Low` (21,737), `Very High` (13,570).  
**Possible follow-up question:** Why are `year`, `month`, and `day` stored separately if `observation_date` exists? *(To enable fast integer grouping and B-tree indexing in SQL without expensive date extraction functions.)*

---

### Q15. Explain the key environmental variables in simple language and their usefulness in HeatShield.
**Question:** Explain Air Temperature, Land Surface Temperature (LST), NDVI, NDBI, Latitude, Longitude, Humidity, Rainfall, Wind Speed, and Land Cover/Imperviousness.  
**Short viva answer:** These variables capture both atmospheric heat felt by people and surface radiation trapped by concrete versus cooled by vegetation across Solapur's coordinates.  
**Detailed explanation (verified ranges from `Heat Shield Master Dataset(2).csv`):**
- **Air Temperature (`air_temperature_c`, 19.35°C–46.81°C, mean 34.285°C):** Ambient 2-meter shade air temperature; directly measures human thermal stress.
- **Land Surface Temperature (`land_surface_temperature_c`, 17.06°C–55.35°C, mean 35.892°C):** Radiative skin temperature of roofs, roads, and ground; spikes sharply on dark asphalt and bare surfaces.
- **NDVI (`ndvi`, -0.120 to +0.764, mean 0.087):** Normalized Difference Vegetation Index measuring green plant health; higher NDVI correlates with lower LST (`r = -0.307`).
- **NDBI (`ndbi`, -0.364 to +0.650, mean 0.411):** Normalized Difference Built-Up Index measuring concrete/urban density; higher NDBI correlates with higher LST (`r = +0.369`).
- **NDWI (`ndwi`, -0.329 to +0.560, mean -0.175):** Normalized Difference Water Index detecting surface moisture and waterbodies.
- **Latitude (`17.612°N–17.722°N`) & Longitude (`75.836°E–75.962°E`):** WGS84 coordinates locating each of the 100 Solapur monitoring sites on the Leaflet GIS map.
- **Relative Humidity (`relative_humidity_pct`, 14.8%–98.0%, mean 48.55%):** Air moisture percentage; high humidity with high air temperature raises the human Heat Index.
- **Rainfall (`precipitation_mm`, 0.0–19.9 mm, mean 2.184 mm):** Precipitation amount; monsoon rainfall cools surfaces and boosts soil moisture/NDVI.
- **Wind Speed (`wind_speed_mps`, 0.84–7.37 m/s, mean 2.975 m/s):** Horizontal wind velocity; disperses trapped urban canyon heat.
- **Land Cover (`zone_type`, `vegetation_cover_pct`, `impervious_surface_pct`, `surface_albedo`):** Categorizes 9 land-use zones (`Residential` 28 sites, `Commercial` 14, `Road` 14, `Industrial` 12, `Park` 10, `Educational` 8, `Transport` 6, `Waterbody` 4, `Open Land` 4) and surface reflectance.  
**HeatShield example:** `Queries 13 and 27` in `DBMS Presentation/queries.sql` compare `land_surface_temperature_c` across `zone_type` and contrast high vs. low `surface_albedo` and `base_tree_canopy_cover_pct`.  
**Possible follow-up question:** Why is LST higher than Air Temperature on sunny days? *(Asphalt and concrete absorb solar radiation and heat up to 50°C+, heating faster than ambient air.)*

---

### Q16. Explain the Dataset-to-Relational-Database conversion process.
**Question:** How was the original CSV converted into a normalized relational database?  
**Short viva answer:** We followed a 10-stage pipeline: CSV inspection → entity identification → attribute grouping → ER modeling → functional dependency analysis → normalization (1NF→BCNF) → SQL DDL creation → ETL batch insertion → integrity verification → analytical SQL querying.  
**Detailed explanation:**

```mermaid
flowchart TD
    S1["1. Original CSV\nHeat Shield Master Dataset(2).csv\n(150,000 rows x 57 cols, 62.95 MB)"] --> S2["2. Dataset Inspection\nAudit types, ranges, zero nulls,\n100 locations x 1,500 timestamps"]
    S2 --> S3["3. Entity Identification\nStation, Land Cover, Weather,\nSurface, Risk, Intervention"]
    S3 --> S4["4. Attribute Identification\nMap 57 cols -> 74 cols across 6 tables\n(incl. PK/FK links & baselines)"]
    S4 --> S5["5. ER Diagram Design\n1:1 (land_cover & event extensions)\n1:N (location -> observations)"]
    S5 --> S6["6. Functional Dependencies\nProve record_id & (loc_id, datetime)\nclosures & partial/transitive FDs"]
    S6 --> S7["7. Normalization\nDecompose UNF -> 1NF -> 2NF -> 3NF -> BCNF audit"]
    S7 --> S8["8. SQL Schema (DDL)\nschema.sql (MySQL) &\nheatshield_schema_postgres.sql"]
    S8 --> S9["9. Data Insertion (ETL)\nprepare_dataset.py -> 6 CSVs\nimport_dataset.py (5,000-row batches)"]
    S9 --> S10["10. Analytical & Audit Queries\n24 checks (verification.sql) &\n28 queries (queries.sql)"]
```

- **Original Dataset vs. Normalized Database:** The original CSV has 1 table (150,000 × 57 = 8,550,000 cells) with massive repetition of station metadata. The normalized `heatshield_db` splits this into 2 compact 100-row dimension tables (`locations`, `land_cover`) and 4 cohesive 150,000-row fact tables (`weather_observations`, `surface_observations`, `heat_assessments`, `interventions`), governed by PKs, FKs, UNIQUE keys, CHECK bounds, and B-tree indexes.  
**HeatShield example:** Running `python DBMS Presentation/scripts/prepare_dataset.py` produces the 6 clean CSVs (`locations.csv` 13.4 KB, `land_cover.csv` 5.3 KB, etc.), and `import_dataset.py` loads them in strict parent-before-child dependency order.  
**Possible follow-up question:** Why did the normalized schema go from 57 columns to 74 total columns across 6 tables? *(Because foreign keys `location_id`, `record_id`, and `observation_datetime` are repeated as relational join keys across child tables, plus `land_cover` computes 6 `base_*` station averages.)*

---

# Chapter 3 — Database Architecture and Table-by-Table Explanation

*(For full column-by-column specification tables, see [`DATABASE_TABLE_REFERENCE.md`](./DATABASE_TABLE_REFERENCE.md).)*

### Q17. Explain HeatShield's complete database architecture.
**Question:** Explain HeatShield's overall database architecture.  
**Short viva answer:** HeatShield uses a **dual-layer relational architecture**: a **6-table normalized RDBMS (`heatshield_db`)** for academic relational analytics (MySQL & PostgreSQL) and a **7-table Supabase Cloud PostgreSQL backend** powering the live React web app.  
**Detailed explanation:**

```mermaid
flowchart TD
    subgraph Academic["Academic Normalized Database (heatshield_db: MySQL / PostgreSQL)"]
        LOC["locations\nPK: location_id (100 rows)"]
        LC["land_cover\nPK/FK: location_id (100 rows)"]
        WO["weather_observations\nPK: record_id, FK: location_id (150k)"]
        SO["surface_observations\nPK/FK: record_id, FK: location_id (150k)"]
        HA["heat_assessments\nPK/FK: record_id, FK: location_id (150k)"]
        INT["interventions\nPK/FK: record_id, FK: location_id (150k)"]
        LOC -->|"1:1"| LC
        LOC -->|"1:N"| WO
        WO -->|"1:1"| SO
        WO -->|"1:1"| HA
        WO -->|"1:1"| INT
    end

    subgraph Cloud["Production Supabase PostgreSQL (public + auth schemas)"]
        AU["auth.users (GoTrue)"]
        PR["profiles (PK/FK: id)"]
        US["user_settings (PK/FK: user_id)"]
        HR["heat_readings (PK: id, FK: user_id)"]
        SA["saved_analyses (PK: id, FK: user_id)"]
        CM["contact_messages (PK: id, FK: user_id)"]
        SAL["security_audit_logs (PK: id, FK: user_id)"]
        HM["heatshield_master (PK: record_id, 150k flat)"]
        AU --> PR
        AU --> US
        AU --> HR
        AU --> SA
        AU --> CM
        AU --> SAL
    end
```

**HeatShield example:** Academic SQL queries in `DBMS Presentation/queries.sql` execute against `heatshield_db`, while the live deployed React frontend communicates with `public.heatshield_master`, `public.heat_readings`, `public.profiles`, `public.user_settings`, `public.saved_analyses`, and `public.contact_messages` on Supabase.  
**Possible follow-up question:** Why isn't `public.heatshield_master` normalized into 6 tables on Supabase too? *(Because PostgREST browser pagination in `ExploreData.jsx` needs single-table indexed scans over 150,000 rows without client-side 5-way join latency.)*

---

### Q18. Explain the `locations` table in detail.
**Question:** Explain the purpose, keys, constraints, relationships, and queries for `locations`.  
**Short viva answer:** `locations` is the root 100-row Geospatial Dimension table storing static metadata for each Solapur monitoring station (`location_id` PK, `location_name` UNIQUE).  
**Detailed explanation:**
- **15 Columns:** `location_id` (`VARCHAR(20)` PK), `location_name` (`VARCHAR(120)` UNIQUE), `zone_type` (`VARCHAR(30)`), `city` (`DEFAULT 'Solapur'`), `state` (`DEFAULT 'Maharashtra'`), `country` (`DEFAULT 'India'`), `latitude` (`DECIMAL(9,6)` CHECK `17.50–17.85`), `longitude` (`DECIMAL(9,6)` CHECK `75.75–76.10`), `elevation_m` (`SMALLINT` CHECK `300–800`), `population_density_per_km2` (`INT >= 0`), `distance_to_green_space_m` (`INT >= 0`), `distance_to_water_m` (`INT >= 0`), `cooling_infrastructure_present` (`BOOLEAN`), `cooling_infrastructure_type` (`VARCHAR(50) NULL`), `vulnerable_population_index` (`DECIMAL(4,1)` `0.0–100.0`).
- **Dependent Tables:** All 5 other tables in `heatshield_db` reference `locations(location_id)` via Foreign Keys.
- **Sample Record:** `('SOL-LOC-001', 'Jule Solapur Sector 1 - D-Mart Enclave', 'Residential', 'Solapur', 'Maharashtra', 'India', 17.632500, 75.894000, 462, 19500, 320, 2800, TRUE, 'Trees', 38.0)`.  
**HeatShield example:**
```sql
SELECT location_id, location_name, zone_type, population_density_per_km2
FROM locations WHERE population_density_per_km2 > 20000 ORDER BY population_density_per_km2 DESC;
```
**Possible follow-up question:** Why is `cooling_infrastructure_type` nullable in `DBMS Presentation/schema.sql`? *(Because 56 stations have `cooling_infrastructure_present = FALSE`, so they have no infrastructure type—`NULL` rather than a dummy value.)*

---

### Q19. Explain the `land_cover` table in detail.
**Question:** Explain `land_cover`, why it exists separately from `locations`, and its constraints.  
**Short viva answer:** `land_cover` is a 100-row 1:1 Morphological Baseline dimension storing long-term averaged surface characteristics (`base_vegetation_cover_pct`, `base_impervious_surface_pct`, `base_building_density_index`, `base_road_density_km_per_km2`, `base_tree_canopy_cover_pct`, `surface_albedo`) keyed by `location_id` (PK & FK).  
**Detailed explanation:** Separating biophysical land-cover baselines from administrative/demographic station metadata (`locations`) keeps each table cohesive and models a textbook **1:1 identifying relationship** (`pk_land_cover` + `fk_landcover_location` with `ON DELETE CASCADE ON UPDATE CASCADE`). CHECK constraints bound percentages (`0.0–100.0`), building density (`0.00–1.00`), road density (`>= 0.0`), and albedo (`0.00–1.00`).
- **Sample Record:** `('SOL-LOC-001', 'Residential', 25.7, 62.0, 0.68, 14.5, 16.8, 0.18)`.  
**HeatShield example:**
```sql
SELECT l.location_name, lc.surface_albedo, lc.base_tree_canopy_cover_pct
FROM locations l JOIN land_cover lc ON l.location_id = lc.location_id
WHERE lc.surface_albedo BETWEEN 0.20 AND 0.30;
```
**Possible follow-up question:** How were the `base_*` columns populated from the master CSV? *(Via `GROUP BY location_id, zone_type` using `ROUND(AVG(...), 1)` or `2` in `prepare_dataset.py` and `heatshield_schema_postgres.sql`.)*

---

### Q20. Explain the `weather_observations` table in detail.
**Question:** Explain `weather_observations`, its keys, CHECK constraints, and relationships.  
**Short viva answer:** `weather_observations` is the 150,000-row core Meteorological Fact table storing ambient air temperatures, humidity, wind, solar radiation, rainfall, cloud cover, and pressure, with `record_id` as PK and `(location_id, observation_datetime)` as a `UNIQUE` natural key.  
**Detailed explanation:**
- **18 Columns:** `record_id` (`VARCHAR(30)` PK), `location_id` (FK), `observation_datetime`, `observation_date`, `year`, `month`, `day`, `season` (`CHECK IN ('Summer', 'Monsoon', 'Post-Monsoon', 'Winter')`), `air_temperature_c`, `max_air_temperature_c`, `min_air_temperature_c`, `relative_humidity_pct` (`0–100`), `wind_speed_mps` (`>=0`), `wind_direction_deg`, `solar_radiation_w_m2` (`>=0`), `precipitation_mm` (`>=0`), `cloud_cover_pct` (`0–100`), `atmospheric_pressure_hpa`.
- **Crucial Physical Constraint:** `chk_weather_temp_hierarchy CHECK (min_air_temperature_c <= air_temperature_c AND air_temperature_c <= max_air_temperature_c)`.
- **Dependent Tables:** `surface_observations`, `heat_assessments`, and `interventions` all reference `weather_observations(record_id)` (`1:1`).
- **Sample Record:** `('HS-2021-0000001', 'SOL-LOC-001', '2021-01-01 08:00:00', '2021-01-01', 2021, 1, 1, 'Winter', 29.39, 32.49, 16.47, 41.9, 2.22, 68.5, 324.6, 0.0, 23.0, 963.9)`.  
**HeatShield example:**
```sql
SELECT season, COUNT(*) AS obs_cnt, ROUND(AVG(air_temperature_c), 2) AS avg_temp
FROM weather_observations GROUP BY season ORDER BY avg_temp DESC;
```
**Possible follow-up question:** Why have both `record_id` (PK) and `UNIQUE (location_id, observation_datetime)`? *(`record_id` provides a compact 1-column surrogate PK for fast 1:1 joins across child tables, while the composite `UNIQUE` prevents duplicate readings at the same station and timestamp.)*

---

### Q21. Explain `surface_observations`, `heat_assessments`, and `interventions`.
**Question:** Explain the remaining three 150,000-row fact tables in `heatshield_db`.  
**Short viva answer:** They are 1:1 domain-specific extensions of `weather_observations` (all sharing `record_id` PK/FK) separating satellite remote sensing (`surface_observations`), public-health risk (`heat_assessments`), and urban cooling planning (`interventions`).  
**Detailed explanation:**
1. **`surface_observations` (15 cols):** `record_id` (PK/FK), `location_id` (FK), `observation_datetime`, `land_surface_temperature_c`, `surface_temperature_anomaly_c`, `ndvi` (`-1..1`), `ndbi` (`-1..1`), `ndwi` (`-1..1`), `vegetation_cover_pct`, `impervious_surface_pct`, `building_density_index`, `road_density_km_per_km2`, `tree_canopy_cover_pct`, `shade_availability_pct`, `surface_albedo`.
2. **`heat_assessments` (10 cols):** `record_id` (PK/FK), `location_id` (FK), `observation_datetime`, `urban_heat_island_intensity_c`, `pedestrian_activity_index`, `traffic_intensity_index`, `built_up_intensity_index`, `heat_exposure_index` (`0–100`), `vulnerable_population_index` (`0–100`), `heat_risk_category` (`CHECK IN ('Low','Moderate','High','Very High')`).
3. **`interventions` (8 cols):** `record_id` (PK/FK), `location_id` (FK), `observation_datetime`, `shade_gap_index` (`0–100`), `green_cover_deficit_pct` (`0–100`), `cooling_priority_score` (`0–100`), `recommended_intervention`, `estimated_cooling_potential_c` (`>=0`).  
**HeatShield example:** Query 19 in `queries.sql` joins `interventions`, `locations`, `weather_observations`, `surface_observations`, and `heat_assessments` on `record_id` and `location_id` for a full decision dashboard.  
**Possible follow-up question:** Why include `location_id` FK in `surface_observations`, `heat_assessments`, and `interventions` if `record_id` already links to `weather_observations`? *(Shortcut FK indexing: queries like "average cooling priority per zone" join `locations` directly to `interventions` without an extra join through `weather_observations`.)*

---

### Q22. Explain the 7 Supabase PostgreSQL tables (`profiles`, `user_settings`, `heat_readings`, `saved_analyses`, `contact_messages`, `security_audit_logs`, `heatshield_master`).
**Question:** Explain each table in the live Supabase PostgreSQL backend.  
**Short viva answer:** Supabase hosts 6 OLTP user/security tables (`profiles`, `user_settings`, `heat_readings`, `saved_analyses`, `contact_messages`, `security_audit_logs`) anchored to `auth.users(id)` plus `public.heatshield_master` (the 150,000-row research table).  
**Detailed explanation:**
- **`profiles`:** PK/FK `id` (`UUID` → `auth.users`), `full_name` (<=120), `avatar_url` (`https://`), `affiliation` (<=160), `role` (`researcher|student|analyst|citizen_scientist`), timestamps. Client cannot update `role` or timestamps due to column-level `GRANT`s.
- **`user_settings`:** PK/FK `user_id` (`UUID`), `theme` (`system|light|dark`), `units` (`celsius|fahrenheit`), `preferences` (`JSONB <= 32KB`).
- **`heat_readings`:** PK `id` (`UUID`), FK `user_id`, `temperature_c` (`-10..75`), `humidity_percent` (`0..100`), `surface_temp_c` (`-10..95`), `heat_index_c` (`-20..120`), `latitude`, `longitude`, `station_id`, `substrate`, `instrument_spec`, `notes`, `recorded_at`, `status` (`pending|verified|flagged|rejected`). Protected by `trg_heat_readings_guard`.
- **`saved_analyses`:** PK `id` (`UUID`), FK `user_id`, `title`, `description`, `filters` (`JSONB <= 256KB`), `analysis_data` (`JSONB <= 256KB`). Max 100 per user via `trg_saved_analyses_guard`.
- **`contact_messages`:** PK `id` (`UUID`), nullable FK `user_id` (`ON DELETE SET NULL`), `name`, `email` (regex), `subject`, `message`, `status` (`new|read|archived|spam`). Write-only for `anon`/`authenticated`; deduplicated & rate-limited by `trg_contact_messages_guard`.
- **`security_audit_logs`:** PK `id` (`UUID`), FK `user_id`, `event_type` (7 allowed values), `metadata` (`JSONB <= 4KB`), `created_at`. Append-only via triggers/RPCs; users can only `SELECT` their own logs.
- **`heatshield_master`:** PK `record_id VARCHAR(32)`, 58 columns (57 CSV columns + `created_at`), public `SELECT` via RLS, writable only via `service_role`.  
**HeatShield example:** `export_my_account_data()` RPC aggregates a user's rows from `profiles`, `user_settings`, `heat_readings`, `saved_analyses`, and `security_audit_logs` into one JSONB export.  
**Possible follow-up question:** Why does `contact_messages` use `ON DELETE SET NULL` instead of `ON DELETE CASCADE`? *(So deleting a user account anonymizes their past messages rather than silently destroying administrative contact history.)*

---

### Q23. How do multi-table partitioning and integrity prevent duplicates and bad data?
**Question:** How are duplicate information avoided and data integrity maintained across HeatShield?  
**Short viva answer:** Redundancy is prevented by separating static station dimensions (`locations`, `land_cover`), uniqueness is enforced via `PRIMARY KEY` and `UNIQUE` constraints, and integrity is guaranteed by `FOREIGN KEY`, `NOT NULL`, `CHECK`, RLS, and trigger guards.  
**Detailed explanation:** In `heatshield_db`, `uq_locations_name` prevents duplicate station names, `uq_weather_station_time` prevents duplicate readings at the same station and timestamp, and `fk_*` rules prevent orphan child records. In Supabase, `trg_contact_messages_guard` also blocks identical inquiry submissions within 5 minutes.  
**HeatShield example:** `verification.sql` runs 24 automated SQL checks verifying `0` duplicate PKs, `0` duplicate `(location_id, observation_datetime)` pairs, and `0` orphaned foreign keys across all 150,000 rows.  
**Possible follow-up question:** What happens if you try to insert a `surface_observations` row whose `record_id` does not exist in `weather_observations`? *(The RDBMS rejects the `INSERT` with a foreign key constraint violation error.)*

---

# Chapter 4 — ER Diagram and Relationships

*(See [`HEATSHIELD_ER_DIAGRAM.md`](./HEATSHIELD_ER_DIAGRAM.md) for both complete Mermaid ER diagrams.)*

### Q24. What is an ER diagram, Entity, Entity Set, and Attribute?
**Question:** Define ER diagram, Entity, Entity Set, and Attribute with HeatShield examples.  
**Short viva answer:** An ER diagram visually models database entities, their attributes, and relationships before writing SQL DDL.  
**Detailed explanation:**
- **Entity:** A distinct identifiable real-world object (e.g., Monitoring Station `SOL-LOC-001` in Jule Solapur).
- **Entity Set:** Collection of similar entities sharing attributes (e.g., `LOCATIONS`, all 100 stations).
- **Attribute:** Property describing an entity (e.g., `air_temperature_c`, `latitude`, `zone_type`).  
**HeatShield example:** `WEATHER_OBSERVATIONS` is an entity set of 150,000 observation instances, each described by 18 attributes.  
**Possible follow-up question:** What is the difference between an ER diagram and a Relational Schema? *(An ER diagram is a conceptual model showing entities and relationships; a Relational Schema is the physical table design with exact SQL types, PKs, and FKs.)*

---

### Q25. Explain Relationship, Cardinality, and Participation.
**Question:** Define Relationship, Cardinality, and Participation with HeatShield examples.  
**Short viva answer:** A relationship links entities; cardinality defines how many instances connect (`1:1`, `1:N`, `M:N`); participation defines whether every entity must join (Total vs. Partial).  
**Detailed explanation:**
- **1:1 Relationship:** `LOCATIONS` (`1`) — `LAND_COVER` (`1`), and `WEATHER_OBSERVATIONS` (`1`) — `SURFACE_OBSERVATIONS` / `HEAT_ASSESSMENTS` / `INTERVENTIONS` (`1`).
- **1:N Relationship:** `LOCATIONS` (`1`) — `WEATHER_OBSERVATIONS` (`N`, specifically 1,500 readings per station); and in Supabase, `auth.users` (`1`) — `heat_readings` (`N`).
- **Total Participation:** Every `LAND_COVER` row *must* belong to a `LOCATIONS` row (enforced by `NOT NULL` PK/FK `location_id`).
- **Partial Participation:** In Supabase, an `auth.users` account may have `0` rows in `heat_readings` or `saved_analyses` until the user submits data.  
**HeatShield example:** `LOCATIONS ||--o{ WEATHER_OBSERVATIONS` in Mermaid notation denotes 1 location to 0-or-many weather observations.  
**Possible follow-up question:** How do you physically implement a 1:1 vs 1:N relationship in SQL? *(1:1 shares the parent's PK as PK+FK or uses a `UNIQUE` FK; 1:N places the parent PK as a non-unique FK in the child table.)*

---

### Q26. Explain Strong Entity, Weak Entity, and Junction Table.
**Question:** Distinguish Strong Entity, Weak Entity, and Junction Table in HeatShield.  
**Short viva answer:** Strong entities have their own independent PK (`locations`, `weather_observations`); weak/identifying entities depend on an owner entity's PK (`land_cover`, `surface_observations` sharing owner PK as PK+FK); junction tables resolve `M:N` relationships.  
**Detailed explanation:**
- **Strong Entity:** `locations` (`location_id`) and `weather_observations` (`record_id` surrogate PK).
- **Dependent / Identifying 1:1 Entities:** `land_cover` uses `locations.location_id` as its PK+FK; `surface_observations`, `heat_assessments`, and `interventions` use `weather_observations.record_id` as their PK+FK (`ON DELETE CASCADE`).
- **Junction Table:** Used to decompose Many-to-Many (`M:N`) relationships into two `1:N` links using a composite PK `(fk_a, fk_b)`. HeatShield currently has no `M:N` relationships, so no junction table is needed yet.  
**HeatShield example:** If HeatShield adds a multi-intervention deployment tracker where one station receives multiple municipal cooling projects and each project spans multiple stations, we would add `station_interventions(location_id, project_id, deployed_on)`.  
**Possible follow-up question:** Why isn't `weather_observations` a strict weak entity? *(Because it uses an independent surrogate primary key `record_id` rather than a partial key combined with `location_id`—though conceptually it depends on `locations`.)*

---

### Q27. Explain Simple, Composite, Multivalued, and Derived Attributes.
**Question:** Give HeatShield examples of simple, composite, multivalued, and derived attributes.  
**Short viva answer:** Simple attributes are atomic (`elevation_m`), composite can split into sub-parts (`observation_datetime` → date + time), multivalued hold sets (disallowed in 1NF), and derived are computed from other fields (`heat_index_c` or `surface_air_delta`).  
**Detailed explanation:**
- **Simple/Atomic:** `elevation_m` (`462`), `ndvi` (`0.107`).
- **Composite:** `observation_datetime` (`2021-01-01 08:00:00`) decomposes into `observation_date`, `year`, `month`, `day`; coordinates (`latitude`, `longitude`) form a spatial point.
- **Multivalued:** None in our normalized tables (eliminated for 1NF). In Supabase, semi-structured preferences/filters use `JSONB` columns (`user_settings.preferences`, `saved_analyses.filters`).
- **Derived:** `urban_heat_island_intensity_c`, `surface_temperature_anomaly_c`, `heat_index_c` (computed from temperature + humidity in `SubmitReading.jsx`), and `surface_air_delta` (`LST - air_temperature_c` in SQL Query 18).  
**HeatShield example:** In `SubmitReading.jsx`, `heatIndex` is dynamically computed from `tempInC` and `humidity` before insertion into `public.heat_readings`.  
**Possible follow-up question:** Should derived attributes be stored in a database? *(Usually computed on demand via SQL/views, unless pre-stored/materialized for heavy analytical indexing.)*

---

### Q28. Complete Mermaid ER Diagram (`heatshield_db` Actual Schema)
```mermaid
erDiagram
    LOCATIONS ||--|| LAND_COVER : "has_baseline"
    LOCATIONS ||--o{ WEATHER_OBSERVATIONS : "records"
    LOCATIONS ||--o{ SURFACE_OBSERVATIONS : "senses"
    LOCATIONS ||--o{ HEAT_ASSESSMENTS : "experiences"
    LOCATIONS ||--o{ INTERVENTIONS : "prioritizes"
    WEATHER_OBSERVATIONS ||--|| SURFACE_OBSERVATIONS : "co_registers"
    WEATHER_OBSERVATIONS ||--|| HEAT_ASSESSMENTS : "evaluates"
    WEATHER_OBSERVATIONS ||--|| INTERVENTIONS : "triggers"

    LOCATIONS {
        VARCHAR_20 location_id PK
        VARCHAR_120 location_name UK
        VARCHAR_30 zone_type
        DECIMAL_9_6 latitude
        DECIMAL_9_6 longitude
        SMALLINT elevation_m
        INT population_density_per_km2
        BOOLEAN cooling_infrastructure_present
        DECIMAL_4_1 vulnerable_population_index
    }
    LAND_COVER {
        VARCHAR_20 location_id PK, FK
        VARCHAR_30 zone_type
        DECIMAL_4_1 base_vegetation_cover_pct
        DECIMAL_4_1 base_impervious_surface_pct
        DECIMAL_3_2 surface_albedo
    }
    WEATHER_OBSERVATIONS {
        VARCHAR_30 record_id PK
        VARCHAR_20 location_id FK
        DATETIME observation_datetime UK
        DATE observation_date
        SMALLINT year
        TINYINT month
        VARCHAR_20 season
        DECIMAL_5_2 air_temperature_c
        DECIMAL_4_1 relative_humidity_pct
    }
    SURFACE_OBSERVATIONS {
        VARCHAR_30 record_id PK, FK
        VARCHAR_20 location_id FK
        DATETIME observation_datetime
        DECIMAL_5_2 land_surface_temperature_c
        DECIMAL_4_3 ndvi
        DECIMAL_4_3 ndbi
    }
    HEAT_ASSESSMENTS {
        VARCHAR_30 record_id PK, FK
        VARCHAR_20 location_id FK
        DECIMAL_4_2 urban_heat_island_intensity_c
        DECIMAL_4_1 heat_exposure_index
        VARCHAR_20 heat_risk_category
    }
    INTERVENTIONS {
        VARCHAR_30 record_id PK, FK
        VARCHAR_20 location_id FK
        DECIMAL_4_1 cooling_priority_score
        VARCHAR_120 recommended_intervention
        DECIMAL_4_2 estimated_cooling_potential_c
    }
```

---

# Chapter 5 — Keys and Database Constraints

### Q29. Explain Super Key, Candidate Key, Primary Key, and Alternate Key.
**Question:** Define Super Key, Candidate Key, Primary Key, and Alternate Key with HeatShield SQL examples.  
**Short viva answer:** A Super Key uniquely identifies rows (even with extra columns); a Candidate Key is a minimal Super Key; the Primary Key is the chosen Candidate Key; Alternate Keys are the remaining unchosen Candidate Keys.  
**Detailed explanation & HeatShield Examples:**
1. **Super Key:** `{record_id, air_temperature_c}` or `{location_id, observation_datetime, season}` in `weather_observations`.
2. **Candidate Key:** Minimal superkeys—`{record_id}` and `{location_id, observation_datetime}` in `weather_observations`; `{location_id}`, `{location_name}`, and `{latitude, longitude}` in `locations`.
3. **Primary Key:** `location_id` in `locations`; `record_id` in `weather_observations`; `id` (`UUID`) in `public.heat_readings`.
4. **Alternate Key:** `location_name` (`uq_locations_name UNIQUE`) in `locations`; `(location_id, observation_datetime)` (`uq_weather_station_time UNIQUE`) in `weather_observations`.
```sql
CONSTRAINT pk_weather PRIMARY KEY (record_id),
CONSTRAINT uq_weather_station_time UNIQUE (location_id, observation_datetime)
```
**Possible follow-up question:** Candidate key vs. Super key? *(Every Candidate Key is a Super Key, but a Super Key may contain unnecessary extra attributes that violate minimality.)*

---

### Q30. Explain Foreign Key, Composite Key, Natural Key, and Surrogate Key.
**Question:** Define Foreign Key, Composite Key, Natural Key, and Surrogate Key with HeatShield examples.  
**Short viva answer:** A Foreign Key links child rows to a parent PK; a Composite Key combines 2+ columns; a Natural Key has real-world domain meaning; a Surrogate Key is system-generated.  
**Detailed explanation & HeatShield Examples:**
- **Foreign Key:** `weather_observations.location_id` → `locations(location_id)`; `heat_readings.user_id` → `auth.users(id)`.
- **Composite Key:** `(location_id, observation_datetime)` in `weather_observations`—neither column alone is unique, together they uniquely identify every reading.
- **Natural Key:** `(location_id, observation_datetime)` or `location_name` (carries real domain meaning).
- **Surrogate Key:** `record_id` (`'HS-2021-0000001'`) in `heatshield_db` and `id UUID DEFAULT gen_random_uuid()` in Supabase `heat_readings`, `saved_analyses`, `contact_messages`, `security_audit_logs`.
```sql
CONSTRAINT fk_surface_record FOREIGN KEY (record_id)
    REFERENCES weather_observations (record_id) ON DELETE CASCADE ON UPDATE CASCADE
```
**Possible follow-up question:** Natural key vs. Surrogate key—why did you choose surrogate `record_id` as PK? *(Joining 4 child tables on a 1-column `record_id` is faster and smaller in B-tree indexes than repeating composite `(location_id, observation_datetime)` in every FK.)*

---

### Q31. Explain Unique Key vs. Primary Key, and Primary Key vs. Foreign Key.
**Question:** What are the tricky differences between Primary Key vs. Unique Key, and Primary Key vs. Foreign Key?  
**Short viva answer:** A table has only 1 PK (never `NULL`), can have multiple `UNIQUE` keys (which may allow `NULL`s), and can have multiple FKs (which allow duplicates and `NULL`s unless constrained).  
**Detailed explanation:**
- **Primary Key vs. Unique Key:**
  - Count per table: Exactly 1 PK vs. 0, 1, or many `UNIQUE` constraints.
  - `NULL` values: PK strictly forbids `NULL`; `UNIQUE` permits `NULL` (multiple `NULL`s in MySQL/PostgreSQL unless `NULLS NOT DISTINCT` or `NOT NULL` is added).
  - Clustering: InnoDB automatically clusters the physical table data around the `PRIMARY KEY`.
- **Primary Key vs. Foreign Key:**
  - Uniqueness: PK must be unique; FK commonly repeats values (`SOL-LOC-001` appears 1,500 times in `weather_observations`).
  - Nullability: PK cannot be `NULL`; FK can be `NULL` (e.g., `contact_messages.user_id` is `NULL` for anonymous visitors).
- **Composite Key vs. Single-Column Key:** Single-column keys (`record_id`) use 1 attribute; composite keys (`(location_id, observation_datetime)`) combine multiple attributes where none is unique alone.  
**HeatShield example:** `locations` has `PRIMARY KEY (location_id)` and `UNIQUE (location_name)`. `contact_messages` has `id` as PK (`NOT NULL`, unique) and `user_id` as nullable FK.  
**Possible follow-up question:** Can a Primary Key also be a Foreign Key? *(Yes! In `land_cover`, `location_id` is both PK and FK; in `profiles`, `id` is both PK and FK; in `surface_observations`, `record_id` is both PK and FK.)*

---

### Q32. Explain `NOT NULL`, `UNIQUE`, `CHECK`, `DEFAULT`, Entity Integrity, and Referential Integrity.
**Question:** Explain all column/table constraints and the two fundamental integrity rules in HeatShield.  
**Short viva answer:** `NOT NULL` prevents missing values, `UNIQUE` prevents duplicates, `CHECK` enforces domain bounds, `DEFAULT` supplies fallback values, Entity Integrity forbids `NULL` PKs, and Referential Integrity keeps FKs valid.  
**Detailed explanation & HeatShield SQL Examples:**
- **`NOT NULL`:** Enforced on critical columns like `air_temperature_c DECIMAL(5,2) NOT NULL`.
- **`UNIQUE`:** `uq_locations_name UNIQUE (location_name)`.
- **`CHECK`:** `chk_surface_ndvi CHECK (ndvi BETWEEN -1.000 AND 1.000)` and `check_heat_readings_heat_index_bounds CHECK (heat_index_c IS NULL OR (heat_index_c >= -20.0 AND heat_index_c <= 120.0))`.
- **`DEFAULT`:** `city VARCHAR(50) NOT NULL DEFAULT 'Solapur'`, `status TEXT NOT NULL DEFAULT 'pending'`, `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`.
- **Entity Integrity:** Every row must have a non-null, unique Primary Key (`record_id` / `location_id` / `id`).
- **Referential Integrity:** Every non-null FK must match an existing parent PK (`weather_observations.location_id` must exist in `locations.location_id`).  
**HeatShield example:** `verification.sql` runs `LEFT JOIN ... WHERE parent.pk IS NULL` across all 5 child tables to prove zero referential integrity violations.  
**Possible follow-up question:** What happens if a `CHECK` constraint fails on `INSERT` in MySQL 8.0+ or PostgreSQL? *(The RDBMS aborts the `INSERT` and rolls back the statement with a constraint violation error; note that in older MySQL 5.7, `CHECK` was parsed and ignored, whereas MySQL 8.0.16+ and PostgreSQL enforce it strictly.)*

---

# Chapter 6 — Functional Dependencies

### Q33. What is a Functional Dependency (FD), Determinant, and Dependent Attribute?
**Question:** Define Functional Dependency, Determinant, and Dependent Attribute with HeatShield examples.  
**Short viva answer:** $X \rightarrow Y$ means attribute set $X$ (the **determinant**) uniquely determines attribute set $Y$ (the **dependent**): whenever two rows agree on $X$, they must agree on $Y$.  
**Detailed explanation:**
- **Determinant:** Left-hand side $X$ (e.g., `location_id`).
- **Dependent Attribute:** Right-hand side $Y$ (e.g., `latitude`, `longitude`, `elevation_m`).
- **Empirical Verification on HeatShield:** Grouping all 150,000 rows by `location_id` yields `nunique() == 1` for `location_name`, `zone_type`, `latitude`, `longitude`, `elevation_m`, `population_density_per_km2`, confirming $\text{location\_id} \rightarrow \text{station metadata}$.  
**HeatShield example:** `SOL-LOC-001` always maps to `17.632500°N, 75.894000°E` across all 1,500 timestamps. However, `location_id` does **not** determine `air_temperature_c`, because `SOL-LOC-001` has 1,500 different temperatures over 5 years.  
**Possible follow-up question:** If $X \rightarrow Y$, does $Y \rightarrow X$ also hold? *(Not necessarily! `location_id -> zone_type` holds, but `zone_type -> location_id` fails because 28 stations share `'Residential'`.)*

---

### Q34. Explain Trivial, Non-Trivial, Full, Partial, and Transitive Functional Dependencies.
**Question:** Classify all five types of functional dependencies using actual HeatShield attributes.  
**Short viva answer:** Trivial ($Y \subseteq X$), Non-trivial ($Y \not\subseteq X$), Full (depends on the whole key), Partial (depends on part of a composite key → violates 2NF), and Transitive (non-key → non-key → violates 3NF).  
**Detailed explanation & Verified HeatShield Examples:**
1. **Trivial FD:** $\{\text{location\_id}, \text{zone\_type}\} \rightarrow \text{location\_id}$ (always true since RHS $\subseteq$ LHS).
2. **Non-Trivial FD:** $\text{location\_id} \rightarrow \{\text{latitude}, \text{longitude}, \text{elevation\_m}\}$.
3. **Full Functional Dependency:** On composite key $K = \{\text{location\_id}, \text{observation\_datetime}\}$, $\{\text{location\_id}, \text{observation\_datetime}\} \rightarrow \text{air\_temperature\_c}$ is full because neither `location_id` alone nor `observation_datetime` alone determines `air_temperature_c`.
4. **Partial Dependency (causes 2NF violation):** On $K = \{\text{location\_id}, \text{observation\_datetime}\}$ in the flat table, $\text{location\_id} \rightarrow \text{latitude}$ and $\text{observation\_datetime} \rightarrow \text{year}, \text{season}$ depend on proper subsets of $K$.
5. **Transitive Dependency (causes 3NF violation):**
   - $\text{record\_id} \rightarrow \text{location\_id} \rightarrow \{\text{base\_impervious\_surface\_pct}, \text{surface\_albedo}, \text{vulnerable\_population\_index}\}$
   - $\text{record\_id} \rightarrow \text{observation\_datetime} \rightarrow \text{observation\_date} \rightarrow \{\text{year}, \text{month}, \text{day}\}$ and $\text{month} \rightarrow \text{season}$.  
**HeatShield example:** Moving `latitude` and `population_density_per_km2` out of observations into `locations` directly resolves the partial dependency on `location_id`.  
**Possible follow-up question:** Why isn't `record_id -> location_id -> latitude` a partial dependency? *(On single-attribute key `record_id`, there are no proper non-empty subsets—so `record_id -> location_id -> latitude` is a **transitive dependency**, whereas on composite key `(location_id, observation_datetime)`, `location_id -> latitude` is a **partial dependency**!)*

---

### Q35. Explain Attribute Closure ($X^+$) and Candidate Key Identification with Solved HeatShield Examples.
**Question:** How do you calculate Attribute Closure $X^+$ and identify Candidate Keys? Show a solved HeatShield example.  
**Short viva answer:** Start with $\text{Closure} = X$, repeatedly add the RHS of any FD whose LHS is already in $\text{Closure}$ until nothing changes; if $X^+$ contains all attributes of relation $R$, $X$ is a Superkey—and if minimal, a Candidate Key.  
**Detailed Solved Example (on 57-column master relation $R$):**
- **FD1:** $\text{record\_id} \rightarrow \text{All 56 attributes}$
- **FD2:** $\{\text{location\_id}, \text{observation\_datetime}\} \rightarrow \text{record\_id}, \text{All observation metrics}$
- **FD3:** $\text{location\_id} \rightarrow \text{14 station attributes}$
- **FD4:** $\text{observation\_datetime} \rightarrow \text{observation\_date}, \text{year}, \text{month}, \text{day}, \text{season}$
- **Test $X = \{\text{location\_id}, \text{observation\_datetime}\}$:**
  1. Initial: $\{\text{location\_id}, \text{observation\_datetime}\}$
  2. Apply FD3: adds 14 station attributes (`location_name`, `latitude`, `longitude`, etc.).
  3. Apply FD4: adds `observation_date`, `year`, `month`, `day`, `season`.
  4. Apply FD2: adds `record_id` and all weather/surface/risk/intervention metrics $\implies$ **All 57 attributes!** (So $X$ is a Superkey.)
  5. **Minimality check:**
     - $\{\text{location\_id}\}^+$ contains only the 15 station columns (+ stationary land-cover columns), **missing** `air_temperature_c` $\implies$ NOT a superkey.
     - $\{\text{observation\_datetime}\}^+$ contains only 6 temporal columns, **missing** `location_id` $\implies$ NOT a superkey.
  6. **Result:** Neither proper subset is a superkey, proving **`(location_id, observation_datetime)` is a Candidate Key!**  
**HeatShield example:** In `locations`, `{location_id}+` = all 15 columns, `{location_name}+` = all 15 columns, and `{latitude, longitude}+` = all 15 columns (all 100 coordinate pairs are unique).  
**Possible follow-up question:** What if we add `air_temperature_c` to `(location_id, observation_datetime)`? *(It remains a Superkey, but is no longer minimal—so it is NOT a Candidate Key.)*

---

# Chapter 7 — Normalization from 1NF to BCNF

*(For the full standalone normalization guide and empirical FD check table, see [`NORMALIZATION_COMPLETE_EXPLANATION.md`](./NORMALIZATION_COMPLETE_EXPLANATION.md).)*

### Q36. What is Normalization and why do we normalize HeatShield?
**Question:** Explain normalization in simple language and why HeatShield uses it.  
**Short viva answer:** Normalization organizes a database into clean, single-topic tables linked by keys so facts are stored in one place only—preventing duplicate data and update/insert/delete bugs.  
**Detailed explanation:** In the raw 57-column CSV, every station's name, coordinates, elevation, and population density are repeated 1,500 times across 150,000 rows. Normalizing splits static spatial baselines (`locations`, `land_cover`) from dynamic time-series facts (`weather_observations`, `surface_observations`, `heat_assessments`, `interventions`).  
**HeatShield example:** `locations` shrinks from 150,000 redundant rows down to **100 clean rows**.  
**Possible follow-up question:** What are the disadvantages of over-normalization? *(More `JOIN` operations at query time, which can slow heavy analytical reads on large tables—which is why Supabase keeps `public.heatshield_master` in 1NF for fast paginated Data Explorer queries.)*

---

### Q37. Explain Insertion, Update, and Deletion Anomalies with HeatShield examples.
**Question:** Explain Insertion, Update, and Deletion anomalies using the unnormalized HeatShield table.  
**Short viva answer:** Anomalies are data corruption or operational blocks caused by mixing multiple entities in one flat table.  
**Detailed explanation:**
1. **Insertion Anomaly:** You cannot insert a newly planned Solapur station (`SOL-LOC-101`) into `heatshield_master` until it has a `record_id`, `observation_datetime`, and weather reading (`NOT NULL`).
2. **Update Anomaly:** Updating `SOL-LOC-001`'s `population_density_per_km2` requires updating 1,500 rows; a partial crash leaves inconsistent population counts for the same ward.
3. **Deletion Anomaly:** Deleting all 2021–2025 weather readings for a decommissioned station destroys all geographic coordinates and metadata of that station.  
**HeatShield example:** After 2NF/3NF decomposition into `locations` + `weather_observations`, inserting a new station takes 1 `INSERT` into `locations` with zero dummy weather rows.  
**Possible follow-up question:** Which normal form eliminates insertion/update anomalies caused by partial dependencies? *(2NF.)*

---

### Q38. Explain 1NF (First Normal Form) and HeatShield application.
**Question:** Define 1NF and explain how HeatShield satisfies it.  
**Short viva answer:** A table is in 1NF if every cell holds an atomic (indivisible) value, there are no repeating groups/arrays, and every row has a unique primary key.  
**Detailed explanation:**
- **Example of an Unnormalized (non-1NF) violation:** Storing `temperatures = "29.3, 34.5, 41.2"` in one cell or repeating columns `temp_jan, temp_feb, temp_mar`.
- **Conversion to 1NF:** Split repeating values into separate rows, one atomic measurement per row.
- **HeatShield Check:** Every column in `Heat Shield Master Dataset(2).csv` (`record_id`, `latitude`, `air_temperature_c`, etc.) stores a single atomic scalar value, and `record_id` uniquely identifies each of the 150,000 rows. Therefore, `heatshield_master` already satisfies **1NF**.  
**HeatShield example:** Coordinates are stored as two atomic numeric columns `latitude` and `longitude`, not a single `"17.6325, 75.8940"` string.  
**Possible follow-up question:** Why isn't 1NF alone enough? *(Because `heatshield_master` in 1NF still repeats static station info 1,500 times and suffers from insertion, update, and deletion anomalies.)*

---

### Q39. Explain 2NF (Second Normal Form) and HeatShield decomposition.
**Question:** Define 2NF, show the violation in HeatShield's 1NF table, and show the step-by-step decomposition.  
**Short viva answer:** A table is in 2NF if it is in 1NF and has **no partial dependencies**—every non-prime attribute must depend on the *entire* candidate key, not just part of a composite key.  
**Detailed explanation:**
- **Violation in 1NF:** Under composite candidate key $K = \{\text{location\_id}, \text{observation\_datetime}\}$:
  - $\text{location\_id} \rightarrow \{\text{location\_name}, \text{zone\_type}, \text{latitude}, \text{longitude}, \text{elevation\_m}, \text{population\_density\_per\_km2}, \dots\}$ (depends only on `location_id` $\subset K$).
  - $\text{observation\_datetime} \rightarrow \{\text{observation\_date}, \text{year}, \text{month}, \text{day}, \text{season}\}$ (depends only on `observation_datetime` $\subset K$).
- **2NF Decomposition:**
  1. `locations(location_id PK, location_name, zone_type, ..., vulnerable_population_index)` — 100 rows.
  2. `observations_2nf(record_id PK, location_id FK, observation_datetime, ...)` — 150,000 rows (plus temporal calendar attributes if extracted to a date dimension).  
**HeatShield example:** Moving `latitude` and `longitude` into `locations` cuts coordinate storage from 150,000 rows to 100 rows.  
**Possible follow-up question:** Can a table with a single-column primary key ever violate 2NF? *(Only if it has another composite candidate key! If all candidate keys are single-column, a 1NF table automatically satisfies 2NF.)*

---

### Q40. Explain 3NF (Third Normal Form) and HeatShield decomposition.
**Question:** Define 3NF, identify transitive dependencies in HeatShield, and show the 3NF decomposition.  
**Short viva answer:** A table is in 3NF if it is in 2NF and has **no transitive dependencies**—no non-prime attribute may determine another non-prime attribute (for every non-trivial FD $X \rightarrow Y$, $X$ is a superkey or $Y$ is prime).  
**Detailed explanation:**
- **Violation in 2NF:**
  1. $\text{record\_id} \rightarrow \text{location\_id} \rightarrow \{\text{base\_impervious\_surface\_pct}, \text{base\_building\_density\_index}, \text{base\_road\_density\_km\_per\_km2}, \text{surface\_albedo}\}$ — static land cover baselines transitively depend on `record_id` via non-key `location_id`.
  2. $\text{record\_id} \rightarrow \text{observation\_datetime} \rightarrow \text{observation\_date} \rightarrow \{\text{year}, \text{month}, \text{day}\}$ and $\text{month} \rightarrow \text{season}$.
  3. Vertical domain clustering separates meteorological readings, satellite surface metrics, health risk assessments, and cooling interventions.
- **3NF Decomposition in `heatshield_db`:** 6 tables (`locations`, `land_cover`, `weather_observations`, `surface_observations`, `heat_assessments`, `interventions`).  
**HeatShield example:** Extracting `land_cover(location_id PK/FK, ...)` removes stationary morphological baselines from 150,000 observation rows.  
**Possible follow-up question:** Why does `weather_observations` still keep `year`, `month`, `day`, and `season`? *(Intentional materialized temporal denormalization for fast `GROUP BY season` and B-tree indexing; strictly normalized 3NF would place them in a `calendar_dates` table.)*

---

### Q41. Explain BCNF (Boyce-Codd Normal Form) and audit HeatShield honestly.
**Question:** Define BCNF, explain why it is stronger than 3NF, and honestly evaluate whether `heatshield_db` satisfies BCNF.  
**Short viva answer:** A table is in BCNF if for **every** non-trivial FD $X \rightarrow Y$, $X$ is a Superkey. It is stronger than 3NF because it forbids even *prime* attributes from depending on a non-superkey.  
**Detailed explanation:**
- **Classic 3NF-but-not-BCNF Example:** Suppose a table `StationMonitor(location_id, zone_type, officer_id)` has candidate keys `(location_id, zone_type)` and `(location_id, officer_id)`, and `officer_id -> zone_type` (one officer only manages one zone). It is in 3NF (because `zone_type` is prime), **but violates BCNF** because `officer_id` is NOT a superkey! Decompose into `(officer_id PK, zone_type)` and `(location_id, officer_id)`.
- **Honest Empirical BCNF Audit of `heatshield_db` (Verified on CSVs):**
  - `locations`: **In BCNF** (determinants `location_id`, `location_name`, `(latitude, longitude)` are all superkeys).
  - `land_cover`: **In BCNF** (`location_id` PK is the determinant).
  - `interventions`: **In BCNF** for intervention outputs (`record_id` & `(location_id, observation_datetime)` are superkeys; `observation_datetime` is copied from `weather_observations`).
  - `weather_observations`, `surface_observations`, `heat_assessments`: Satisfy BCNF for their primary keys `record_id` and `(location_id, observation_datetime)`, **except** for intentional materialized/denormalized columns (`observation_date -> {year, month, day}`, `month -> season` in `weather_observations`; static `location_id -> {impervious_surface_pct, building_density_index, road_density_km_per_km2, surface_albedo}` in `surface_observations`; and `location_id -> vulnerable_population_index` in `heat_assessments`).  
**HeatShield example:** Explaining this exact distinction proves you checked every column empirically instead of blindly reciting "everything is BCNF."  
**Possible follow-up question:** How would you make `heat_assessments` strictly BCNF? *(Remove `vulnerable_population_index` and `observation_datetime` from `heat_assessments` and read them via `JOIN locations` and `JOIN weather_observations`.)*

---

### Q42. Explain Lossless Decomposition, Lossy Decomposition, Dependency Preservation, and Denormalization.
**Question:** Explain lossless vs. lossy decomposition, dependency preservation, and when denormalization is justified in HeatShield.  
**Short viva answer:** Lossless decomposition reconstructs the exact original rows without spurious tuples when rejoined; dependency preservation keeps FDs checkable inside individual tables; denormalization intentionally reintroduces redundancy for read speed.  
**Detailed explanation:**
- **Lossless Decomposition:** Requires $(R_1 \cap R_2) \rightarrow R_1$ or $(R_1 \cap R_2) \rightarrow R_2$. In HeatShield, every split retains `location_id` (PK of `locations`) or `record_id` (PK of `weather_observations`), guaranteeing zero spurious rows on `JOIN`.
- **Lossy Decomposition (Counterexample):** Splitting `(location_id, zone_type, air_temperature_c)` into `(zone_type, location_id)` and `(zone_type, air_temperature_c)` is **lossy** because joining on non-unique `zone_type` creates a Cartesian explosion of fake station-temperature pairs!
- **Dependency Preservation:** `locations`, `land_cover`, and `weather_observations` preserve key FDs directly via `PK` and `UNIQUE` constraints.
- **When Denormalization Is Useful:** In Supabase, `public.heatshield_master` is intentionally kept as a flat **1NF** table so `ExploreData.jsx` can filter and paginate 150,000 rows in one REST query without 5-way joins.  
**HeatShield example:** `Query 19` joins 5 normalized tables on `location_id` and `record_id` and recovers exact original observation rows—proving lossless join.  
**Possible follow-up question:** Can a decomposition be lossless but not dependency-preserving? *(Yes—classic BCNF decomposition of a 3NF relation with overlapping composite keys can break dependency preservation across tables.)*


---

# Chapter 8 — Complete SQL Question Bank

*(See [`SQL_PRACTICAL_QUESTION_BANK.md`](./SQL_PRACTICAL_QUESTION_BANK.md) for all 25+ full line-by-line practical SQL queries.)*

### Q43. Explain the 5 SQL Command Categories (DDL, DML, DQL, DCL, TCL).
**Question:** Classify SQL commands into DDL, DML, DQL, DCL, and TCL with HeatShield examples.  
**Short viva answer:** DDL defines table structures (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`), DML modifies rows (`INSERT`, `UPDATE`, `DELETE`), DQL queries data (`SELECT`), DCL manages permissions (`GRANT`, `REVOKE`), and TCL controls transactions (`COMMIT`, `ROLLBACK`, `SAVEPOINT`).  
**Detailed explanation:**
```mermaid
flowchart TD
    Root["SQL Sub-Languages in HeatShield"] --> C1["DDL: CREATE, ALTER, DROP, TRUNCATE"]
    Root --> C2["DML: INSERT, UPDATE, DELETE"]
    Root --> C3["DQL: SELECT, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT"]
    Root --> C4["DCL: GRANT, REVOKE"]
    Root --> C5["TCL: BEGIN / START TRANSACTION, COMMIT, ROLLBACK, SAVEPOINT"]
```
- **DDL:** `CREATE TABLE locations (...)`, `ALTER TABLE public.profiles ADD CONSTRAINT ...`, `DROP TABLE IF EXISTS ...`, `TRUNCATE TABLE` (fast DDL storage wipe).
- **DML:** `INSERT INTO public.heat_readings ...`, `UPDATE locations SET ...`, `DELETE FROM public.heat_readings WHERE ...`.
- **DQL:** `SELECT ... FROM weather_observations WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT ...`, `SELECT DISTINCT zone_type FROM locations`.
- **DCL:** `REVOKE ALL ON TABLE public.security_audit_logs FROM anon, authenticated; GRANT SELECT ON public.heatshield_master TO anon, authenticated;`.
- **TCL:** `BEGIN; ... COMMIT;` in Supabase migrations; `START TRANSACTION; ... ROLLBACK;` for safe testing; `SAVEPOINT sp1; ... ROLLBACK TO sp1;` for partial rollback.  
**HeatShield example:** `20261201000001_security_hardening.sql` uses TCL (`BEGIN`/`COMMIT`), DDL (`CREATE TABLE`, `ALTER TABLE`), and DCL (`REVOKE`, `GRANT`) in a single atomic migration!  
**Possible follow-up question:** Is `TRUNCATE` DDL or DML, and why? *(DDL, because it deallocates/recreates table data pages rather than logging row-by-row deletions and cannot be rolled back in MySQL.)*

---

### Q44. Explain `WHERE`, `ORDER BY`, `GROUP BY`, `HAVING`, `DISTINCT`, and `LIMIT`.
**Question:** Explain the execution order and purpose of `SELECT`, `DISTINCT`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, and `LIMIT`.  
**Short viva answer:** SQL evaluates `FROM` → `WHERE` (row filter) → `GROUP BY` → `HAVING` (group filter) → `SELECT` / `DISTINCT` → `ORDER BY` → `LIMIT`.  
**Detailed explanation:**
- `WHERE` filters individual rows before grouping (cannot contain `AVG()` or `COUNT()`).
- `GROUP BY` collapses rows sharing identical grouping values into summary buckets.
- `HAVING` filters groups *after* aggregation (`HAVING AVG(urban_heat_island_intensity_c) > 3.0`).
- `DISTINCT` removes duplicate rows in the result set (`SELECT DISTINCT zone_type`).
- `ORDER BY` sorts output ascending (`ASC`) or descending (`DESC`).
- `LIMIT` restricts returned row count (used for pagination alongside `OFFSET` or `.range()`).  
**HeatShield example:**
```sql
SELECT l.zone_type, ROUND(AVG(h.urban_heat_island_intensity_c), 2) AS avg_uhi
FROM locations l
JOIN heat_assessments h ON l.location_id = h.location_id
WHERE h.heat_risk_category IN ('High', 'Very High')
GROUP BY l.zone_type
HAVING AVG(h.urban_heat_island_intensity_c) > 3.0
ORDER BY avg_uhi DESC
LIMIT 5;
```
**Possible follow-up question:** Why does `WHERE AVG(air_temperature_c) > 35` throw an SQL syntax error? *(Because `WHERE` runs before rows are grouped or aggregated; aggregate conditions belong in `HAVING`.)*

---

### Q45. Practical SQL Walkthrough: Display, Filter, Count, Min, Max, Average, and Thresholds.
**Question:** Write SQL queries on `weather_observations` and `surface_observations` to count rows, find min/max/avg temperatures, and filter observations above 44°C.  
**Short viva answer:** Combine `COUNT`, `MIN`, `MAX`, `AVG` for summary baselines, and `WHERE` + `ORDER BY` for threshold alerts.  
**Detailed explanation:**
```sql
-- City-wide meteorological summary (150,000 rows)
SELECT COUNT(*) AS total_rows,
       MIN(air_temperature_c) AS min_air_c,
       MAX(air_temperature_c) AS max_air_c,
       ROUND(AVG(air_temperature_c), 2) AS avg_air_c
FROM weather_observations;

-- Extreme heatwave records (>= 44.0 C)
SELECT record_id, location_id, observation_datetime, air_temperature_c
FROM weather_observations
WHERE air_temperature_c >= 44.0
ORDER BY air_temperature_c DESC
LIMIT 10;
```
**HeatShield example:** Verified results on our dataset: `total_rows = 150000`, `min_air_c = 19.35`, `max_air_c = 46.81`, `avg_air_c = 34.28` (`34.285`).  
**Possible follow-up question:** Why use `ROUND(AVG(...), 2)`? *(Because `AVG` on `DECIMAL(5,2)` returns high-precision fractional digits that look messy in reports.)*

---

### Q46. Practical SQL Walkthrough: Grouping by Location, Hottest Location, and Monthly Summaries.
**Question:** How do you find the hottest location in Solapur and generate monthly temperature summaries?  
**Short viva answer:** Join `locations` with `surface_observations` using `GROUP BY location_id` + `ORDER BY avg_lst DESC LIMIT 1` for the hottest station, and `GROUP BY year, month, season` for monthly summaries.  
**Detailed explanation:**
```sql
-- Hottest station by 5-year mean Land Surface Temperature
SELECT l.location_id, l.location_name, l.zone_type,
       ROUND(AVG(s.land_surface_temperature_c), 2) AS avg_lst
FROM locations l
JOIN surface_observations s ON l.location_id = s.location_id
GROUP BY l.location_id, l.location_name, l.zone_type
ORDER BY avg_lst DESC
LIMIT 1;

-- Monthly summary (60 buckets across 2021-2025)
SELECT year, month, season,
       ROUND(AVG(air_temperature_c), 2) AS mean_air_c,
       SUM(CASE WHEN air_temperature_c >= 42.0 THEN 1 ELSE 0 END) AS extreme_hours
FROM weather_observations
GROUP BY year, month, season
ORDER BY year ASC, month ASC;
```
**HeatShield example:** Under `ONLY_FULL_GROUP_BY` (enabled by default in MySQL 8.0+ and PostgreSQL), every non-aggregated `SELECT` column (`l.location_id`, `l.location_name`, `l.zone_type`) must appear in `GROUP BY`.  
**Possible follow-up question:** Why did `Datasets/database/README.md` mention repairing `GROUP BY l.zone_type` in Query 3? *(Because omitting a non-aggregated column from `GROUP BY` violates SQL99/MySQL 8.0 `ONLY_FULL_GROUP_BY`.)*

---

### Q47. Practical SQL Walkthrough: `BETWEEN`, `IN`, `LIKE`, `IS NULL`, Duplicate Detection, and CRUD.
**Question:** Demonstrate date-range filtering, pattern matching, duplicate detection, and safe `INSERT`/`UPDATE`/`DELETE` in HeatShield.  
**Short viva answer:** Use `BETWEEN` for date/numeric ranges, `IN` for discrete sets, `LIKE` for text patterns, `IS NULL` for missing values, `GROUP BY ... HAVING COUNT(*) > 1` for duplicates, and parameterized DML for CRUD.  
**Detailed explanation:**
```sql
-- Date-range & set filtering
SELECT record_id, location_id, observation_date, air_temperature_c
FROM weather_observations
WHERE observation_date BETWEEN '2024-04-01' AND '2024-05-31'
  AND season IN ('Summer')
ORDER BY air_temperature_c DESC LIMIT 10;

-- Duplicate candidate key check (returns 0 rows)
SELECT location_id, observation_datetime, COUNT(*) AS dup_cnt
FROM weather_observations
GROUP BY location_id, observation_datetime
HAVING COUNT(*) > 1;

-- Stations lacking cooling infrastructure
SELECT location_id, location_name FROM locations
WHERE location_name LIKE '%Nagar%' AND cooling_infrastructure_type IS NULL;
```
**HeatShield example:** In Supabase `masterDataService.js`, searching by `SOL-LOC-` or `HS-` translates to PostgreSQL `.ilike(searchColumn, '${escapedSearch}%')` (anchored prefix pattern so B-tree indexes still work!).  
**Possible follow-up question:** Why does `LIKE '%Nagar%'` (leading wildcard) scan the whole table while `LIKE 'SOL-LOC-%'` uses an index? *(A B-tree stores strings sorted from the leftmost character; without a fixed prefix, the engine cannot jump to a range.)*

---

# Chapter 9 — Joins and Subqueries

### Q48. Explain `INNER JOIN`, `LEFT JOIN`, `RIGHT JOIN`, `FULL OUTER JOIN`, and `CROSS JOIN`.
**Question:** Explain the five main SQL join types with HeatShield examples.  
**Short viva answer:** `INNER JOIN` returns matching rows from both tables; `LEFT JOIN` keeps all left rows (filling unmatched right columns with `NULL`); `RIGHT JOIN` keeps all right rows; `FULL OUTER JOIN` keeps all rows from both sides; `CROSS JOIN` computes a Cartesian product.  
**Detailed explanation:**
1. **`INNER JOIN`:** Combine `locations` and `land_cover` on `location_id` (100 matched rows).
2. **`LEFT JOIN`:** Find stations in `locations` that have zero rows in `weather_observations`:
   ```sql
   SELECT l.location_id, l.location_name
   FROM locations l
   LEFT JOIN weather_observations w ON l.location_id = w.location_id
   WHERE w.record_id IS NULL;
   ```
3. **`RIGHT JOIN`:** Equivalent to swapping table order with `LEFT JOIN` (supported in MySQL and PostgreSQL).
4. **`FULL OUTER JOIN`:** Supported natively in PostgreSQL (`heatshield_schema_postgres.sql`); in MySQL, emulated via `LEFT JOIN ... UNION RIGHT JOIN ...`.
5. **`CROSS JOIN`:** Every station paired with every season (`100 × 4 = 400` grid slots for coverage matrices).  
**HeatShield example:** `verification.sql` uses `LEFT JOIN ... WHERE parent.pk IS NULL` five times to prove zero orphaned records exist in `heatshield_db`.  
**Possible follow-up question:** What happens if you forget the `ON` clause in a join? *(You get an accidental `CROSS JOIN`: `100 × 150,000 = 15,000,000` rows!)*

---

### Q49. Explain `SELF JOIN`, `NATURAL JOIN`, Equi Join, and Non-Equi Join.
**Question:** Explain `SELF JOIN`, `NATURAL JOIN`, Equi Join, and Non-Equi Join using HeatShield scenarios.  
**Short viva answer:** A `SELF JOIN` joins a table to itself; `NATURAL JOIN` auto-joins on identical column names (risky in production); an Equi Join uses `=`; a Non-Equi Join uses `<`, `>`, or `BETWEEN`.  
**Detailed explanation & HeatShield Examples:**
- **Equi Join:** `FROM locations l JOIN land_cover lc ON l.location_id = lc.location_id`.
- **Non-Equi Join (Illustrative thermal tiering):** Joining `weather_observations w` against a hypothetical `risk_bands(tier, min_temp, max_temp)` table using `ON w.air_temperature_c BETWEEN rb.min_temp AND rb.max_temp`.
- **SELF JOIN:** Compare two stations in the same `zone_type` or compare a station's Summer temperature against its Winter temperature:
  ```sql
  SELECT a.location_id, a.air_temperature_c AS summer_temp, b.air_temperature_c AS winter_temp
  FROM weather_observations a
  JOIN weather_observations b
    ON a.location_id = b.location_id
  WHERE a.observation_date = '2024-05-15' AND b.observation_date = '2024-01-15'
  LIMIT 10;
  ```
- **NATURAL JOIN Warning:** If you ran `SELECT * FROM surface_observations NATURAL JOIN heat_assessments`, it would auto-join on ALL shared column names (`record_id`, `location_id`, `observation_datetime`). Always prefer explicit `ON` clauses!  
**HeatShield example:** Using `SELF JOIN` on `locations` (`a.zone_type = b.zone_type AND a.location_id < b.location_id`) pairs stations within the same urban zone for spatial variance checks.  
**Possible follow-up question:** Why is `NATURAL JOIN` discouraged in production SQL? *(Adding a same-named column like `updated_at` later silently changes join semantics and breaks queries.)*

---

### Q50. Explain Subquery, Nested Subquery, Correlated Subquery, `EXISTS`, and `NOT EXISTS`.
**Question:** Distinguish regular/nested subqueries from correlated subqueries and `EXISTS`/`NOT EXISTS` with HeatShield examples.  
**Short viva answer:** A regular subquery runs once independently; a correlated subquery references columns from the outer query and runs per candidate row; `EXISTS` returns `TRUE` as soon as one matching inner row is found.  
**Detailed explanation:**
- **Scalar Subquery:**
  ```sql
  SELECT record_id, air_temperature_c
  FROM weather_observations
  WHERE air_temperature_c > (SELECT AVG(air_temperature_c) FROM weather_observations)
  LIMIT 10;
  ```
- **Nested Subquery (`IN`):** Find stations in high-density zones (`Query 21` in `queries.sql`):
  ```sql
  SELECT location_id, location_name, zone_type
  FROM locations
  WHERE zone_type IN (
      SELECT zone_type FROM locations GROUP BY zone_type HAVING AVG(population_density_per_km2) > 15000
  );
  ```
- **Correlated Subquery with `EXISTS` (`Query 22` in `queries.sql`):**
  ```sql
  SELECT l.location_id, l.location_name, l.zone_type
  FROM locations l
  WHERE EXISTS (
      SELECT 1 FROM weather_observations w
      WHERE w.location_id = l.location_id AND w.air_temperature_c >= 44.0
  );
  ```
- **`NOT EXISTS`:** Find locations that have *never* recorded `air_temperature_c >= 44.0` (safe even when `NULL`s exist, unlike `NOT IN`!).  
**HeatShield example:** `EXISTS` short-circuits on the first matching heatwave day per station instead of scanning all 1,500 rows for that station.  
**Possible follow-up question:** Why is `NOT EXISTS` safer than `NOT IN`? *(If the `NOT IN` subquery returns even one `NULL`, `NOT IN` evaluates to `UNKNOWN` and returns 0 rows! `NOT EXISTS` handles `NULL`s safely.)*

---

### Q51. Explain `UNION` vs. `UNION ALL`, and Joins vs. Subqueries.
**Question:** Compare `UNION` vs. `UNION ALL`, and explain when to use a `JOIN` instead of a Subquery.  
**Short viva answer:** `UNION` removes duplicates (extra sort/hash cost) while `UNION ALL` keeps all rows; `JOIN`s are usually faster for combining columns from multiple tables, while subqueries/CTEs are clearer for filtering or scalar benchmarks.  
**Detailed explanation:**
- **`UNION` vs. `UNION ALL`:** Both require the same number of columns and compatible types. `verification.sql` uses `UNION ALL` across its 24 independent audit checks because each row has a unique check name—no duplicate removal is needed!
- **Joins vs. Subqueries:** Use `JOIN` when you need columns from both tables (`locations.location_name` + `weather_observations.air_temperature_c`). Use `EXISTS` or `IN` subqueries when checking existence without multiplying parent rows.  
**HeatShield example:** Combining simulated `heatshield_master` coordinates with live user `heat_readings` in a unified report uses `UNION ALL` with a literal `'synthetic'` vs `'live_field'` tag column.  
**Possible follow-up question:** What happens if two `SELECT`s in a `UNION` have different column counts? *(SQL throws a cardinality mismatch error.)*

---

# Chapter 10 — Frontend, Backend and Database Integration

*(See [`FRONTEND_BACKEND_DATABASE_FLOW.md`](./FRONTEND_BACKEND_DATABASE_FLOW.md) for sequence diagrams and full endpoint mapping.)*

### Q52. What technologies power HeatShield's Frontend, Backend, and Database?
**Question:** Identify the exact frontend, backend, and database technologies verified in the HeatShield repository.  
**Short viva answer:** The frontend is **React 18 + Vite 7 + Tailwind CSS + Leaflet + Recharts**, and the live backend/database is **Supabase** (PostgreSQL 14+, PostgREST API, GoTrue Auth, Triggers/RPCs, and Deno Edge Functions).  
**Detailed explanation:**
- **Frontend:** Built with React 18.3.1, React Router v7, `@supabase/supabase-js` v2.118.0, deployed statically to Render/Netlify/Vercel.
- **Backend & Database:** No Flask/Express server is present in the repository. Supabase exposes auto-generated REST endpoints (`/rest/v1/<table>`), RPC endpoints (`/rest/v1/rpc/<fn>`), Auth endpoints (`/auth/v1/*`), and Edge Functions (`/functions/v1/submit-contact`, `/functions/v1/delete-account`) backed by PostgreSQL 14+.
- **Optional Hook:** `heatmapService.js` checks `VITE_API_BASE_URL` for optional external endpoints (`/health`, `/heatmap`, `/dashboard/summary`), which are **not deployed** in this repo (when unset, `Dashboard.jsx` cleanly displays `No live API is configured`).  
**HeatShield example:** `ExploreData.jsx` calls `fetchMasterExploreRecords()` in `masterDataService.js`, which sends a PostgREST query to `public.heatshield_master`.  
**Possible follow-up question:** How does `supabaseClient.js` initialize securely in the browser? *(Using only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` with PKCE auth flow—never `SUPABASE_SERVICE_ROLE_KEY`.)*

---

### Q53. Explain Frontend, Backend, API, REST API, JSON, HTTP, and HTTP Methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).
**Question:** Define these web-database integration terms in the context of HeatShield.  
**Short viva answer:** Frontend is the React UI; Backend is Supabase; API/REST API is PostgREST over HTTP exchanging JSON payloads using standard HTTP verbs (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).  
**Detailed explanation & HeatShield Mapping:**
- **GET:** Fetch records (`supabase.from('heatshield_master').select(...)` → `GET /rest/v1/heatshield_master?select=...&limit=20`).
- **POST:** Create rows or invoke RPCs (`supabase.from('heat_readings').insert(...)` → `POST /rest/v1/heat_readings`; `supabase.rpc('export_my_account_data')`).
- **PATCH:** Partial row update (`supabase.from('profiles').update({ full_name }).eq('id', user.id)` → `PATCH /rest/v1/profiles?id=eq.<uuid>`).
- **PUT:** Full resource replacement (or upsert in batch loaders with `Prefer: resolution=merge-duplicates`).
- **DELETE:** Remove row (`supabase.from('heat_readings').delete().eq('id', readingId)` → `DELETE /rest/v1/heat_readings?id=eq.<uuid>`).  
**HeatShield example:** `scripts/import_master_dataset.py` performs direct `POST` requests to `/rest/v1/heatshield_master` with `Prefer: resolution=merge-duplicates` using `urllib.request`.  
**Possible follow-up question:** Why does `@supabase/supabase-js` `.update()` send `PATCH` instead of `PUT`? *(Because `PATCH` updates only the explicitly changed columns like `full_name` without replacing the entire row.)*

---

### Q54. What are Database Connectivity, Database Drivers, ORMs, and Connection Pooling in HeatShield?
**Question:** Explain database connectivity, drivers, ORM usage, and connection pooling in HeatShield.  
**Short viva answer:** The React app connects over HTTPS via `@supabase/supabase-js` (PostgREST client, not a raw TCP driver or ORM); Python ETL uses `pymysql` (MySQL driver) and `duckdb`; Supabase manages PostgreSQL connection pooling server-side via Supavisor.  
**Detailed explanation:**
- **Browser Connectivity:** Browsers cannot open raw TCP sockets to PostgreSQL port 5432, so `@supabase/supabase-js` translates queries to HTTPS REST calls against Supabase's PostgREST gateway.
- **Python Connectivity:** `DBMS Presentation/scripts/import_dataset.py` uses `pymysql.connect(...)` with parameterized `cursor.executemany(sql, chunk)`.
- **ORM:** HeatShield does **not** use a traditional ORM (like Prisma or SQLAlchemy); queries use Supabase's query builder or explicit parameterized SQL.
- **Connection Pooling:** Reuses warm database connections across thousands of short requests (`supabase/.temp/pooler-url` indicates Supabase's server-side pooler).  
**HeatShield example:** Using `.select(MASTER_EXPLORE_COLUMNS)` in `masterDataService.js` avoids `SELECT *` over 58 columns, minimizing JSON bandwidth over PostgREST.  
**Possible follow-up question:** Why shouldn't a React frontend connect directly to PostgreSQL with `pg` and a DB password? *(Browsers are untrusted client environments; exposing DB credentials would compromise the entire database.)*

---

### Q55. Walk through the exact User Input Storage Workflow when submitting a Heat Reading (`/submit-reading`).
**Question:** Trace every step when a user submits a temperature reading on HeatShield's frontend until it is stored in PostgreSQL.  
**Short viva answer:** Authenticated & email-verified user fills `SubmitReading.jsx` → React validates physical bounds → `@supabase/supabase-js` sends HTTPS `POST` with JWT → PostgREST enforces column `GRANT`s & RLS → `trg_heat_readings_guard` trigger validates email/rate limit & writes audit log → row saved in `public.heat_readings` → JSON confirmation returned.  
**Detailed explanation:**

```mermaid
flowchart TD
    A["1. User opens /submit-reading\n(ProtectedRoute requireVerifiedEmail)"] --> B["2. Enters air temp, humidity, surface temp,\nstation, substrate, notes"]
    B --> C["3. Client Validation in SubmitReading.jsx\n(-10..75 C, 0..100 pct RH, coords, notes <= 2000)"]
    C --> D["4. POST /rest/v1/heat_readings\n(JWT Bearer Token + JSON payload)"]
    D --> E["5. PostgreSQL Column GRANT & RLS Check\n(auth.uid() = user_id AND status = 'pending')"]
    E --> F["6. Trigger: enforce_heat_readings_guard()\n(Verified email check, <= 20/hr rate limit,\nlock timestamps, log to security_audit_logs)"]
    F --> G["7. INSERT into public.heat_readings\n(UUID generated, CHECK constraints verified)"]
    G --> H["8. HTTP 201 JSON { id, status, created_at }\n-> Toast displayed in React UI"]
```

- **Contact Form Workflow (`/contact`):** `Contact.jsx` runs a honeypot check + 30s client cooldown + field validation, then inserts into `public.contact_messages` (write-only RLS). Optionally, `supabase/functions/submit-contact/index.ts` adds Cloudflare Turnstile verification before inserting with `service_role`, backed by `trg_contact_messages_guard` (5-min dedup, 3/email/hr, 30 anon/10 min).  
**HeatShield example:** If an unverified user tries to bypass `ProtectedRoute` via `curl` against PostgREST, `enforce_heat_readings_guard()` raises PostgreSQL `ERRCODE = '42501'` (`Email verification is required`).  
**Possible follow-up question:** What happens if the user is not logged in on `/submit-reading`? *(Normally `ProtectedRoute` redirects to `/login`; if Supabase is unconfigured in local dev, `SubmitReading.jsx` buffers the reading in transient browser memory only.)*

---

# Chapter 11 — Transactions and ACID Properties

### Q56. What is a Transaction and what are the ACID properties?
**Question:** Define Transaction and explain Atomicity, Consistency, Isolation, and Durability with HeatShield examples.  
**Short viva answer:** A transaction is a logical unit of work treated as "all or nothing." ACID stands for **Atomicity**, **Consistency**, **Isolation**, and **Durability**.  
**Detailed explanation:**

```mermaid
flowchart LR
    T["Database Transaction\n(BEGIN ... COMMIT)"] --> A["Atomicity\nAll-or-Nothing\n(COMMIT or ROLLBACK)"]
    T --> C["Consistency\nValid State -> Valid State\n(PK, FK, CHECK, RLS)"]
    T --> I["Isolation\nConcurrent Txns Don't Corrupt\n(MVCC / Locks)"]
    T --> D["Durability\nCommitted Data Survives Crash\n(WAL / Redo Log)"]
```

- **Atomicity:** In `20261201000001_security_hardening.sql`, `BEGIN; ... COMMIT;` ensures all constraints, grants, and triggers apply together or none apply. Similarly, inserting a single observation across `weather_observations`, `surface_observations`, `heat_assessments`, and `interventions` in one transaction prevents half-inserted records.
- **Consistency:** Every committed state satisfies all constraints (`chk_weather_temp_hierarchy`, FKs, RLS).
- **Isolation:** Two researchers concurrently submitting readings to `heat_readings` do not overwrite or corrupt each other's rows; PostgreSQL MVCC and InnoDB locking keep transactions isolated.
- **Durability:** Once `COMMIT` succeeds (or `import_dataset.py` calls `conn.commit()`), changes are flushed to Write-Ahead Log (WAL) / InnoDB redo log and survive server restarts.  
**HeatShield example:** In `purge_my_account_data()`, anonymizing `contact_messages` and deleting from 5 user tables executes atomically inside one PL/pgSQL function call.  
**Possible follow-up question:** What is the difference between `COMMIT`, `ROLLBACK`, and `SAVEPOINT`? *(`COMMIT` permanently saves changes; `ROLLBACK` undoes the entire uncommitted transaction; `SAVEPOINT sp1` marks an intermediate point so `ROLLBACK TO sp1` undoes only later steps.)*

---

### Q57. Explain Concurrency Phenomena: Dirty Read, Non-Repeatable Read, Phantom Read, and Serializability.
**Question:** Explain Dirty Read, Non-Repeatable Read, Phantom Read, and Serializability with HeatShield scenarios.  
**Short viva answer:** Dirty Read reads uncommitted data; Non-Repeatable Read sees a row change between two reads; Phantom Read sees new rows appear in a repeated range query; Serializability guarantees concurrent execution matches some serial order.  
**Detailed explanation:**
1. **Dirty Read:** Session A updates `air_temperature_c` to `49.0°C` (uncommitted), Session B reads `49.0°C` for an alert, then Session A `ROLLBACK`s. *(Prevented in PostgreSQL & MySQL default `READ COMMITTED` / `REPEATABLE READ`.)*
2. **Non-Repeatable Read:** Session A reads `locations` row `SOL-LOC-001` (`pop = 19,500`), Session B updates it to `20,100` and commits, Session A re-reads the same row in the same transaction and sees `20,100`. *(Prevented in `REPEATABLE READ` / `SERIALIZABLE`.)*
3. **Phantom Read:** Session A counts `heat_readings WHERE status = 'pending'` (gets `10`), Session B inserts a new `'pending'` reading and commits, Session A runs the range query again and gets `11`. *(Prevented in PostgreSQL `SERIALIZABLE` SSI / InnoDB Next-Key Locks.)*
4. **Serializability:** Highest isolation level guaranteeing that the outcome of concurrent transactions equals some sequential one-by-one execution.  
**HeatShield example:** Note how `trg_heat_readings_guard` counts recent submissions (`> now() - interval '1 hour'`) per `user_id`—under high concurrency, `SERIALIZABLE` or advisory locks prevent two simultaneous requests from both seeing count `19` and both bypassing the `20/hour` cap.  
**Possible follow-up question:** What is the default isolation level in MySQL InnoDB vs. PostgreSQL? *(MySQL InnoDB defaults to `REPEATABLE READ`; PostgreSQL defaults to `READ COMMITTED`.)*

---

### Q58. Explain Deadlock, Shared Lock, Exclusive Lock, and Two-Phase Locking (2PL).
**Question:** Explain Shared Lock, Exclusive Lock, Two-Phase Locking, and Deadlock with a HeatShield example.  
**Short viva answer:** Shared (S) locks allow concurrent reads; Exclusive (X) locks allow one writer; 2PL acquires all locks in a growing phase before releasing any in a shrinking phase; Deadlock occurs when two transactions wait on each other's locks in a cycle.  
**Detailed explanation:**
- **Shared Lock (S-Lock):** Multiple analysts can simultaneously `SELECT` from `weather_observations` without blocking each other.
- **Exclusive Lock (X-Lock):** An `UPDATE locations SET population_density_per_km2 = ... WHERE location_id = 'SOL-LOC-001'` acquires an X-lock on that row, blocking other writers until `COMMIT`.
- **Two-Phase Locking (2PL):** Ensures conflict serializability via (1) **Growing Phase** (acquire locks, release none) and (2) **Shrinking Phase** (release locks, acquire none). Strict 2PL holds all X-locks until `COMMIT`/`ROLLBACK` to prevent cascading aborts.
- **Deadlock Example in HeatShield:**
  - Txn 1 locks `SOL-LOC-001` (X-lock) and requests `SOL-LOC-002`.
  - Txn 2 locks `SOL-LOC-002` (X-lock) and requests `SOL-LOC-001`.
  - Neither can proceed! MySQL/PostgreSQL deadlock detector breaks the cycle by rolling back one victim transaction.  
**HeatShield example:** Always updating rows in deterministic primary-key order (`ORDER BY location_id`) prevents deadlocks during batch maintenance.  
**Possible follow-up question:** How do modern PostgreSQL and MySQL InnoDB handle normal `SELECT` queries without blocking writers? *(Through **MVCC**—Multi-Version Concurrency Control—readers see a consistent snapshot without taking blocking shared locks.)*

---

# Chapter 12 — Indexing and Advanced Database Concepts

### Q59. Explain Indexes: Clustered vs. Non-Clustered, Composite, Unique, B-Tree, B+ Tree, and Hash Index.
**Question:** Explain how indexing works in HeatShield and distinguish Clustered, Non-Clustered, Composite, Unique, B-Tree/B+ Tree, and Hash indexes.  
**Short viva answer:** An index is a sorted lookup structure (usually a B+ Tree) that avoids scanning all 150,000 rows; HeatShield uses Primary (Clustered in MySQL), Non-Clustered secondary, Composite, Partial, and Unique indexes.  
**Detailed explanation & HeatShield Examples:**
- **Clustered Index:** Physically orders table rows on disk by key. In MySQL InnoDB (`schema.sql`), the `PRIMARY KEY` (`record_id` / `location_id`) IS the clustered index. PostgreSQL tables are heap-ordered by default unless `CLUSTER` is run.
- **Non-Clustered (Secondary) Index:** Separate sorted structure storing indexed key + pointer (`PK` in InnoDB or `TID` tuple ID in PostgreSQL). Examples: `idx_weather_date`, `idx_surface_lst`, `idx_assess_risk`.
- **Composite Index:** Multi-column index following leftmost-prefix rule. Examples: `idx_weather_loc_time (location_id, observation_datetime)`, `idx_master_year_month (year, month)`, `idx_security_audit_logs_user_time (user_id, created_at DESC)`.
- **Unique Index:** Enforces uniqueness automatically (`uq_locations_name`, `uq_weather_station_time`).
- **Partial Index (PostgreSQL):** Indexes only rows matching a `WHERE` filter—saving space! E.g., `CREATE INDEX idx_heat_readings_coords ON public.heat_readings(latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;`.
- **B-Tree / B+ Tree vs. Hash Index:** B+ Trees store data pointers in linked leaf nodes, supporting **both `=` and range queries (`BETWEEN`, `>=`, `ORDER BY`)**. Hash indexes only support exact equality `=`, not ranges (`observation_date BETWEEN ...`), which is why HeatShield uses B-Tree indexes.  
**HeatShield example:** `idx_weather_loc_time (location_id, observation_datetime)` accelerates filtering by `location_id` alone OR `(location_id, observation_datetime)` together, but cannot accelerate filtering by `observation_datetime` alone (hence `idx_weather_date` exists separately!).  
**Possible follow-up question:** Why not index every single column of `heatshield_master`? *(Each extra index slows down `INSERT`/`UPDATE`/bulk upserts and inflates disk and memory usage.)*

---

### Q60. Explain Query Optimization, Execution Plan (`EXPLAIN`), Full Table Scan, Views, Stored Procedures, and Triggers.
**Question:** Explain Query Optimization, Execution Plans, Full Table Scans, Views, Procedures, and Triggers in HeatShield.  
**Short viva answer:** Query optimizers inspect `EXPLAIN` plans to choose fast index scans over full table scans; Views save reusable joins (`v_heat_health_dashboard`); Procedures/RPCs encapsulate logic (`export_my_account_data()`); Triggers automate integrity (`trg_heat_readings_guard`).  
**Detailed explanation & HeatShield Implementation:**
- **Full Table Scan vs. Index Scan:** Scanning all 150,000 rows (`Seq Scan` / `ALL`) vs. jumping via `idx_master_loc_id` (`Index Scan` / `ref`). We directly experienced this in `masterDataService.js`: leading-wildcard `ILIKE` caused sequential full-table scans and timeouts, fixed by switching to prefix `ILIKE` on indexed `location_id` / `record_id`.
- **Execution Plan:** Run `EXPLAIN ANALYZE SELECT ...` in PostgreSQL or `EXPLAIN SELECT ...` in MySQL to inspect cost, rows scanned, and index usage.
- **Database View (Implemented in `queries.sql` Query 25):** `v_heat_health_dashboard` joins all 5 tables (`weather_observations`, `surface_observations`, `heat_assessments`, `interventions`, `locations`) behind a single virtual table interface.
- **Stored Functions / RPCs (Implemented in Supabase):** `public.export_my_account_data()` and `public.purge_my_account_data()` (`SECURITY DEFINER` PL/pgSQL functions called via `supabase.rpc(...)`).
- **Triggers (Implemented in Supabase):** `trg_*_updated_at`, `on_auth_user_created` (`handle_new_user`), `trg_heat_readings_guard`, `trg_saved_analyses_guard`, `trg_contact_messages_guard`.  
**HeatShield example:** `enforce_heat_readings_guard()` runs `BEFORE INSERT ON public.heat_readings` to verify email confirmation, enforce 20/hr rate limiting, force `status := 'pending'`, and write an audit log.  
**Possible follow-up question:** What is `SET search_path = ''` in `20261201000001_security_hardening.sql`? *(It prevents schema-injection attacks inside `SECURITY DEFINER` functions by forcing explicit `public.` and `pg_catalog.` schema qualification.)*

---

### Q61. Explain Database Security, SQL Injection, Parameterized Queries, Backup, Recovery, and Scaling.
**Question:** How does HeatShield secure the database, prevent SQL injection, and plan for backups, recovery, and scaling to millions of rows?  
**Short viva answer:** HeatShield uses RLS, column-level `GRANT`s, parameterized PostgREST/`pymysql` queries (zero string concatenation), and explicit secrets isolation; scaling to 10M+ rows would use date range partitioning and materialized views.  
**Detailed explanation:**
- **SQL Injection & Parameterized Queries:**
  - React uses `@supabase/supabase-js` (PostgREST query parameters) and escapes LIKE wildcards (`replace(/[\\%_]/g, '\\$&')`).
  - Python uses `cursor.executemany("INSERT INTO ... VALUES (%s, ...)", records)`—never f-strings for values.
- **Database Security (Implemented):** RLS on all 7 Supabase tables, column-level `GRANT`s blocking `role`/`created_at` tampering, `SECURITY DEFINER` triggers, `service_role` key kept strictly out of browser bundles, and CSP headers in `render.yaml`/`netlify.toml`/`vercel.json`.
- **Backup & Recovery:** Logical backups via `pg_dump` / `mysqldump`, Supabase automated daily backups/PITR (Point-in-Time Recovery via WAL logs), and reproducible seed reconstruction from the immutable CSV + `prepare_dataset.py` / `importMasterDataset.js`. (`SECURITY_AND_PRODUCTION/BACKUP_AND_RECOVERY.md` documents backup procedures.)
- **Database Scaling (Proposed Optimization for 10M+ records):**
  1. **Range Partitioning** `weather_observations` and `heatshield_master` by `year` or monthly `observation_date` (PostgreSQL native `PARTITION BY RANGE (observation_date)`).
  2. **Materialized Views** (`CREATE MATERIALIZED VIEW`) for station and monthly aggregations instead of scanning millions of rows live.
  3. **Read Replicas** for heavy EDADV analytics separate from OLTP `heat_readings` writes.
  4. **TimescaleDB Hypertables** (PostgreSQL extension) for time-series compression.  
**HeatShield example:** Currently `src/data/edadvSummary.json` acts like a static precomputed cache of the 150,000-row aggregations so the Dashboard loads instantaneously without hitting PostgreSQL for heavy `AVG()` scans.  
**Possible follow-up question:** Why does `ExploreData.jsx` disable `count: 'exact'` during identifier search? *(Exact `COUNT(*)` across filtered ranges adds an extra scan cost; instead `masterDataService.js` fetches `pageSize + 1` rows to detect `hasMore` cleanly.)*


---

# Chapter 13 — Project-Specific Faculty Questions (40 Questions)

### Q62. Explain your complete database architecture.
**Short viva answer:** HeatShield uses a dual-layer relational architecture: a 6-table normalized academic database (`heatshield_db` in MySQL 8.0+ / PostgreSQL 14+) holding the 150,000-row Solapur dataset, and a 7-table Supabase Cloud PostgreSQL backend serving the live React application with RLS, triggers, RPCs, and Edge Functions.  
**Detailed explanation:** In `heatshield_db`, `locations` (100 rows) and `land_cover` (100 rows) store static spatial/morphological baselines, while `weather_observations`, `surface_observations`, `heat_assessments`, and `interventions` (150,000 rows each) store time-series observations. In Supabase, `profiles`, `user_settings`, `heat_readings`, `saved_analyses`, `contact_messages`, and `security_audit_logs` handle user OLTP operations alongside `public.heatshield_master` (58-column read-only corpus).  
**HeatShield example:** Verified across `DBMS Presentation/schema.sql` and `supabase/migrations/`.

---

### Q63. Why did you choose this database (PostgreSQL / Supabase & MySQL)?
**Short viva answer:** MySQL 8.0+/9.x and PostgreSQL 14+ provide strict relational constraints (`CHECK`, `FK`, `UNIQUE`), B-tree indexing, and SQL analytical power, while Supabase adds managed PostgreSQL, PostgREST APIs, GoTrue Auth, and Row Level Security without maintaining a separate custom backend server.  
**Detailed explanation:** Environmental telemetry demands typed numeric precision (`DECIMAL(9,6)` for coordinates, `DECIMAL(4,3)` for NDVI) and range enforcement. PostgreSQL also supports `JSONB` for flexible filter snapshots in `saved_analyses` and `SECURITY DEFINER` triggers for abuse prevention.  
**HeatShield example:** `supabase/migrations/20261201000001_security_hardening.sql` uses PostgreSQL triggers and column-level grants natively.

---

### Q64. How did you identify entities?
**Short viva answer:** By grouping the 57 raw CSV columns according to real-world subject matter and rate of change over time: static monitoring stations, static morphological baselines, atmospheric readings, satellite surface readings, health risk assessments, and cooling interventions.  
**Detailed explanation:** Static spatial properties that never change per timestamp became `locations` and `land_cover`. Dynamic measurements changing every observation timestamp split cleanly by sensor/analytical domain into `weather_observations`, `surface_observations`, `heat_assessments`, and `interventions`.  
**HeatShield example:** For the live web app, user-centric entities (`profiles`, `user_settings`, `heat_readings`, `saved_analyses`, `contact_messages`, `security_audit_logs`) were identified around `auth.users`.

---

### Q65. How did you identify attributes?
**Short viva answer:** Directly from the 57 columns of `Heat Shield Master Dataset(2).csv`, plus 6 derived `base_*` morphological station averages for `land_cover` and user-telemetry fields for Supabase OLTP tables.  
**Detailed explanation:** Each column's domain, precision, and mutability were audited (`validate_dataset.py` and `data_dictionary.md`) to assign exact SQL types (`DECIMAL(5,2)` for temperatures, `DECIMAL(4,3)` for spectral indices, `SMALLINT` for elevation/year).  
**HeatShield example:** `SubmitReading.jsx` adds user-facing attributes (`instrument_spec`, `substrate`, `notes`, `status`) inside `public.heat_readings`.

---

### Q66. Why did you divide the dataset into 6 tables?
**Short viva answer:** To eliminate 1,500× repetition of station metadata, prevent insertion/update/deletion anomalies, enforce 2NF/3NF, and separate sensor, risk, and urban-planning domains for cleaner indexing and maintenance.  
**Detailed explanation:** A 57-column wide table bloats buffer pools and causes update anomalies. Splitting `locations` (100 rows) and `land_cover` (100 rows) eliminates static duplication, while vertical fact partitioning keeps weather queries from loading intervention strings.  
**HeatShield example:** Querying city-wide mean air temperature scans only the 18-column `weather_observations` table instead of all 57 columns.

---

### Q67. Explain each table in `heatshield_db` and Supabase in one sentence.
**Short viva answer:** `heatshield_db` has 2 dimension tables (`locations`, `land_cover`) and 4 fact tables (`weather_observations`, `surface_observations`, `heat_assessments`, `interventions`); Supabase has 6 user tables (`profiles`, `user_settings`, `heat_readings`, `saved_analyses`, `contact_messages`, `security_audit_logs`) plus `heatshield_master`.  
**Detailed explanation:** Each table maps to one cohesive domain responsibility: station geography, land-cover baseline, atmospheric weather, satellite surface LST/NDVI, UHI health risk, MCDM cooling interventions, plus web app user profiles, preferences, live telemetry, saved filters, contact inbox, and audit trails.  
**HeatShield example:** `DBMS Presentation/README.md` summarizes the 6 normalized tables (100 / 100 / 150k / 150k / 150k / 150k rows).

---

### Q68. What is the Primary Key of every table?
**Short viva answer:** `locations` & `land_cover` use `location_id`; `weather_observations`, `surface_observations`, `heat_assessments`, `interventions`, and `heatshield_master` use `record_id`; `profiles` uses `id`; `user_settings` uses `user_id`; `heat_readings`, `saved_analyses`, `contact_messages`, and `security_audit_logs` use UUID `id`.  
**Detailed explanation:** Every PK is `NOT NULL` and uniquely indexed (`PRIMARY KEY`), with surrogate UUIDs (`gen_random_uuid()`) used for live web tables and deterministic string IDs (`SOL-LOC-001`, `HS-2021-0000001`) used for the 150,000-row research corpus.  
**HeatShield example:** `uq_weather_station_time` also enforces uniqueness on natural composite key `(location_id, observation_datetime)`.

---

### Q69. What are your Foreign Key relationships?
**Short viva answer:** `land_cover.location_id` references `locations(location_id)`; `weather_observations.location_id` references `locations(location_id)`; `surface_observations`, `heat_assessments`, and `interventions` each reference both `weather_observations(record_id)` and `locations(location_id)`; and all 6 Supabase user tables reference `auth.users(id)`.  
**Detailed explanation:** Every FK in `heatshield_db` uses `ON DELETE CASCADE ON UPDATE CASCADE` (`DBMS Presentation/schema.sql`), while in Supabase `contact_messages.user_id` uses `ON DELETE SET NULL` to preserve inquiries after account deletion.  
**HeatShield example:** Dual FKs (`record_id` and `location_id`) on `interventions` allow direct joins to either `weather_observations` or `locations`.

---

### Q70. Explain your ER diagram.
**Short viva answer:** `LOCATIONS` is the central root entity connected `1:1` to `LAND_COVER` and `1:N` to `WEATHER_OBSERVATIONS`; each `WEATHER_OBSERVATIONS` event then connects `1:1` to `SURFACE_OBSERVATIONS`, `HEAT_ASSESSMENTS`, and `INTERVENTIONS`.  
**Detailed explanation:** Visually, this forms a **snowflaked star-like extension pattern** where `LOCATIONS` sits at the hub for spatial dimensions and `WEATHER_OBSERVATIONS` anchors every co-registered timestamped observation across satellite, risk, and intervention layers.  
**HeatShield example:** Rendered in [`HEATSHIELD_ER_DIAGRAM.md`](./HEATSHIELD_ER_DIAGRAM.md) and `DBMS Presentation/diagrams/er_diagram.mmd`.

---

### Q71. Explain the cardinality of each relationship.
**Short viva answer:** `locations` ↔ `land_cover` is `1:1`; `locations` ↔ `weather_observations` (and the other 3 fact tables) is `1:N` (specifically 1 station to 1,500 rows); `weather_observations` ↔ `surface_observations`/`heat_assessments`/`interventions` are each `1:1`.  
**Detailed explanation:** In Supabase, `auth.users` ↔ `profiles` and `auth.users` ↔ `user_settings` are `1:1`, while `auth.users` ↔ `heat_readings`, `saved_analyses`, `contact_messages`, and `security_audit_logs` are `1:N`.  
**HeatShield example:** Sharing the parent PK (`record_id`) as both PK and FK in child fact tables guarantees cardinality never exceeds `1:1`.

---

### Q72. How did you normalize your database?
**Short viva answer:** We started with the 57-column flat CSV (`1NF`), removed partial dependencies on `(location_id, observation_datetime)` to achieve `2NF` (`locations`), removed transitive land-cover baselines and partitioned 4 fact domains for `3NF`, and audited every table for `BCNF`.  
**Detailed explanation:** Each step eliminated concrete anomalies: station insertion blocks, 1,500-row population updates, and accidental station erasure upon deleting old readings.  
**HeatShield example:** `DBMS Presentation/scripts/prepare_dataset.py` automates this exact normalization from the master CSV into 6 clean relational CSVs.

---

### Q73. Explain the functional dependencies in HeatShield.
**Short viva answer:** Key FDs include `record_id -> all attributes`, `{location_id, observation_datetime} -> all attributes`, `location_id -> 14 station attributes + 6 land cover baselines`, and `observation_datetime -> observation_date -> {year, month, day}` plus `month -> season`.  
**Detailed explanation:** Empirical grouping across all 150,000 rows confirms `nunique() == 1` for every station attribute per `location_id`, while dynamic weather and surface readings vary per `(location_id, observation_datetime)`.  
**HeatShield example:** `DBMS Presentation/functional_dependencies.md` documents trivial, non-trivial, full, partial, and transitive FDs with closure proofs.

---

### Q74. How did you achieve 1NF?
**Short viva answer:** By ensuring every column holds a single atomic scalar value, avoiding comma-separated lists or repeating groups, and assigning a unique primary key (`record_id`) to every row.  
**Detailed explanation:** Coordinates are split into `latitude` and `longitude`, temperatures are single `DECIMAL(5,2)` numbers, and timestamps follow ISO format.  
**HeatShield example:** Both `heatshield_master` and all 6 normalized tables strictly satisfy 1NF.

---

### Q75. How did you achieve 2NF?
**Short viva answer:** By removing attributes partially dependent on `location_id` (a proper subset of composite candidate key `(location_id, observation_datetime)`) into the separate `locations` table.  
**Detailed explanation:** Static geography (`latitude`, `longitude`, `elevation_m`, `population_density_per_km2`) does not depend on `observation_datetime`, so keeping it in the observation table violated 2NF.  
**HeatShield example:** Extracting `locations` reduced those 15 columns from 150,000 rows to 100 rows.

---

### Q76. How did you achieve 3NF?
**Short viva answer:** By extracting transitively dependent morphological land-cover baselines (`record_id -> location_id -> surface_albedo, base_impervious_surface_pct`) into `land_cover` and separating weather, surface, health assessment, and intervention facts into cohesive tables.  
**Detailed explanation:** Non-key `location_id` determined baseline land-cover metrics inside the 2NF observation table; decomposing into `land_cover` and 4 domain tables resolved structural transitive redundancy.  
**HeatShield example:** Updating a station's baseline `surface_albedo` touches 1 row in `land_cover`.

---

### Q77. Is your database strictly in BCNF?
**Short viva answer:** `locations`, `land_cover`, and `interventions` satisfy BCNF for their domain FDs; `weather_observations`, `surface_observations`, and `heat_assessments` satisfy BCNF for their keys except for intentionally materialized columns (`year`, `month`, `season`, static snapshot columns, and `vulnerable_population_index`).  
**Detailed explanation:** Because `month -> season` and `observation_date -> {year, month, day}` hold in `weather_observations`, and `location_id -> vulnerable_population_index` holds in `heat_assessments`, strict textbook BCNF would extract a `calendar_dates` table and drop `vulnerable_population_index` from `heat_assessments`. We intentionally materialized them for fast single-table indexing and `GROUP BY` performance.  
**HeatShield example:** Documented transparently in [`NORMALIZATION_COMPLETE_EXPLANATION.md`](./NORMALIZATION_COMPLETE_EXPLANATION.md).

---

### Q78. Explain lossless decomposition in HeatShield.
**Short viva answer:** Every decomposed table shares a candidate key (`location_id` or `record_id`) that is a superkey in the parent table, ensuring `INNER JOIN` reconstructs all 150,000 original rows with zero extra or missing tuples.  
**Detailed explanation:** By Heath's Theorem, splitting $R$ into $R_1, R_2$ is lossless if $R_1 \cap R_2 \rightarrow R_1$ or $R_1 \cap R_2 \rightarrow R_2$. Since `location_id` is PK of `locations` and `record_id` is PK of `weather_observations`, every join step is mathematically lossless.  
**HeatShield example:** `Query 19` joins 5 tables on `location_id` and `record_id` without any tuple explosion.

---

### Q79. How do you prevent duplicate records?
**Short viva answer:** Through `PRIMARY KEY`s (`location_id`, `record_id`, `id`), `UNIQUE` constraints (`uq_locations_name`, `uq_weather_station_time`), idempotent upserts (`onConflict: 'record_id'`), and trigger-based 5-minute deduplication on `contact_messages`.  
**Detailed explanation:** Even if an ETL script runs twice (`importMasterDataset.js`), `upsert(..., { onConflict: 'record_id' })` prevents duplicate rows. In `weather_observations`, `UNIQUE (location_id, observation_datetime)` blocks two readings at the same station and time.  
**HeatShield example:** `verification.sql` Section 2 & 3 explicitly verify `0` duplicate PKs and `150,000` unique `(location_id, observation_datetime)` pairs.

---

### Q80. How do you maintain data integrity?
**Short viva answer:** Via multi-layer integrity: `PRIMARY KEY`, `FOREIGN KEY` (`ON DELETE CASCADE`), `NOT NULL`, `UNIQUE`, `CHECK` domain bounds, RLS policies, column-level `GRANT`s, and PL/pgSQL triggers.  
**Detailed explanation:** Physical laws (`min <= air <= max`, `ndvi BETWEEN -1 AND 1`, `latitude BETWEEN 17.50 AND 17.85`) are enforced inside the database engine, while `validate_dataset.py` and `verification.sql` audit ETL integrity before and after loading.  
**HeatShield example:** Both `importMasterDataset.js` (pre-upload) and `heatshield_master` (PostgreSQL `CHECK` constraints) validate the temperature hierarchy.

---

### Q81. How do you insert a new observation?
**Short viva answer:** In the live app, `SubmitReading.jsx` validates inputs and calls `supabase.from('heat_readings').insert([...])`; in `heatshield_db`, a transaction inserts into `weather_observations` first and then into `surface_observations`, `heat_assessments`, and `interventions`.  
**Detailed explanation:** Parent-first insertion order is mandatory because child tables carry Foreign Keys referencing `weather_observations(record_id)`.  
**HeatShield example:** `DBMS Presentation/scripts/import_dataset.py` explicitly loads tables in order: `locations` → `land_cover` → `weather_observations` → `surface_observations` → `heat_assessments` → `interventions`.

---

### Q82. How do you update a location?
**Short viva answer:** Execute a single-row `UPDATE locations SET ... WHERE location_id = 'SOL-LOC-001';`—thanks to 2NF/3NF normalization, changing station metadata updates 1 row instead of 1,500 rows.  
**Detailed explanation:** Because `ON UPDATE CASCADE` is configured on Foreign Keys in `DBMS Presentation/schema.sql`, even updating a `location_id` propagates automatically to all dependent tables.  
**HeatShield example:** Updating `population_density_per_km2` affects only 1 tuple in `locations`.

---

### Q83. How do you retrieve observations for one location?
**Short viva answer:** Filter by indexed `location_id` (e.g., `WHERE location_id = 'SOL-LOC-001' ORDER BY observation_datetime DESC`), or in Supabase via `masterDataService.js` using `.ilike('location_id', 'SOL-LOC-001%')`.  
**Detailed explanation:** Both `idx_weather_loc_time (location_id, observation_datetime)` in `heatshield_db` and `idx_master_loc_id` in Supabase enable fast B-tree index lookups across 1,500 rows per station out of 150,000.  
**HeatShield example:** Typing `SOL-LOC-001` in `/explore-data` returns paginated results for that station immediately.

---

### Q84. How does the frontend communicate with the backend?
**Short viva answer:** The React SPA uses `@supabase/supabase-js` over HTTPS to call Supabase's PostgREST API (`/rest/v1/*`), GoTrue Auth (`/auth/v1/*`), RPCs (`/rest/v1/rpc/*`), and Deno Edge Functions (`/functions/v1/*`).  
**Detailed explanation:** Every request carries the public `apikey` header and (when signed in) a short-lived JWT `Authorization: Bearer <token>` so PostgreSQL RLS knows `auth.uid()`.  
**HeatShield example:** `AuthContext.jsx` calls `supabase.rpc('export_my_account_data')` and `supabase.functions.invoke('delete-account')`.

---

### Q85. What happens when a user submits a form?
**Short viva answer:** React validates inputs → calls `supabase.from(...).insert(...)` → PostgREST translates to parameterized SQL `INSERT` → PostgreSQL verifies column `GRANT`s, RLS `WITH CHECK`, `BEFORE INSERT` triggers, and `CHECK` constraints → returns HTTP 201 JSON to display feedback.  
**Detailed explanation:** On `/submit-reading`, `<ProtectedRoute requireVerifiedEmail>` ensures the user is signed in and verified; `SubmitReading.jsx` checks bounds; `trg_heat_readings_guard` re-checks email verification and 20/hr rate limit in PostgreSQL and logs to `security_audit_logs`.  
**HeatShield example:** See the sequence diagram in [`FRONTEND_BACKEND_DATABASE_FLOW.md`](./FRONTEND_BACKEND_DATABASE_FLOW.md).

---

### Q86. How does EDADV use the database?
**Short viva answer:** EDADV audits the exact same 150,000-row master dataset (`Heat Shield Master Dataset(2).csv`), verifies SHA-256 checksums and statistical metrics via Python (`edadv/`), and exports precomputed `edadvSummary.json` for fast charts, strictly separated from live user `heat_readings`.  
**Detailed explanation:** Precomputing summary statistics avoids executing heavy full-table aggregations on Supabase every time a visitor opens `/dashboard` or `/heat-map`, while `/explore-data` queries `public.heatshield_master` directly for row-level exploration.  
**HeatShield example:** `edadv/export_web_summary.py` refuses to overwrite `src/data/edadvSummary.json` unless `phase3_validation.json` passed and SHA-256 hashes match.

---

### Q87. How do you handle invalid input?
**Short viva answer:** Using defense-in-depth: HTML/React client validation (`SubmitReading.jsx`, `Contact.jsx`), Edge Function validation (`submit-contact/index.ts`), PostgreSQL `CHECK` constraints, regex checks, and `sanitizeDatabaseError()` for safe error messages.  
**Detailed explanation:** Invalid temperatures (`>75°C`), bad emails, oversized JSONB (`>256KB`), or disallowed statuses are blocked in UI and rejected by PostgreSQL constraints if sent via API. Error messages are sanitized so internal SQL table/constraint names are not leaked to end users.  
**HeatShield example:** `check_profiles_avatar_url_https` rejects non-`https://` avatar URLs at the database layer.

---

### Q88. How do you secure the database?
**Short viva answer:** With Row Level Security (RLS) on all 7 Supabase tables, column-level `GRANT`s, `SECURITY DEFINER` triggers with `SET search_path = ''`, verified-email & rate-limit guards, and strict separation of `VITE_*` public keys from `SUPABASE_SERVICE_ROLE_KEY`.  
**Detailed explanation:** Users can only read/edit their own rows (`auth.uid() = user_id`), cannot escalate `profiles.role` or forge `created_at`, cannot read `contact_messages`, and cannot write to `heatshield_master` or `security_audit_logs`.  
**HeatShield example:** Implemented in `20261028000001_profiles_limit_self_writable_columns.sql` and `20261201000001_security_hardening.sql`.

---

### Q89. How do you prevent SQL injection?
**Short viva answer:** By never concatenating user input into SQL strings—React uses PostgREST parameterized filters via `@supabase/supabase-js` (plus LIKE-wildcard escaping), and Python ETL uses `pymysql` `%s` bind parameters.  
**Detailed explanation:** In `masterDataService.js`, user search input is normalized, wildcard characters (`\`, `%`, `_`) are escaped, and values are passed as query parameters to PostgREST, which compiles parameterized SQL statements.  
**HeatShield example:** `cursor.executemany("INSERT INTO ... VALUES (%s, ...)", records)` in `import_dataset.py`.

---

### Q90. How would you handle 10 million records?
**Short viva answer:** Partition `weather_observations` and `heatshield_master` by `year` or `observation_date` (`PARTITION BY RANGE`), use covering/BRIN indexes on timestamps, pre-aggregate summaries in PostgreSQL Materialized Views, and use keyset pagination instead of deep `OFFSET`.  
**Detailed explanation:** At 10M rows, `OFFSET 9000000` slows down; keyset pagination (`WHERE (observation_date, record_id) < ($last_date, $last_id)`) stays $O(\log N)$. BRIN indexes shrink timestamp index size by >95% on append-only time-series data.  
**HeatShield example:** `masterDataService.js` already avoids `count: 'exact'` during prefix searches to prevent timeout at scale.

---

### Q91. What are the limitations of your database?
**Short viva answer:** (1) The 150,000-row corpus is synthetic rather than live IoT telemetry; (2) `heatshield_master` in Supabase is intentionally denormalized (1NF); (3) `heat_readings` lacks a foreign key to `locations` and has no built-in admin moderation UI yet; (4) `weather_observations` keeps materialized calendar columns (`year`, `month`, `season`).  
**Detailed explanation:** Stating limitations honestly shows senior engineering maturity: `heat_readings` accepts `pending` readings, but verifying them (`status = 'verified'`) currently requires Supabase Dashboard or a service-role admin workflow.  
**HeatShield example:** Explicitly disclosed in `README.md`, `Contact.jsx`, and `masterDataService.js`.

---

### Q92. What was your individual contribution? *(Faculty Focus)*
**Short viva answer:** I led Team TF-141 and architected the entire database and backend layer: both the 6-table BCNF/3NF `heatshield_db` schema (MySQL/PostgreSQL + 28 queries + 24 checks + Python ETL) and the 7-table Supabase PostgreSQL backend (4 migrations, RLS, triggers, RPCs, Edge Functions, and Node/Python importers).  
**Detailed explanation:** Every database artifact in `DBMS Presentation/`, `Datasets/database/`, `supabase/`, and `scripts/` aligns with my backend/DBMS lead role.  
**HeatShield example:** Verified in `README.md` team table (`Bhavin Shankur — SCFU425014`).

---

### Q93. What was the most difficult DBMS task?
**Short viva answer:** Eliminating statement timeouts (`57014`) on 150,000-row Supabase searches and hardening RLS against privilege/timestamp tampering via column-level grants and triggers.  
**Detailed explanation:** Multi-column `OR/ILIKE` substring searches triggered full sequential scans on `heatshield_master`; refactoring `masterDataService.js` to route `SOL-LOC-` / `HS-` prefix queries onto indexed columns and skip expensive `count: 'exact'` during search resolved timeouts completely.  
**HeatShield example:** Documented directly in `masterDataService.js` lines 228–246 and `20261201000001_security_hardening.sql`.

---

### Q94. What would you improve in the database design?
**Short viva answer:** Add PostGIS `GEOMETRY(Point, 4326)` spatial indexing for radius queries, introduce date-range table partitioning, build a moderator role + admin review table for `heat_readings`, and connect `heat_readings` optionally to a normalized `locations` catalog on Supabase.  
**Detailed explanation:** PostGIS `ST_DWithin` enables true meter-accurate urban proximity analysis (`distance_to_green_space_m` computed dynamically rather than static integers), and an admin moderation workflow completes the `pending` → `verified` telemetry lifecycle.  
**HeatShield example:** Currently `latitude` and `longitude` use standard B-tree composite indexes (`idx_master_coords`).

---

### Q95. Why is a relational database suitable for HeatShield?
**Short viva answer:** Because HeatShield models strict 1:1 and 1:N entity relationships (`100` stations → `150,000` observations), requires physical domain `CHECK` constraints, relies heavily on multi-table analytical `JOIN`/`GROUP BY` aggregations, and needs ACID + RLS security for user telemetry.  
**Detailed explanation:** Schema enforcement prevents corrupt sensor metrics at write time rather than discovering bad strings later in Python analysis.  
**HeatShield example:** `chk_weather_temp_hierarchy` guarantees `min_air_temperature_c <= air_temperature_c <= max_air_temperature_c` across every row.

---

### Q96. How do you maintain historical records?
**Short viva answer:** By using immutable time-series observation rows keyed by `record_id` and `(location_id, observation_datetime)` spanning 2021–2025, server-locked `created_at`/`recorded_at` timestamps on `heat_readings`, and append-only `security_audit_logs`.  
**Detailed explanation:** Instead of overwriting a station's latest temperature, every timestamp adds a new fact row, preserving 5 years of longitudinal heatwave progression (`Query 28` in `queries.sql`).  
**HeatShield example:** `security_audit_logs` permanently logs `reading_submitted`, `analysis_saved`, and `data_exported` events with `TIMESTAMPTZ`.

---

### Q97. How would you handle deletion of a referenced location?
**Short viva answer:** Decide intentionally between `ON DELETE RESTRICT` (safest for archival integrity—blocks deleting a station with historical readings) and `ON DELETE CASCADE` (currently configured in `DBMS Presentation/schema.sql` to clean up child records automatically) or soft-delete (`is_active = FALSE`).  
**Detailed explanation:** In `heatshield_db`, `ON DELETE CASCADE` prevents orphan rows across all 5 child tables. In production municipal systems, we would switch `weather_observations` to `ON DELETE RESTRICT` + an `is_active` boolean so 5 years of climate history are never wiped accidentally!  
**HeatShield example:** Supabase already demonstrates `ON DELETE SET NULL` on `contact_messages.user_id` to preserve history when an account is deleted.

---

### Q98. How do you find the hottest location in Solapur?
**Short viva answer:** Join `locations` with `surface_observations` (or `weather_observations`), group by `location_id, location_name`, compute `AVG(...)`, sort `DESC`, and take `LIMIT 1`.  
**Detailed explanation:** Using `AVG()` identifies chronically hottest locations across 2021–2025, whereas `MAX()` identifies the location that experienced the single hottest peak hour.  
**HeatShield example:** See `SQL_PRACTICAL_QUESTION_BANK.md` Q11.

---

### Q99. What is the role of indexes in HeatShield?
**Short viva answer:** Indexes (`idx_weather_date`, `idx_weather_loc_time`, `idx_surface_lst`, `idx_assess_risk`, `idx_master_zone`, etc.) turn 150,000-row sequential scans into millisecond B-tree lookups for filters, joins, sorting, and prefix searches.  
**Detailed explanation:** Foreign-key joins (`location_id`, `record_id`), date-range slices (`BETWEEN`), and Explorer filters (`zone_type`, `heat_risk_category`) all rely on B-tree indexes.  
**HeatShield example:** `idx_heat_readings_coords` uses a PostgreSQL partial index (`WHERE latitude IS NOT NULL AND longitude IS NOT NULL`) to skip null rows.

---

### Q100. What happens if the backend (Supabase) is unavailable?
**Short viva answer:** The frontend displays honest error/unavailable states with a retry button on `/explore-data`, buffers sandbox demos locally in `/submit-reading` (without claiming database persistence), and continues serving precomputed synthetic EDADV summaries (`edadvSummary.json`) on `/dashboard` and `/heat-map`.  
**Detailed explanation:** HeatShield explicitly avoids faking live backend success when Supabase or an external API is down (`masterDataService.js` returns structured `{ kind: 'network' | 'permission' | 'query', message, code }`, and `ExploreData.jsx` passes `allowLocalFallback: false`).  
**HeatShield example:** Verified in `src/pages/ExploreData.jsx` lines 71–109 and `src/pages/Dashboard.jsx` lines 64–66.

---

### Q101. Explain the entire flow from CSV to database to website.
**Short viva answer:** `Heat Shield Master Dataset(2).csv` (150k × 57) is validated and either split via `prepare_dataset.py` into 6 normalized tables in `heatshield_db` OR streamed via `importMasterDataset.js` into Supabase `public.heatshield_master`; simultaneously `edadv/` scripts audit it into `edadvSummary.json`, and the React SPA reads both via `masterDataService.js` and persists live readings to `public.heat_readings`.  
**Detailed explanation:** This end-to-end pipeline unites all three academic subjects—DBMS (relational storage, normalization, security), EDADV (statistical validation and charts), and FSD-1 (interactive React/Leaflet/Recharts web platform).  
**HeatShield example:** Complete pipeline diagram shown in `README.md` and Chapter 2.


---

# Chapter 14 — Tricky and Extreme Difficulty Questions (30 Questions)

### Q102. Can a table have multiple Candidate Keys?
**Short viva answer:** Yes! A table can have multiple Candidate Keys; one is chosen as the Primary Key and the rest become Alternate Keys.  
**HeatShield example:** `locations` has `location_id` (PK), `location_name` (Alternate Key via `UNIQUE`), and `(latitude, longitude)` (all 100 coordinate pairs are unique). `weather_observations` has `record_id` (PK) and `(location_id, observation_datetime)` (Alternate Key via `uq_weather_station_time`).

---

### Q103. Can a Foreign Key contain duplicate values?
**Short viva answer:** Yes—in every `1:N` relationship, the Foreign Key in the child table deliberately repeats!  
**HeatShield example:** In `weather_observations`, `location_id = 'SOL-LOC-001'` appears **1,500 times** (once per timestamp). Only in `1:1` relationships like `land_cover.location_id` (where the FK is also PK/UNIQUE) are FK values unique.

---

### Q104. Can a Foreign Key be `NULL`?
**Short viva answer:** Yes, unless the FK column is constrained with `NOT NULL` (optional participation).  
**HeatShield example:** In Supabase, `public.contact_messages.user_id` is a nullable Foreign Key (`UUID REFERENCES auth.users(id) ON DELETE SET NULL`). Anonymous website visitors submit inquiries with `user_id = NULL`, and deleting a user account sets `user_id` back to `NULL` without deleting the message.

---

### Q105. Can a Primary Key contain multiple columns?
**Short viva answer:** Yes—that is a **Composite Primary Key**, commonly used when no single column is unique (such as M:N junction tables or natural time-series keys).  
**HeatShield example:** In `weather_observations`, `(location_id, observation_datetime)` is a composite candidate key enforced via `UNIQUE`, while `record_id` was chosen as the single-column PK for faster 1:1 child joins.

---

### Q106. Can a table have NO Foreign Key?
**Short viva answer:** Yes—root dimension tables and standalone flat/staging tables have zero Foreign Keys.  
**HeatShield example:** `locations` (in `heatshield_db`) and `public.heatshield_master` (in Supabase) have **no Foreign Keys**, because `locations` is the top-level parent entity and `heatshield_master` is a flat analytical corpus.

---

### Q107. Can a database be in 3NF but NOT in BCNF?
**Short viva answer:** Yes! Whenever a table has overlapping composite candidate keys and a non-superkey determinant predicts a *prime* attribute.  
**Example:** Suppose `ZoneOfficer(location_id, zone_type, officer_id)` has candidate keys `(location_id, zone_type)` and `(location_id, officer_id)`, and `officer_id -> zone_type` (each officer supervises one zone). Because `zone_type` is prime, 3NF allows it—but `officer_id` is not a superkey, so BCNF forbids it!

---

### Q108. Can a decomposition be lossless but NOT dependency-preserving?
**Short viva answer:** Yes—achieving BCNF on certain 3NF schemas can split a functional dependency across two tables so it can no longer be checked within one table alone.  
**Example:** On `R(A, B, C)` with `{A, B} -> C` and `C -> B`, decomposing into `R1(C, B)` and `R2(C, A)` is lossless (`C` is key of `R1`), achieves BCNF, **but loses `{A, B} -> C`** inside a single table (preserving it would require a cross-table trigger).

---

### Q109. Why is normalization NOT always the best solution for read performance?
**Short viva answer:** High normalization scatters related columns across many tables, forcing expensive multi-way `JOIN`s and random disk/index lookups on large analytical scans.  
**HeatShield example:** If `ExploreData.jsx` had to run a 5-table `JOIN` across 150,000 rows for every page turn over PostgREST, latency would spike. Keeping `public.heatshield_master` in **1NF** enables single-table indexed filtering and instant `.range()` pagination.

---

### Q110. Why can too many indexes reduce performance?
**Short viva answer:** Every `INSERT`, `UPDATE`, and `DELETE` must update every index defined on that table, increasing write amplification, lock duration, and RAM/disk pressure.  
**HeatShield example:** When `import_dataset.py` bulk-loads 150,000 rows into `weather_observations`, MySQL InnoDB must maintain 5 indexes (`PRIMARY`, `uq_weather_station_time`, `idx_weather_loc_time`, `idx_weather_date`, `idx_weather_season`, `idx_weather_temp`) on every batch—which is why batch chunking (5,000 rows/commit) is used.

---

### Q111. What happens when two users update the same record concurrently?
**Short viva answer:** The DBMS uses row-level locking (`X-lock` in InnoDB / tuple lock in PostgreSQL): the second writer waits until the first `COMMIT`s or `ROLLBACK`s, preventing lost writes—though under `READ COMMITTED`, a "lost update" logic bug can still occur unless `SELECT ... FOR UPDATE` or optimistic version checks are used.  
**HeatShield example:** In `profiles`, `updated_at` is set via trigger `set_updated_at_timestamp()`, and each user only edits their own row (`auth.uid() = id`), minimizing write contention.

---

### Q112. How do you identify a Candidate Key?
**Short viva answer:** Find an attribute set $K$ whose closure $K^+$ covers all attributes of relation $R$ (Superkey), then test every proper subset $(K - \{A\})^+$ to verify none covers $R$ (Minimality).  
**HeatShield example:** In Chapter 6, we proved `{location_id, observation_datetime}+ = All 57 attributes`, while `{location_id}+` missed temperatures and `{observation_datetime}+` missed station metadata—confirming `(location_id, observation_datetime)` is a Candidate Key.

---

### Q113. How do you calculate Attribute Closure ($X^+$)?
**Short viva answer:** Initialize `Result = X`; loop through all FDs `Y -> Z` and add `Z` to `Result` whenever `Y` is a subset of `Result`, repeating until no new attributes are added.  
**HeatShield example:** Starting from `{record_id}`, `record_id -> location_id` adds `location_id`, which then triggers `location_id -> latitude, longitude, ...` until all 57 attributes are collected.

---

### Q114. How do you find Partial Dependencies?
**Short viva answer:** First find all composite candidate keys $K$ (2+ attributes). For each non-prime attribute $A$, check if any proper subset $S \subset K$ has $A \in S^+$. If yes, $S \rightarrow A$ is a partial dependency!  
**HeatShield example:** In flat `heatshield_master`, $K = \{\text{location\_id}, \text{observation\_datetime}\}$ and `latitude` $\in \{\text{location\_id}\}^+$, proving `location_id -> latitude` is a partial dependency.

---

### Q115. What is the difference between `NULL` and zero (`0`) or empty string (`''`)?
**Short viva answer:** `0` is a known numeric value and `''` is a known zero-length string, whereas `NULL` represents **unknown, missing, or not applicable**.  
**HeatShield example:** `precipitation_mm = 0.0` means it was measured and zero rain fell; `surface_temp_c = NULL` in `heat_readings` means the citizen scientist did not have an IR thermometer to measure surface temperature.

---

### Q116. Why does `NULL = NULL` NOT return `TRUE`?
**Short viva answer:** SQL uses three-valued logic (`TRUE`, `FALSE`, `UNKNOWN`): comparing two unknown values yields `UNKNOWN`, which `WHERE` treats as false. Always use `IS NULL` or `IS NOT NULL` (or `IS DISTINCT FROM` in PostgreSQL).  
**HeatShield example:** Writing `WHERE cooling_infrastructure_type = NULL` returns **0 rows**! You must write `WHERE cooling_infrastructure_type IS NULL` (as in Query 8 of `queries.sql`).

---

### Q117. What happens when a Foreign Key's referenced parent record is deleted?
**Short viva answer:** Depends on the `ON DELETE` rule: `RESTRICT`/`NO ACTION` blocks the delete, `CASCADE` deletes child rows, `SET NULL` nullifies child FK, and `SET DEFAULT` assigns a default.  
**HeatShield example:** Deleting a station in `locations` (`heatshield_db`) triggers `ON DELETE CASCADE`, removing its `land_cover` and all 1,500 readings across the 4 fact tables; deleting a user in Supabase sets `contact_messages.user_id = NULL` (`ON DELETE SET NULL`).

---

### Q118. What is the difference between `WHERE` and `HAVING`?
**Short viva answer:** `WHERE` filters individual rows *before* `GROUP BY` (and cannot use aggregate functions); `HAVING` filters summary groups *after* `GROUP BY` (and typically uses `AVG`, `COUNT`, `SUM`, `MAX`, `MIN`).  
**HeatShield example:** `WHERE season = 'Summer'` filters individual rows first; `HAVING AVG(urban_heat_island_intensity_c) > 3.0` filters aggregated zone groups afterward.

---

### Q119. What is the difference between `UNION` and `UNION ALL`?
**Short viva answer:** `UNION` sorts/hashes results to eliminate duplicate rows, while `UNION ALL` simply concatenates results and is much faster.  
**HeatShield example:** `verification.sql` uses `UNION ALL` across 24 distinct audit queries because duplicates are impossible and sorting overhead is unnecessary.

---

### Q120. What is the difference between `DELETE`, `DROP`, and `TRUNCATE`?
**Short viva answer:** `DELETE` (DML) removes filtered rows, fires triggers, and can be rolled back; `TRUNCATE` (DDL) rapidly empties all rows and resets storage/identity; `DROP` (DDL) destroys both data and the table definition.  
**HeatShield example:** `Profile.jsx` uses `DELETE FROM heat_readings WHERE id = ...` to remove one pending row; `schema.sql` uses `DROP TABLE IF EXISTS ...` before cleanly recreating `heatshield_db`.

---

### Q121. How would you optimize date-range queries on 150,000+ rows?
**Short viva answer:** Keep indexed `observation_date` bare on the LHS (`WHERE observation_date BETWEEN '2024-04-01' AND '2024-05-31'`), avoid wrapping columns in functions like `YEAR(observation_date) = 2024`, and add composite `(location_id, observation_datetime)` indexes or range partitioning.  
**HeatShield example:** `weather_observations` stores integer `year` and indexed `observation_date` (`idx_weather_date`) specifically so queries avoid non-sargable `EXTRACT(YEAR FROM observation_date)` predicates.

---

### Q122. How do you prevent SQL injection in a real web app?
**Short viva answer:** Always use parameterized queries/prepared statements (never string concatenation), escape wildcard characters in `LIKE` queries, enforce strict input schemas, and apply least-privilege DB roles (`RLS` + column `GRANT`s).  
**HeatShield example:** `@supabase/supabase-js` passes parameters cleanly to PostgREST, `masterDataService.js` escapes `\`, `%`, `_` before `.ilike()`, and `import_dataset.py` uses `pymysql` `%s` bind placeholders.

---

### Q123. How would you design a time-series database for 100 million records?
**Short viva answer:** Use PostgreSQL declarative **range partitioning** (monthly/yearly child tables) or **TimescaleDB hypertables**, **BRIN indexes** on append-only timestamps, retention/compression policies for old partitions, and continuous materialized aggregates.  
**HeatShield example:** Partitioning `weather_observations` by `year` (`2021`..`2025`) lets queries with `WHERE year = 2024` perform **partition pruning**, scanning only 20% of disk pages.

---

### Q124. How do you maintain consistency across multiple related tables?
**Short viva answer:** Wrap multi-table inserts/updates in an explicit **ACID transaction (`BEGIN ... COMMIT`)**, enforce `FOREIGN KEY` and `CHECK` constraints, and use triggers for cross-table invariants.  
**HeatShield example:** `purge_my_account_data()` wraps anonymizing `contact_messages` and deleting from 5 tables inside one atomic PL/pgSQL transaction.

---

### Q125. What is a Phantom Read and how do you prevent it?
**Short viva answer:** A Phantom Read occurs when a transaction re-runs a `WHERE` range query and sees brand-new rows inserted & committed by another transaction. Prevent it with `SERIALIZABLE` isolation (or Next-Key locking in MySQL `REPEATABLE READ`).  
**HeatShield example:** Re-running `SELECT COUNT(*) FROM heat_readings WHERE status = 'pending'` inside one `READ COMMITTED` transaction can return a higher count if another user submits a reading concurrently.

---

### Q126. What is a Correlated Subquery and when is it slow?
**Short viva answer:** A correlated subquery references an outer-query column and conceptually re-evaluates once per outer row; it becomes slow if the inner lookup lacks an index on the correlated column.  
**HeatShield example:** In Query 22 (`WHERE EXISTS (SELECT 1 FROM weather_observations w WHERE w.location_id = l.location_id AND w.air_temperature_c >= 44.0)`), `idx_weather_loc_time` keeps it fast by indexing `w.location_id`.

---

### Q127. How would you recover accidentally deleted records?
**Short viva answer:** If still uncommitted in the same session, run `ROLLBACK`. If already committed, restore from the latest `pg_dump`/`mysqldump` snapshot and replay **Write-Ahead Logs (WAL) / binary logs** via **Point-in-Time Recovery (PITR)** up to the second before the accidental `DELETE`.  
**HeatShield example:** Because our 150,000-row research dataset is also backed by immutable CSVs and idempotent loaders (`importMasterDataset.js`), `heatshield_master` can be deterministically reconstructed anytime.

---

### Q128. Why can `NOT IN (subquery)` silently return 0 rows even when matches exist?
**Short viva answer:** Because `x NOT IN (1, 2, NULL)` expands to `x <> 1 AND x <> 2 AND x <> NULL`, and `x <> NULL` evaluates to `UNKNOWN`, collapsing the entire `AND` expression to `UNKNOWN`!  
**HeatShield example:** Querying `WHERE location_id NOT IN (SELECT station_id FROM public.heat_readings)` would return 0 rows if any `heat_readings.station_id` is `NULL`! Always filter `WHERE station_id IS NOT NULL` or use `NOT EXISTS`.

---

### Q129. What is the difference between `COUNT(*)`, `COUNT(column)`, and `COUNT(DISTINCT column)`?
**Short viva answer:** `COUNT(*)` counts all rows including `NULL`s; `COUNT(column)` counts only non-`NULL` values in that column; `COUNT(DISTINCT column)` counts unique non-`NULL` values.  
**HeatShield example:** On `locations`, `COUNT(*)` = `100`, `COUNT(cooling_infrastructure_type)` = `44` (since 56 are `NULL` in `schema.sql`), and `COUNT(DISTINCT zone_type)` = `9`.

---

### Q130. What is the difference between `CHAR(n)`, `VARCHAR(n)`, and `TEXT`?
**Short viva answer:** `CHAR(n)` is fixed-length right-padded; `VARCHAR(n)` is variable-length up to `n` characters; `TEXT` stores variable-length strings without a short inline cap (with length enforced via `CHECK` in PostgreSQL).  
**HeatShield example:** `heatshield_db` uses `VARCHAR(20)` for `location_id`, whereas Supabase `heat_readings` uses PostgreSQL `TEXT` paired with explicit `CHECK (length(notes) <= 2000)` (in PostgreSQL, `VARCHAR(n)` and `TEXT` share the same underlying storage engine).

---

### Q131. Why did `20261201000001_security_hardening.sql` use `NOT VALID` on new `ALTER TABLE ... ADD CONSTRAINT ... CHECK (...)`?
**Short viva answer:** Adding a constraint with `NOT VALID` in PostgreSQL skips taking an `ACCESS EXCLUSIVE` full-table validation scan lock on existing rows while immediately enforcing the check on all **new `INSERT`/`UPDATE` writes**—allowing zero-downtime production migrations!  
**HeatShield example:** `check_profiles_avatar_url_https` and `check_heat_readings_heat_index_bounds` use `NOT VALID` so legacy rows never block migration deployment while every new submission is strictly validated.

---

# Chapter 15 — Last-Minute Viva Revision

*(For the standalone print-friendly sheet, open [`LAST_MINUTE_REVISION.md`](./LAST_MINUTE_REVISION.md).)*

## 1. 50 Most Important One-Line Q&As

1. **Project Name & Title:** HeatShield — Urban Heat Exposure Analysis and Cooling Intelligence Platform (Solapur, Maharashtra).
2. **Master CSV:** `Heat Shield Master Dataset(2).csv` — 150,000 rows, 57 columns, 62.95 MB, 2021–2025.
3. **Simulation Disclosure:** 100% synthetic academic simulation (`is_synthetic = True`); live readings live separately in `public.heat_readings`.
4. **Databases Used:** MySQL 8.0+/9.x & PostgreSQL 14+ (`heatshield_db`), plus Supabase Cloud PostgreSQL 14+ (live app).
5. **Your Role:** Bhavin Shankur (`SCFU425014`), Team Leader (TF-141), Backend & DBMS Lead.
6. **DBMS vs. EDADV vs. FSD-1:** DBMS = schema/storage/SQL/RLS; EDADV = Python stats/visuals; FSD-1 = React UI/maps/auth.
7. **6 Tables in `heatshield_db`:** `locations` (100), `land_cover` (100), `weather_observations` (150k), `surface_observations` (150k), `heat_assessments` (150k), `interventions` (150k).
8. **7 Tables in Supabase `public`:** `profiles`, `user_settings`, `heat_readings`, `saved_analyses`, `contact_messages`, `security_audit_logs`, `heatshield_master`.
9. **Primary Keys (`heatshield_db`):** `location_id` (`locations`, `land_cover`); `record_id` (all 4 fact tables).
10. **Alternate Keys (`heatshield_db`):** `location_name` (`locations`), `(location_id, observation_datetime)` (`weather_observations`).
11. **1:1 Relationships:** `locations`—`land_cover`; `weather_observations`—`surface_observations`/`heat_assessments`/`interventions`.
12. **1:N Relationships:** `locations`—all 4 fact tables (`1:1,500`); `auth.users`—`heat_readings`/`saved_analyses`/`contact_messages`/`security_audit_logs`.
13. **Entity Integrity:** No Primary Key attribute may be `NULL`.
14. **Referential Integrity:** Every non-null FK must match an existing parent PK (`ON DELETE CASCADE` in `heatshield_db`, `ON DELETE SET NULL` on `contact_messages.user_id`).
15. **Superkey vs. Candidate Key:** Candidate key is a *minimal* superkey with no redundant attributes.
16. **PK vs. UNIQUE:** Only 1 PK (never `NULL`); multiple `UNIQUE` allowed (may allow `NULL`).
17. **Natural vs. Surrogate Key:** `(location_id, observation_datetime)` is natural; `record_id` / UUID `id` is surrogate.
18. **Key `CHECK` Example:** `min_air_temperature_c <= air_temperature_c <= max_air_temperature_c` and `ndvi BETWEEN -1.0 AND 1.0`.
19. **Functional Dependency:** $X \rightarrow Y$ means $X$ uniquely determines $Y$ (e.g., `location_id -> latitude, longitude`).
20. **Partial Dependency:** Depends on proper subset of composite key (`location_id -> latitude` inside `(location_id, observation_datetime)`).
21. **Transitive Dependency:** Non-key determines non-key (`record_id -> location_id -> surface_albedo` or `month -> season`).
22. **Insertion Anomaly:** Cannot add a new station in flat CSV without fake temperature readings.
23. **Update Anomaly:** Updating one station's population density in flat CSV requires editing 1,500 rows.
24. **Deletion Anomaly:** Deleting a station's weather history in flat CSV erases the station itself.
25. **1NF:** Atomic values, no repeating groups, unique PK (already satisfied by CSV).
26. **2NF:** 1NF + no partial dependencies (`locations` extracted).
27. **3NF:** 2NF + no transitive dependencies (`land_cover` + 4 domain fact tables).
28. **BCNF Status:** `locations`, `land_cover`, `interventions` in BCNF; `weather_observations`, `surface_observations`, `heat_assessments` keep intentional materialized columns (`year/month/season`, `vulnerable_population_index`) for fast querying.
29. **Lossless Decomposition:** Guaranteed because every split retains parent PK (`location_id` or `record_id`).
30. **Why 1NF `heatshield_master` in Supabase?** Fast zero-join PostgREST pagination & filtering in `ExploreData.jsx`.
31. **SQL Categories:** DDL (`CREATE/ALTER/DROP/TRUNCATE`), DML (`INSERT/UPDATE/DELETE`), DQL (`SELECT`), DCL (`GRANT/REVOKE`), TCL (`BEGIN/COMMIT/ROLLBACK/SAVEPOINT`).
32. **`WHERE` vs. `HAVING`:** `WHERE` filters rows before `GROUP BY`; `HAVING` filters groups after `GROUP BY`.
33. **`UNION` vs. `UNION ALL`:** `UNION` deduplicates (slower); `UNION ALL` keeps all rows (faster).
34. **`DELETE` vs. `TRUNCATE` vs. `DROP`:** Row DML (rollbackable) vs. fast DDL empty vs. destroy table & schema.
35. **`NULL = NULL`:** Evaluates to `UNKNOWN` (use `IS NULL`).
36. **Correlated Subquery:** Inner query references outer column (e.g., `EXISTS` per station).
37. **`NOT EXISTS` vs. `NOT IN`:** `NOT EXISTS` handles `NULL`s safely; `NOT IN` fails if subquery yields any `NULL`.
38. **Frontend Connectivity:** React uses `@supabase/supabase-js` over HTTPS (PostgREST + GoTrue Auth + Edge Functions), no ORM.
39. **Why Prefix Search in `ExploreData.jsx`?** Leading-wildcard `ILIKE` timed out (`57014`); prefix `SOL-LOC-` / `HS-` uses B-tree indexes.
40. **RLS:** Row Level Security enforces `auth.uid() = user_id` inside PostgreSQL.
41. **Column-Level `GRANT`s:** Block clients from modifying `profiles.role` or `created_at`/`updated_at`.
42. **Trigger `trg_heat_readings_guard`:** Requires verified email, caps 20 readings/hr/user, locks `status='pending'`, writes audit log.
43. **Edge Functions:** `submit-contact` (Turnstile + `service_role` insert) and `delete-account` (`auth.admin.deleteUser`).
44. **SQL Injection Defense:** Parameterized PostgREST queries, escaped wildcards, `pymysql` `%s` bind parameters.
45. **ACID:** Atomicity, Consistency, Isolation, Durability.
46. **Concurrency Anomalies:** Dirty Read, Non-Repeatable Read, Phantom Read.
47. **Deadlock:** Cyclic lock wait broken by RDBMS victim rollback.
48. **B+ Tree vs. Hash Index:** B+ Tree supports range queries (`BETWEEN`, `ORDER BY`); Hash only supports `=`.
49. **View in HeatShield:** `v_heat_health_dashboard` (5-table virtual join in `queries.sql`).
50. **Scaling to 10M+ Rows:** Date range partitioning (`observation_date`), BRIN/covering indexes, materialized views, keyset pagination.

## 2. 25 Essential SQL Queries Summary
*(All 25 queries with line-by-line explanations are in Chapter 8 and [`SQL_PRACTICAL_QUESTION_BANK.md`](./SQL_PRACTICAL_QUESTION_BANK.md).)*
- **Basic & Filters:** `SELECT * FROM locations LIMIT 10;`, `SELECT DISTINCT zone_type FROM locations;`, `WHERE air_temperature_c >= 44.0`, `WHERE observation_date BETWEEN '2024-04-01' AND '2024-05-31'`, `WHERE zone_type IN ('Commercial','Industrial')`, `WHERE location_name LIKE '%Nagar%' AND cooling_infrastructure_type IS NULL`.
- **Aggregates & Grouping:** `COUNT(*)`, `MIN/MAX/AVG(air_temperature_c)`, `GROUP BY season`, `GROUP BY l.zone_type HAVING AVG(h.urban_heat_island_intensity_c) > 3.0`, `GROUP BY year, month, season`.
- **Joins & Subqueries:** 5-table join (`weather_observations` + `locations` + `surface_observations` + `heat_assessments` + `interventions`), `LEFT JOIN ... WHERE w.record_id IS NULL`, scalar `AVG` exceedance, `EXISTS` heatwave stations, `DENSE_RANK() OVER (PARTITION BY zone_type ...)`.
- **CRUD & Audit:** `INSERT INTO public.heat_readings ...`, `UPDATE locations ... WHERE location_id = 'SOL-LOC-001'`, `DELETE FROM public.heat_readings WHERE id = ... AND status = 'pending'`, duplicate check `GROUP BY location_id, observation_datetime HAVING COUNT(*) > 1`.

## 3. Dataset Statistics Quick Sheet
- **Rows:** `150,000` | **Columns:** `57` | **Size:** `62.95 MB` (`66,009,030` bytes)
- **Stations:** `100` (`1,500` rows each) | **Zones:** `9` | **Date Span:** `2021-01-01` to `2025-12-31`
- **Air Temp:** Min `19.35°C`, Mean `34.285°C`, Max `46.81°C`
- **LST:** Min `17.06°C`, Mean `35.892°C`, Max `55.35°C`
- **Humidity:** Min `14.8%`, Mean `48.55%`, Max `98.0%`
- **NDVI:** Min `-0.120`, Mean `0.087`, Max `0.764` (`r = -0.307` vs LST)
- **NDBI:** Min `-0.364`, Mean `0.411`, Max `0.650` (`r = +0.369` vs LST)
- **Risk Distribution:** `Moderate` (`77,145`), `High` (`37,548`), `Low` (`21,737`), `Very High` (`13,570`)

## 4. Top 20 Probable Viva Questions & Top 5 Difficult Questions
*(See [`LAST_MINUTE_REVISION.md`](./LAST_MINUTE_REVISION.md) Sections 8 and 9 for the full rapid checklist and 5 winning hard-question scripts.)*
