# HeatShield — SQL Practical Question Bank & Command Reference

**Project:** HeatShield — Urban Heat Exposure Analysis and Cooling Intelligence Platform  
**Team:** TF-141 | **Institution:** MIT Vishwaprayag University (MIT-VPU), Solapur  
**Author:** Bhavin Shankur (`SCFU425014`)  
**Target Dialects:** MySQL 8.0+/9.x (`heatshield_db`) & PostgreSQL 14+ (`heatshield_db` / Supabase `public` schema)

---

## 1. SQL Command Categories Overview

```mermaid
flowchart TD
    SQL["SQL Command Categories"] --> DDL["DDL (Data Definition Language)\nCREATE, ALTER, DROP, TRUNCATE"]
    SQL --> DML["DML (Data Manipulation Language)\nINSERT, UPDATE, DELETE"]
    SQL --> DQL["DQL (Data Query Language)\nSELECT, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT"]
    SQL --> DCL["DCL (Data Control Language)\nGRANT, REVOKE"]
    SQL --> TCL["TCL (Transaction Control Language)\nBEGIN/START TRANSACTION, COMMIT, ROLLBACK, SAVEPOINT"]
```

| Category | Purpose | HeatShield Actual Usage Example |
|---|---|---|
| **DDL** | Defines/modifies database objects (tables, indexes, constraints) | `CREATE TABLE locations (...)`, `ALTER TABLE public.profiles ADD CONSTRAINT ...`, `CREATE INDEX idx_weather_date ...` |
| **DML** | Inserts, modifies, or removes data rows | `INSERT INTO locations ... SELECT DISTINCT ... FROM heatshield_master`, `UPDATE public.profiles SET full_name = ...`, `DELETE FROM public.heat_readings WHERE id = ...` |
| **DQL** | Retrieves and aggregates records | `SELECT record_id, air_temperature_c FROM weather_observations WHERE season = 'Summer'` |
| **DCL** | Controls user/role privileges | `REVOKE ALL ON TABLE public.security_audit_logs FROM anon, authenticated; GRANT SELECT ON public.heatshield_master TO anon, authenticated;` |
| **TCL** | Controls transaction boundaries and ACID atomicity | `BEGIN; ... COMMIT;` in [`20261201000001_security_hardening.sql`](../supabase/migrations/20261201000001_security_hardening.sql) & [`heatshield_schema_postgres.sql`](../Datasets/database/heatshield_schema_postgres.sql) |

---

## 2. 25+ Verified Practical SQL Questions (HeatShield Schema)

All queries below use the **exact table and column names** from [`DBMS Presentation/schema.sql`](../DBMS%20Presentation/schema.sql) (MySQL 8.0+/9.x) and [`Datasets/database/heatshield_schema_postgres.sql`](../Datasets/database/heatshield_schema_postgres.sql) (PostgreSQL 14+).

---

### Q1. Display all records (with safe pagination)
**Viva Question:** Write an SQL query to display records from the `locations` table.
```sql
SELECT *
FROM locations
ORDER BY location_id ASC
LIMIT 10;
```
- **Line-by-line explanation:** `SELECT *` projects all 15 columns of `locations`; `ORDER BY location_id ASC` sorts stations from `SOL-LOC-001` onward; `LIMIT 10` caps output to 10 rows to avoid flooding the terminal.
- **Expected result:** 10 rows × 15 columns (`location_id`, `location_name`, `zone_type`, ..., `vulnerable_population_index`).
- **HeatShield relevance:** Inspects Solapur station inventory.

---

### Q2. Display selected columns
**Viva Question:** Display only station ID, name, zone type, and population density for all stations.
```sql
SELECT location_id, location_name, zone_type, population_density_per_km2
FROM locations
ORDER BY population_density_per_km2 DESC;
```
- **Line-by-line explanation:** Projection selects 4 specific columns instead of `*` (reducing I/O); `ORDER BY ... DESC` ranks the most densely populated wards first.
- **Expected result:** 100 rows × 4 columns sorted from highest density down.
- **HeatShield relevance:** Identifies crowded Solapur wards most exposed to urban heat.

---

