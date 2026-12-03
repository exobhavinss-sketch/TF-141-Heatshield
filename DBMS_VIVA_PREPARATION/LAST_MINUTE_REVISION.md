# HeatShield — Last-Minute DBMS Viva Revision Sheet (30–45 Min)

**Candidate:** Bhavin Shankur (`SCFU425014`) — Team Leader, Backend & DBMS Lead (Team TF-141)  
**Project:** HeatShield — Urban Heat Exposure Analysis and Cooling Intelligence Platform (Solapur, Maharashtra)

---

## 1. Key Project Facts at a Glance

- **Master Dataset:** `Heat Shield Master Dataset(2).csv` — **150,000 rows × 57 columns**, **62.95 MB** (`66,009,030` bytes), covering **2021-01-01 to 2025-12-31** across **100 Solapur locations** (1,500 rows/location) and **9 urban zone types**.
- **Provenance:** Computationally simulated synthetic academic dataset (`is_synthetic = True` for all 150,000 rows); not official IMD live readings.
- **Two Database Implementations in Repo:**
  1. **`heatshield_db` (Academic Normalized Schema — MySQL 8.0+/9.x & PostgreSQL 14+):** 6 normalized tables (`locations`, `land_cover`, `weather_observations`, `surface_observations`, `heat_assessments`, `interventions`) + 1 staging table (`heatshield_master`).
  2. **Supabase Cloud PostgreSQL 14+ (Live Web App Backend):** 7 `public` tables (`profiles`, `user_settings`, `heat_readings`, `saved_analyses`, `contact_messages`, `security_audit_logs`, `heatshield_master`), RLS, column grants, triggers, 2 RPCs, and 2 Deno Edge Functions (`submit-contact`, `delete-account`).

---

## 2. All Actual Table Names, Primary Keys & Foreign Keys

### Academic `heatshield_db` (6 Normalized Tables)
1. **`locations`** (100 rows) — **PK:** `location_id` | **UK:** `location_name` | **FK:** None
2. **`land_cover`** (100 rows) — **PK:** `location_id` | **FK:** `location_id` → `locations(location_id)`
3. **`weather_observations`** (150,000 rows) — **PK:** `record_id` | **UK:** `(location_id, observation_datetime)` | **FK:** `location_id` → `locations(location_id)`
4. **`surface_observations`** (150,000 rows) — **PK:** `record_id` | **FK:** `record_id` → `weather_observations(record_id)`, `location_id` → `locations(location_id)`
5. **`heat_assessments`** (150,000 rows) — **PK:** `record_id` | **FK:** `record_id` → `weather_observations(record_id)`, `location_id` → `locations(location_id)`
6. **`interventions`** (150,000 rows) — **PK:** `record_id` | **FK:** `record_id` → `weather_observations(record_id)`, `location_id` → `locations(location_id)`

### Live Supabase `public` Schema (7 Tables)
1. **`profiles`** — **PK & FK:** `id` → `auth.users(id)`
2. **`user_settings`** — **PK & FK:** `user_id` → `auth.users(id)`
3. **`heat_readings`** — **PK:** `id` | **FK:** `user_id` → `auth.users(id)`
4. **`saved_analyses`** — **PK:** `id` | **FK:** `user_id` → `auth.users(id)`
5. **`contact_messages`** — **PK:** `id` | **FK:** `user_id` → `auth.users(id)` (`ON DELETE SET NULL`)
6. **`security_audit_logs`** — **PK:** `id` | **FK:** `user_id` → `auth.users(id)`
7. **`heatshield_master`** — **PK:** `record_id` | **FK:** None (flat 58-column read-only research corpus)

---

## 3. ER Diagram Summary
- `locations` **1 : 1** `land_cover` (shared PK/FK `location_id`).
- `locations` **1 : N** `weather_observations` (100 stations → 150,000 observations, 1,500 per station).
- `weather_observations` **1 : 1** `surface_observations`, `heat_assessments`, and `interventions` (shared PK/FK `record_id`, plus `location_id` FK to `locations`).
- All FKs use `ON DELETE CASCADE` in `heatshield_db` (except `contact_messages.user_id` in Supabase which uses `ON DELETE SET NULL`).

---

## 4. 1NF vs. 2NF vs. 3NF vs. BCNF (Quick Table)