### Q3. Count all records across tables
**Viva Question:** Count the total number of weather observations and monitoring stations.
```sql
SELECT COUNT(*) AS total_weather_records,
       COUNT(DISTINCT location_id) AS active_stations
FROM weather_observations;
```
- **Line-by-line explanation:** `COUNT(*)` counts all rows (150,000); `COUNT(DISTINCT location_id)` verifies all 100 stations have observations.
- **Expected result:** Single row: `total_weather_records = 150000`, `active_stations = 100`.
- **HeatShield relevance:** Post-ETL completeness audit.

---

### Q4. Find minimum value
**Viva Question:** Find the lowest recorded air temperature and lowest Land Surface Temperature (LST) in the dataset.
```sql
SELECT MIN(w.air_temperature_c) AS min_air_temp_c,
       MIN(s.land_surface_temperature_c) AS min_lst_c
FROM weather_observations w
JOIN surface_observations s ON w.record_id = s.record_id;
```
- **Line-by-line explanation:** Joins `weather_observations` and `surface_observations` on 1:1 PK/FK `record_id`, applying `MIN()` to each temperature metric.
- **Expected result:** Single row (`min_air_temp_c = 19.35`, `min_lst_c = 17.06`).
- **HeatShield relevance:** Establishes cold-season winter baseline extremes.

---

### Q5. Find maximum value
**Viva Question:** Find the highest air temperature, highest LST, and peak UHI intensity.
```sql
SELECT MAX(w.air_temperature_c) AS max_air_temp_c,
       MAX(s.land_surface_temperature_c) AS max_lst_c,
       MAX(h.urban_heat_island_intensity_c) AS max_uhi_c
FROM weather_observations w
JOIN surface_observations s ON w.record_id = s.record_id
JOIN heat_assessments h ON w.record_id = h.record_id;
```
- **Line-by-line explanation:** 3-way join across fact tables via `record_id`; `MAX()` finds absolute upper bounds.
- **Expected result:** Single row (`max_air_temp_c = 46.81`, `max_lst_c = 55.35`, `max_uhi_c = 9.80`).
- **HeatShield relevance:** Quantifies extreme Solapur summer heatwave severity.

---

### Q6. Find average temperature
**Viva Question:** Calculate the 5-year city-wide average air temperature, LST, and relative humidity.
```sql
SELECT ROUND(AVG(w.air_temperature_c), 2) AS avg_air_temp_c,
       ROUND(AVG(s.land_surface_temperature_c), 2) AS avg_lst_c,
       ROUND(AVG(w.relative_humidity_pct), 2) AS avg_humidity_pct
FROM weather_observations w
JOIN surface_observations s ON w.record_id = s.record_id;
```
- **Line-by-line explanation:** `AVG()` computes arithmetic mean across 150,000 rows; `ROUND(..., 2)` formats to 2 decimal places.
- **Expected result:** Single row (`avg_air_temp_c = 34.28` or `34.29`, `avg_lst_c = 35.89`, `avg_humidity_pct = 48.55`).
- **HeatShield relevance:** Provides Solapur's macro-climatological baseline.

---

### Q7. Find observations above a threshold
**Viva Question:** Retrieve observations where air temperature reached or exceeded 44.0°C.
```sql
SELECT record_id, location_id, observation_datetime, air_temperature_c, relative_humidity_pct
FROM weather_observations
WHERE air_temperature_c >= 44.0
ORDER BY air_temperature_c DESC
LIMIT 20;
```
- **Line-by-line explanation:** `WHERE air_temperature_c >= 44.0` uses index `idx_weather_temp`; `ORDER BY ... DESC` surfaces the most severe heatwave readings.
- **Expected result:** Up to 20 severe heatwave rows.
- **HeatShield relevance:** Pinpoints extreme heatwave events for public health alerts.

---

### Q8. Sort observations
**Viva Question:** List the top 10 observations with the highest Cooling Priority Score in 2024.
```sql
SELECT i.record_id, i.location_id, i.observation_datetime,
       i.cooling_priority_score, i.recommended_intervention
FROM interventions i
JOIN weather_observations w ON i.record_id = w.record_id
WHERE w.year = 2024
ORDER BY i.cooling_priority_score DESC, i.observation_datetime DESC
LIMIT 10;
```
- **Line-by-line explanation:** Filters year `2024` via `weather_observations`, sorts descending by `cooling_priority_score` with deterministic tie-breaker `observation_datetime`.
- **Expected result:** Top 10 priority intervention records for 2024.
- **HeatShield relevance:** Drives municipal budget prioritization.

---

### Q9. Group observations by location
**Viva Question:** Count total observations and extreme heat hours (`>= 42°C`) per location.
```sql
SELECT l.location_id, l.location_name,
       COUNT(w.record_id) AS total_obs,
       SUM(CASE WHEN w.air_temperature_c >= 42.0 THEN 1 ELSE 0 END) AS extreme_heat_count
FROM locations l
JOIN weather_observations w ON l.location_id = w.location_id
GROUP BY l.location_id, l.location_name
ORDER BY extreme_heat_count DESC
LIMIT 10;
```
- **Line-by-line explanation:** Groups 150,000 rows into 100 stations; conditional `SUM(CASE ...)` counts severe temperature exceedances per station.
- **Expected result:** 10 rows ranked by extreme heat frequency.
- **HeatShield relevance:** Identifies stations repeatedly experiencing >= 42°C stress.

---

### Q10. Calculate average temperature by location
**Viva Question:** Compute average air temperature and average LST for each Solapur station.
```sql
SELECT l.location_id, l.location_name, l.zone_type,
       ROUND(AVG(w.air_temperature_c), 2) AS avg_air_temp,
       ROUND(AVG(s.land_surface_temperature_c), 2) AS avg_lst
FROM locations l
JOIN weather_observations w ON l.location_id = w.location_id
JOIN surface_observations s ON w.record_id = s.record_id
GROUP BY l.location_id, l.location_name, l.zone_type
ORDER BY avg_lst DESC;
```
- **Line-by-line explanation:** Joins `locations`, `weather_observations`, and `surface_observations`; groups by non-aggregated location attributes (strict `ONLY_FULL_GROUP_BY` compliant).
- **Expected result:** 100 rows (one summary per station), hottest LST first.
- **HeatShield relevance:** Powers the interactive Solapur Leaflet map station popups.

---

### Q11. Find highest average temperature (Hottest Location / Zone)
**Viva Question:** Find the single monitoring station with the highest 5-year average Land Surface Temperature.
```sql
SELECT l.location_id, l.location_name, l.zone_type,
       ROUND(AVG(s.land_surface_temperature_c), 2) AS avg_lst
FROM locations l
JOIN surface_observations s ON l.location_id = s.location_id
GROUP BY l.location_id, l.location_name, l.zone_type
ORDER BY avg_lst DESC
LIMIT 1;
```
- **Line-by-line explanation:** Aggregates LST per location, orders descending, and takes `LIMIT 1` for the single hottest station.
- **Expected result:** 1 row showing Solapur's hottest station by mean LST.
- **HeatShield relevance:** Identifies the #1 surface heat hotspot in Solapur.

---

### Q12. Join locations and observations
**Viva Question:** Display station name, urban zone, air temperature, and UHI intensity for `2024-05-15`.
```sql
SELECT l.location_name, l.zone_type, w.observation_datetime,
       w.air_temperature_c, h.urban_heat_island_intensity_c, h.heat_risk_category
FROM locations l
INNER JOIN weather_observations w ON l.location_id = w.location_id
INNER JOIN heat_assessments h ON w.record_id = h.record_id
WHERE w.observation_date = '2024-05-15'
ORDER BY w.air_temperature_c DESC;
```
- **Line-by-line explanation:** Combines dimension `locations` with two fact tables via `location_id` and `record_id`, filtering by indexed `observation_date`.
- **Expected result:** All stations' readings on `2024-05-15`.
- **HeatShield relevance:** Cross-domain daily heatwave snapshot.

---

### Q13. Find locations without observations (or without cooling infrastructure)
**Viva Question:** Write a query to find any `locations` that have zero rows in `weather_observations` (orphan check).
```sql
SELECT l.location_id, l.location_name, l.zone_type
FROM locations l
LEFT JOIN weather_observations w ON l.location_id = w.location_id
WHERE w.record_id IS NULL;
```
- **Line-by-line explanation:** `LEFT JOIN` keeps every row of `locations`; `WHERE w.record_id IS NULL` isolates stations with no matching weather rows.
- **Expected result:** 0 rows in the complete 150,000-row dataset (proving 100% station coverage; returns any newly added uninstrumented station).
- **HeatShield relevance:** Data quality check / new-station onboarding audit.