| Normal Form | Rule | HeatShield Example / Action |
|---|---|---|
| **1NF** | Atomic values, no repeating groups, unique PK | Master CSV already satisfies 1NF (`heatshield_master`). |
| **2NF** | In 1NF + no partial dependency on composite key | `location_id` → `latitude, longitude, population_density` violated composite key `(location_id, observation_datetime)`. Extracted `locations`. |
| **3NF** | In 2NF + no transitive dependency (non-key → non-key) | `record_id → location_id → land_cover baseline` extracted into `land_cover`; split 4 fact domains. |
| **BCNF** | Every determinant of non-trivial FD is a superkey | `locations`, `land_cover`, `interventions` satisfy BCNF for domain FDs; `weather_observations` (`month -> season`, `date -> y/m/d`), `surface_observations` (static snapshot cols), and `heat_assessments` (`location_id -> vulnerable_population_index`) retain intentional materialized columns for query speed. |

---

## 5. Complete Frontend → Backend → Database Flow (30-Second Pitch)
`React SPA (Vite)` → `@supabase/supabase-js` (HTTPS + JWT + Publishable Key) → `Supabase PostgREST / GoTrue Auth / Edge Functions` → `PostgreSQL 14+ (RLS + Column Grants + PL/pgSQL Triggers)` → `JSON Response` → `React UI State`.

---

## 6. 50 Rapid-Fire One-Line Q&As