---

### Q14. Find duplicate records
**Viva Question:** Detect if any `(location_id, observation_datetime)` pairs appear more than once in `weather_observations`.
```sql
SELECT location_id, observation_datetime, COUNT(*) AS occurrence_count
FROM weather_observations
GROUP BY location_id, observation_datetime
HAVING COUNT(*) > 1;
```
- **Line-by-line explanation:** Groups by the natural composite candidate key `(location_id, observation_datetime)` and filters groups where count > 1.
- **Expected result:** 0 rows (because `uq_weather_station_time` enforces uniqueness).
- **HeatShield relevance:** Verifies zero duplicate panel timestamps.

---

### Q15. Update a record
**Viva Question:** Update a monitoring station's population density safely inside a transaction.
```sql
START TRANSACTION;
UPDATE locations
SET population_density_per_km2 = 20100
WHERE location_id = 'SOL-LOC-001';
COMMIT;
```
*(In PostgreSQL, use `BEGIN;` instead of `START TRANSACTION;`.)*
- **Line-by-line explanation:** Targets exact Primary Key `SOL-LOC-001`, updating **only 1 row** instead of 1,500 rows (proving 2NF/3NF update-anomaly elimination).
- **Expected result:** 1 row affected.
- **HeatShield relevance:** Demonstrates clean dimensional updates.

---

### Q16. Delete a record
**Viva Question:** Withdraw a user's pending heat reading in Supabase (`public.heat_readings`).
```sql
DELETE FROM public.heat_readings
WHERE id = '00000000-0000-0000-0000-000000000001'
  AND status = 'pending';
```
*(Or in `heatshield_db` inside a rollback-safe demo:)*
```sql
START TRANSACTION;
DELETE FROM weather_observations WHERE record_id = 'HS-2021-0000001';
ROLLBACK;
```
- **Line-by-line explanation:** `WHERE` targets a single PK; note that in `heatshield_db`, `ON DELETE CASCADE` on child tables (`surface_observations`, `heat_assessments`, `interventions`) automatically removes dependent 1:1 records! Always test academic delete demos with `ROLLBACK`.
- **Expected result:** 1 row affected (reverted on `ROLLBACK`).
- **HeatShield relevance:** Matches `Profile.jsx`'s reading withdrawal feature (`status = 'pending'`) and demonstrates cascading referential integrity.

---

### Q17. Insert a new record
**Viva Question:** Insert a new field reading into Supabase `public.heat_readings` (exact columns used by `SubmitReading.jsx`).
```sql
INSERT INTO public.heat_readings (
    user_id, temperature_c, humidity_percent, surface_temp_c, heat_index_c,
    latitude, longitude, station_id, substrate, instrument_spec, notes,
    recorded_at, status
) VALUES (
    auth.uid(), 38.5, 34.0, 44.2, 41.2,
    17.6599, 75.9064, 'ST-014', 'Asphalt',
    'Campbell Scientific CS215-L / Fluke 62 Max+',
    'Observed cooling deficit along Saat Rasta corridor',
    NOW(), 'pending'
);
```
- **Line-by-line explanation:** Inserts an authenticated researcher's field measurement; triggers `trg_heat_readings_guard` to verify confirmed email, enforce 20/hour rate limit, lock `status = 'pending'`, and write an audit log.
- **Expected result:** 1 row inserted with generated UUID `id`.
- **HeatShield relevance:** Exact SQL operation underlying `/submit-reading`.

---

### Q18. Use multiple aggregate functions
**Viva Question:** Summarize NDVI, NDBI, and Land Surface Temperature per `heat_risk_category`.
```sql
SELECT h.heat_risk_category,
       COUNT(*) AS record_count,
       ROUND(AVG(s.land_surface_temperature_c), 2) AS avg_lst,
       ROUND(MIN(s.ndvi), 3) AS min_ndvi,
       ROUND(MAX(s.ndvi), 3) AS max_ndvi,
       ROUND(AVG(s.ndbi), 3) AS avg_ndbi
FROM heat_assessments h
JOIN surface_observations s ON h.record_id = s.record_id
GROUP BY h.heat_risk_category
ORDER BY avg_lst DESC;
```
- **Line-by-line explanation:** Combines `COUNT`, `AVG`, `MIN`, `MAX` across joined `heat_assessments` and `surface_observations`.
- **Expected result:** 4 rows (`Very High`, `High`, `Moderate`, `Low`).
- **HeatShield relevance:** Quantifies how low NDVI and high NDBI correspond to higher risk tiers.