1. **What is HeatShield?** An urban heat exposure analysis and cooling intelligence platform focused on Solapur, Maharashtra.
2. **What is the dataset size?** 150,000 rows, 57 columns, 62.95 MB, covering 2021–2025.
3. **How many monitoring locations are modeled?** 100 locations across 9 urban zone types (`1,500` rows each).
4. **Is the data real IMD telemetry?** No, it is computationally simulated synthetic academic data (`is_synthetic = True`).
5. **Which DBMS engines are used?** Supabase Cloud PostgreSQL 14+ (live app) and MySQL 8.0+/9.x InnoDB + PostgreSQL 14+ (`heatshield_db` normalized schema).
6. **What is the difference between DBMS, EDADV, and FSD-1?** DBMS designs/stores/secures structured data; EDADV performs statistical analysis and visualization; FSD-1 delivers the interactive React web UI and API integration.
7. **What is your individual role?** Team Leader (TF-141), Backend & DBMS Lead: schemas, migrations, RLS, indexes, ETL batch importers, and normalization.
8. **What does one row in the master CSV represent?** One timestamped environmental, surface, risk, and cooling-intervention observation at one Solapur location.
9. **What is the primary key of `locations`?** `location_id` (e.g., `SOL-LOC-001`).
10. **What is the alternate key of `locations`?** `location_name` (enforced via `UNIQUE`).
11. **What is the primary key of `weather_observations`?** `record_id` (e.g., `HS-2021-0000001`).
12. **What is the natural candidate key of `weather_observations`?** `(location_id, observation_datetime)`.
13. **Why is `land_cover` 1:1 with `locations`?** `land_cover.location_id` is both its Primary Key and Foreign Key to `locations`.
14. **Why split `weather_observations` and `surface_observations`?** Vertical domain partitioning separates atmospheric station metrics from satellite remote-sensing metrics (`LST`, `NDVI`, `NDBI`).
15. **What is NDVI?** Normalized Difference Vegetation Index (`-1` to `+1`), measuring vegetation greenness (correlates negatively with LST: `r = -0.307`).
16. **What is NDBI?** Normalized Difference Built-Up Index (`-1` to `+1`), measuring built-up density (correlates positively with LST: `r = +0.369`).
17. **What is LST?** Land Surface Temperature (radiative skin temperature of the ground surface, mean `35.89°C` vs. air temp mean `34.28°C`).
18. **What is a superkey?** Any attribute set that uniquely identifies a row (e.g., `{record_id, air_temperature_c}`).
19. **What is a candidate key?** A minimal superkey with no redundant attributes (e.g., `record_id` or `(location_id, observation_datetime)`).
20. **Primary Key vs. Unique Key?** Only one PK per table and never `NULL`; multiple Unique Keys allowed and may permit `NULL` unless marked `NOT NULL`.
21. **Natural Key vs. Surrogate Key?** `(location_id, observation_datetime)` is natural (domain meaning); `record_id` (`HS-2021-0000001`) or UUID `id` is surrogate (system identifier).
22. **What is Referential Integrity?** Every non-null FK value must match an existing PK in the referenced parent table.
23. **What is Entity Integrity?** No primary key column can contain `NULL`.
24. **Give a `CHECK` constraint example in HeatShield.** `CHECK (min_air_temperature_c <= air_temperature_c AND air_temperature_c <= max_air_temperature_c)`.
25. **What is a functional dependency?** $X \rightarrow Y$ means each value of $X$ uniquely determines one value of $Y$ (e.g., `location_id -> latitude, longitude`).
26. **Give a partial dependency example.** In the flat table, `location_id -> latitude` depends on only part of candidate key `(location_id, observation_datetime)`.
27. **Give a transitive dependency example.** `record_id -> location_id -> vulnerable_population_index` or `observation_datetime -> month -> season`.
28. **What is an insertion anomaly?** In the flat CSV, you cannot add a new station without inserting fake temperature readings.
29. **What is an update anomaly?** Updating one station's population density in the flat table requires editing 1,500 rows.
30. **What is a deletion anomaly?** Deleting all weather readings for a station in the flat table erases the station's coordinates and metadata.
31. **What is lossless decomposition?** Joining decomposed tables back on shared keys (`location_id`, `record_id`) restores the exact 150,000 rows without spurious tuples.
32. **Why keep `public.heatshield_master` denormalized in Supabase?** To allow fast single-table PostgREST pagination and filtering on 150,000 rows without expensive joins.
33. **What is `WHERE` vs. `HAVING`?** `WHERE` filters raw rows before grouping; `HAVING` filters aggregated groups after `GROUP BY`.
34. **What is `UNION` vs. `UNION ALL`?** `UNION` removes duplicates (slower sort/distinct); `UNION ALL` keeps all rows (faster).
35. **What is `DELETE` vs. `TRUNCATE` vs. `DROP`?** `DELETE` is DML (row-by-row, rollbackable, fires triggers); `TRUNCATE` is DDL (removes all rows fast, resets table storage); `DROP` removes table data and schema definition.
36. **What is a correlated subquery?** An inner query referencing a column from the outer query (e.g., `WHERE EXISTS (SELECT 1 FROM weather_observations w WHERE w.location_id = l.location_id ...)`).
37. **What are ACID properties?** Atomicity, Consistency, Isolation, Durability.
38. **How does HeatShield prevent SQL injection?** PostgREST / `@supabase/supabase-js` and `pymysql` (`%s` placeholders) use parameterized queries—never string concatenation.
39. **What is Row Level Security (RLS)?** PostgreSQL row-level authorization policies enforcing `auth.uid() = user_id` inside the database engine.
40. **Why use column-level `GRANT` on `profiles`?** To stop authenticated clients from overwriting `role`, `created_at`, or `updated_at`.
41. **What does `trg_heat_readings_guard` do?** Verifies confirmed email, caps submissions at 20/hour/user, locks `status = 'pending'`, and writes to `security_audit_logs`.
42. **What does `ON DELETE CASCADE` do in `heatshield_db`?** Deleting a station in `locations` automatically deletes its dependent `land_cover`, `weather_observations`, `surface_observations`, `heat_assessments`, and `interventions` rows.
43. **Why `ON DELETE SET NULL` on `contact_messages`?** Preserves received research inquiries while anonymizing `user_id` if a user deletes their account.
44. **What is a B-Tree index?** Balanced tree index used in MySQL InnoDB and PostgreSQL for fast equality (`=`) and range (`BETWEEN`, `>=`) lookups.
45. **Why can too many indexes hurt?** Every `INSERT`/`UPDATE`/`DELETE` must update every index on that table, slowing writes and consuming RAM/disk.
46. **What is a View in HeatShield?** A virtual saved query like `v_heat_health_dashboard` joining all 5 tables for dashboard consumption.
47. **What happens if Supabase is offline?** `ExploreData.jsx` shows an honest error with retry; `Dashboard.jsx` and `IndiaHeatMap.jsx` serve precomputed `edadvSummary.json` clearly labeled as synthetic research summaries.
48. **Does HeatShield use an ORM?** No; the React frontend uses `@supabase/supabase-js` (PostgREST client), and Python scripts use `pymysql` / `duckdb`.
49. **What is a phantom read?** When a transaction re-runs a range query and sees new rows inserted and committed by another concurrent transaction.
50. **What is a deadlock?** Two transactions each holding a lock the other needs, waiting indefinitely until the DBMS aborts one victim transaction.