---

### Q19. Use subqueries (Scalar & `IN`)
**Viva Question:** Find all observations where air temperature exceeds the 5-year city-wide average by at least 10°C.
```sql
SELECT record_id, location_id, observation_date, air_temperature_c,
       ROUND(air_temperature_c - (SELECT AVG(air_temperature_c) FROM weather_observations), 2) AS excess_c
FROM weather_observations
WHERE air_temperature_c >= (SELECT AVG(air_temperature_c) + 10.0 FROM weather_observations)
ORDER BY air_temperature_c DESC
LIMIT 15;
```
- **Line-by-line explanation:** Uses a scalar subquery `(SELECT AVG(...) FROM weather_observations)` in both `SELECT` and `WHERE` without hardcoding the average.
- **Expected result:** Up to 15 extreme heat anomaly records (`>= ~44.29°C`).
- **HeatShield relevance:** Dynamic anomaly detection.

---

### Q20. Use multiple JOIN operations (5-Table Join)
**Viva Question:** Write a 5-table join combining station metadata, weather, surface, risk, and intervention details.
```sql
SELECT l.location_name, l.zone_type, w.observation_date,
       w.air_temperature_c, s.land_surface_temperature_c, s.ndvi,
       h.urban_heat_island_intensity_c, h.heat_risk_category,
       i.cooling_priority_score, i.recommended_intervention
FROM weather_observations w
JOIN locations l ON w.location_id = l.location_id
JOIN surface_observations s ON w.record_id = s.record_id
JOIN heat_assessments h ON w.record_id = h.record_id
JOIN interventions i ON w.record_id = i.record_id
WHERE w.season = 'Summer' AND i.cooling_priority_score >= 85.0
ORDER BY i.cooling_priority_score DESC
LIMIT 10;
```
- **Line-by-line explanation:** Reconstructs a full 360° view across 5 normalized tables using `location_id` and `record_id`.
- **Expected result:** Top 10 critical summer intervention events.
- **HeatShield relevance:** Proves lossless reconstruction across the normalized schema.

---

### Q21. Use `GROUP BY` and `HAVING`
**Viva Question:** Find urban zones whose average UHI intensity exceeds 3.5°C and have at least 10,000 observations.
```sql
SELECT l.zone_type,
       COUNT(*) AS obs_count,
       ROUND(AVG(h.urban_heat_island_intensity_c), 2) AS avg_uhi_c
FROM locations l
JOIN heat_assessments h ON l.location_id = h.location_id
GROUP BY l.zone_type
HAVING AVG(h.urban_heat_island_intensity_c) > 3.5
   AND COUNT(*) >= 10000
ORDER BY avg_uhi_c DESC;
```
- **Line-by-line explanation:** `GROUP BY` aggregates by `zone_type`; `HAVING` filters *groups* after aggregation (unlike `WHERE`, which filters individual rows before grouping).
- **Expected result:** High-intensity urban zones meeting both conditions.
- **HeatShield relevance:** Separates chronically hot urban zones from smaller outlier groups.

---

### Q22. Use `BETWEEN`, `IN`, `LIKE`, and `IS NULL`
**Viva Question:** Find stations in Commercial or Industrial zones whose name contains `'MIDC'` or `'Market'`, albedo is between `0.06` and `0.18`, and `cooling_infrastructure_type IS NULL`.
```sql
SELECT l.location_id, l.location_name, l.zone_type, lc.surface_albedo, l.cooling_infrastructure_type
FROM locations l
JOIN land_cover lc ON l.location_id = lc.location_id
WHERE l.zone_type IN ('Commercial', 'Industrial')
  AND (l.location_name LIKE '%MIDC%' OR l.location_name LIKE '%Market%')
  AND lc.surface_albedo BETWEEN 0.06 AND 0.18
  AND l.cooling_infrastructure_type IS NULL;
```
*(Note: If loaded via `prepare_dataset.py` where `'None'` replaced `NULL`, check `l.cooling_infrastructure_present = FALSE` as well.)*
- **Line-by-line explanation:** Demonstrates set membership (`IN`), wildcard pattern matching (`LIKE`), inclusive range (`BETWEEN`), and null predicate (`IS NULL`).
- **Expected result:** Matching Commercial/Industrial hotspots lacking cooling infrastructure.
- **HeatShield relevance:** Targeted site selection for cool-roof / buffer-belt deployment.