---

## 7. 25 Must-Know SQL Snippets

1. `SELECT * FROM locations ORDER BY location_id LIMIT 10;`
2. `SELECT location_id, location_name, population_density_per_km2 FROM locations;`
3. `SELECT COUNT(*) FROM weather_observations;`
4. `SELECT MIN(air_temperature_c), MAX(air_temperature_c), ROUND(AVG(air_temperature_c), 2) FROM weather_observations;`
5. `SELECT * FROM weather_observations WHERE air_temperature_c >= 44.0;`
6. `SELECT DISTINCT zone_type FROM locations ORDER BY zone_type;`
7. `SELECT season, ROUND(AVG(air_temperature_c), 2) FROM weather_observations GROUP BY season;`
8. `SELECT l.zone_type, ROUND(AVG(h.urban_heat_island_intensity_c), 2) AS avg_uhi FROM locations l JOIN heat_assessments h ON l.location_id = h.location_id GROUP BY l.zone_type HAVING AVG(h.urban_heat_island_intensity_c) > 3.0;`
9. `SELECT l.location_name, s.land_surface_temperature_c FROM locations l JOIN surface_observations s ON l.location_id = s.location_id ORDER BY s.land_surface_temperature_c DESC LIMIT 10;`
10. `SELECT l.location_id FROM locations l LEFT JOIN weather_observations w ON l.location_id = w.location_id WHERE w.record_id IS NULL;`
11. `SELECT location_id, observation_datetime, COUNT(*) FROM weather_observations GROUP BY location_id, observation_datetime HAVING COUNT(*) > 1;`
12. `UPDATE locations SET population_density_per_km2 = 20100 WHERE location_id = 'SOL-LOC-001';`
13. `DELETE FROM public.heat_readings WHERE id = '...' AND status = 'pending';`
14. `INSERT INTO public.heat_readings (user_id, temperature_c, humidity_percent, latitude, longitude, station_id, status) VALUES (auth.uid(), 38.5, 34.0, 17.6599, 75.9064, 'ST-014', 'pending');`
15. `SELECT * FROM weather_observations WHERE observation_date BETWEEN '2024-05-01' AND '2024-05-31';`
16. `SELECT * FROM locations WHERE zone_type IN ('Commercial', 'Industrial');`
17. `SELECT * FROM locations WHERE location_name LIKE '%Nagar%';`
18. `SELECT * FROM locations WHERE cooling_infrastructure_type IS NULL;`
19. `SELECT record_id, air_temperature_c FROM weather_observations WHERE air_temperature_c > (SELECT AVG(air_temperature_c) FROM weather_observations);`
20. `SELECT l.location_name FROM locations l WHERE EXISTS (SELECT 1 FROM weather_observations w WHERE w.location_id = l.location_id AND w.air_temperature_c >= 44.0);`
21. `SELECT l.location_name, ROUND(AVG(s.land_surface_temperature_c), 2) AS avg_lst FROM locations l JOIN surface_observations s ON l.location_id = s.location_id GROUP BY l.location_id, l.location_name ORDER BY avg_lst DESC LIMIT 1;`
22. `SELECT year, month, ROUND(AVG(air_temperature_c), 2) FROM weather_observations GROUP BY year, month ORDER BY year, month;`
23. `SELECT l.location_name, w.air_temperature_c, s.land_surface_temperature_c, i.cooling_priority_score FROM weather_observations w JOIN locations l ON w.location_id = l.location_id JOIN surface_observations s ON w.record_id = s.record_id JOIN interventions i ON w.record_id = i.record_id LIMIT 10;`
24. `SELECT location_id, zone_type, DENSE_RANK() OVER (PARTITION BY zone_type ORDER BY vulnerable_population_index DESC) AS rnk FROM locations;`
25. `EXPLAIN ANALYZE SELECT * FROM weather_observations WHERE observation_date = '2024-05-15';`

---

## 8. Top 20 Most Likely Viva Questions (Checklist)
1. Explain HeatShield's complete database architecture (both `heatshield_db` and Supabase).
2. Why did you use both a 6-table normalized schema and a flat `heatshield_master` table?
3. Walk through UNF → 1NF → 2NF → 3NF → BCNF on your dataset.
4. Is `heatshield_db` strictly in BCNF? (Mention materialized `year/month/season` and `vulnerable_population_index`!)
5. Explain all primary keys, alternate keys, and foreign keys across your 6 tables.
6. Prove `(location_id, observation_datetime)` is a candidate key using attribute closure.
7. Explain the insertion, update, and deletion anomalies in the raw CSV.
8. Explain the ER diagram cardinalities (why 1:1 for `land_cover` vs 1:N for `weather_observations`?).
9. What happens when a user clicks Submit on `/submit-reading`?
10. How do RLS and `trg_heat_readings_guard` protect `public.heat_readings`?
11. How do you prevent SQL injection?
12. Why did `ExploreData.jsx` switch search to prefix matching (`SOL-LOC-`, `HS-`) instead of multi-column `ILIKE`?
13. Difference between `WHERE` and `HAVING` with a HeatShield query.
14. Explain `INNER JOIN` vs. `LEFT JOIN` using `locations` and `land_cover` / `weather_observations`.
15. Write a query to find the hottest location in Solapur.
16. Write a query to find monthly averages and extreme heat counts.
17. How do `COMMIT`, `ROLLBACK`, and ACID apply when inserting an observation across 4 tables?
18. What indexes exist on `weather_observations` and `heatshield_master`, and why?
19. How would you scale HeatShield to 10 million or 100 million records? (Time-range partitioning on `observation_date`, covering indexes, materialized views).
20. What was your exact individual contribution as Team Leader & DBMS Lead?

---

## 9. Five High-Difficulty Questions & Winning Answers

1. **Q: Is `weather_observations` strictly in BCNF if `month -> season` and `observation_date -> {year, month, day}` hold?**
   - **A:** Strictly theoretically, no—because `month` and `observation_date` are non-superkey determinants. In `heatshield_db`, `year`, `month`, `day`, and `season` are **intentionally materialized** for B-tree indexing and fast seasonal aggregation without runtime `EXTRACT()`. Moving them to a `calendar_dates(observation_date PK, year, month, day, season)` dimension achieves pure theoretical BCNF.
2. **Q: Why does `heat_assessments` have `record_id` as both PK and FK, AND also `location_id` as FK?**
   - **A:** `record_id` enforces the strict 1:1 link to `weather_observations`, while `location_id` allows direct spatial joins (`locations JOIN heat_assessments`) without forcing a 3-way join through `weather_observations`.
3. **Q: Why does `ExploreData.jsx` prohibit arbitrary substring `ILIKE '%text%'` search on `heatshield_master`?**
   - **A:** Leading-wildcard `ILIKE '%...%'` forces a sequential full-table scan over 150,000 wide rows, causing statement timeouts (`57014`). Restricting search to prefix `ILIKE 'SOL-LOC-%'` or `'HS-%'` lets PostgreSQL use B-tree indexes (`idx_master_loc_id` / PK), and omits expensive exact `COUNT(*)` during search pagination (`masterDataService.js`).
4. **Q: Why does `heat_readings` NOT have a foreign key to `heatshield_master` or `locations`?**
   - **A:** In Supabase, `heat_readings` stores crowdsourced/field citizen-scientist telemetry with free GPS coordinates (`latitude`, `longitude`) and optional `station_id` labels (`ST-014`, etc.) that are not constrained to the 100 synthetic `SOL-LOC-*` simulation IDs, keeping live user data strictly isolated from synthetic research records.
5. **Q: Why does `20261201000001_security_hardening.sql` use both RLS policies AND column-level `GRANT`s AND `BEFORE INSERT` triggers?**
   - **A:** RLS controls *which rows* a user can access (`auth.uid() = user_id`), column-level `GRANT`s control *which columns* they can touch (blocking `role` or `created_at` tampering), and `BEFORE INSERT` triggers enforce *cross-table / temporal business rules* (confirmed email check, 20/hour rate limit, audit logging) that plain `CHECK` constraints cannot express.