---

### Q23. Find observations within a date range
**Viva Question:** Compute average air temperature and rainfall per station during Peak Summer 2024 (`2024-04-01` to `2024-05-31`).
```sql
SELECT l.location_id, l.location_name,
       ROUND(AVG(w.air_temperature_c), 2) AS avg_summer_temp,
       ROUND(SUM(w.precipitation_mm), 1) AS total_rain_mm
FROM locations l
JOIN weather_observations w ON l.location_id = w.location_id
WHERE w.observation_date BETWEEN '2024-04-01' AND '2024-05-31'
GROUP BY l.location_id, l.location_name
ORDER BY avg_summer_temp DESC
LIMIT 10;
```
- **Line-by-line explanation:** Uses index `idx_weather_date` with `BETWEEN '2024-04-01' AND '2024-05-31'` (inclusive).
- **Expected result:** Top 10 hottest stations during April–May 2024.
- **HeatShield relevance:** Pre-monsoon heatwave window analysis.

---

### Q24. Find the hottest location (using CTE / Window Function)
**Viva Question:** Rank the top 2 hottest stations within each urban zone during Summer 2024 using a Window Function.
```sql
WITH ZoneMeans AS (
    SELECT l.zone_type, l.location_id, l.location_name,
           ROUND(AVG(w.air_temperature_c), 2) AS mean_air_temp
    FROM locations l
    JOIN weather_observations w ON l.location_id = w.location_id
    WHERE w.year = 2024 AND w.season = 'Summer'
    GROUP BY l.zone_type, l.location_id, l.location_name
),
Ranked AS (
    SELECT zone_type, location_id, location_name, mean_air_temp,
           DENSE_RANK() OVER (PARTITION BY zone_type ORDER BY mean_air_temp DESC) AS zone_rank
    FROM ZoneMeans
)
SELECT * FROM Ranked
WHERE zone_rank <= 2
ORDER BY zone_type, zone_rank;
```
- **Line-by-line explanation:** `ZoneMeans` CTE computes mean summer temperature per station; `DENSE_RANK() OVER (PARTITION BY zone_type ...)` ranks stations independently inside each of the 9 zones without collapsing rows.
- **Expected result:** Top 2 ranked stations per zone across 9 zones (`30` rows in Summer 2024 due to `DENSE_RANK()` ties in rounded zone averages).
- **HeatShield relevance:** Fair intra-zone comparison (e.g., hottest Park vs. hottest Industrial site).

---

### Q25. Monthly and yearly climatological summaries
**Viva Question:** Generate a yearly and monthly summary of mean air temperature, mean LST, and `Very High` risk count.
```sql
SELECT w.year, w.month, w.season,
       ROUND(AVG(w.air_temperature_c), 2) AS mean_air_temp,
       ROUND(AVG(s.land_surface_temperature_c), 2) AS mean_lst,
       SUM(CASE WHEN h.heat_risk_category = 'Very High' THEN 1 ELSE 0 END) AS very_high_count
FROM weather_observations w
JOIN surface_observations s ON w.record_id = s.record_id
JOIN heat_assessments h ON w.record_id = h.record_id
GROUP BY w.year, w.month, w.season
ORDER BY w.year ASC, w.month ASC;
```
- **Line-by-line explanation:** Groups all 150,000 observations into 60 monthly buckets (5 years × 12 months) and computes temperature means plus conditional risk counts.
- **Expected result:** 60 rows (`2021-01` through `2025-12`).
- **HeatShield relevance:** Feeds longitudinal seasonal charts on the HeatShield Dashboard.
