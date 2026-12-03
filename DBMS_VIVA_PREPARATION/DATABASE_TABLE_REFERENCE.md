# HeatShield — Complete Database Table Reference

**Project:** HeatShield — Urban Heat Exposure Analysis and Cooling Intelligence Platform  
**Team:** TF-141 | **Institution:** MIT Vishwaprayag University (MIT-VPU), Solapur  
**Author (DBMS & Backend Lead):** Bhavin Shankur (`SCFU425014`)

> [!IMPORTANT]
> **Dual-Database Architecture Verified in Repository:**  
> Inspecting the HeatShield codebase reveals **two complementary relational database implementations**:
> 1. **Academic Normalized Relational Database (`heatshield_db`)** — 6 normalized tables (+ 1 staging table `heatshield_master`) defined in [`DBMS Presentation/schema.sql`](../DBMS%20Presentation/schema.sql) (MySQL 8.0+/9.x InnoDB) and [`Datasets/database/heatshield_schema_postgres.sql`](../Datasets/database/heatshield_schema_postgres.sql) (PostgreSQL 14+), holding the **150,000-row Solapur simulation corpus**.
> 2. **Production Web Application Backend (Supabase Cloud PostgreSQL 14+)** — 7 tables in the `public` schema defined across 4 ordered SQL migrations in [`supabase/migrations/`](../supabase/migrations/), powering authentication, Row Level Security (RLS), user-submitted field telemetry, saved analyses, contact inquiries, audit logging, and paginated master dataset exploration.

---

## Part A: Summary Inventory of All Verified Tables

### 1. Academic Normalized Database (`heatshield_db`) — 6 Core Tables + 1 Staging Table

| # | Table Name | Classification | Rows | Columns | Primary Key | Foreign Keys | Unique Constraints | Source DDL |
|---|---|---|---|---|---|---|---|---|
| 0 | `heatshield_master` | Staging / Flat Import Table | 150,000 | 57 | `record_id` | None | None | [`DBMS Presentation/schema.sql`](../DBMS%20Presentation/schema.sql) |
| 1 | `locations` | Spatial Dimension | 100 | 15 | `location_id` | None | `location_name` (`uq_locations_name`) | [`DBMS Presentation/schema.sql`](../DBMS%20Presentation/schema.sql) |
| 2 | `land_cover` | Morphological Dimension | 100 | 8 | `location_id` | `location_id` → `locations(location_id)` | PK (`location_id`) | [`DBMS Presentation/schema.sql`](../DBMS%20Presentation/schema.sql) |
| 3 | `weather_observations` | Meteorological Fact | 150,000 | 18 | `record_id` | `location_id` → `locations(location_id)` | `(location_id, observation_datetime)` | [`DBMS Presentation/schema.sql`](../DBMS%20Presentation/schema.sql) |
| 4 | `surface_observations` | Remote Sensing Fact | 150,000 | 15 | `record_id` | `location_id` → `locations(location_id)`, `record_id` → `weather_observations(record_id)` | PK (`record_id`) | [`DBMS Presentation/schema.sql`](../DBMS%20Presentation/schema.sql) |
| 5 | `heat_assessments` | Public Health Risk Fact | 150,000 | 10 | `record_id` | `location_id` → `locations(location_id)`, `record_id` → `weather_observations(record_id)` | PK (`record_id`) | [`DBMS Presentation/schema.sql`](../DBMS%20Presentation/schema.sql) |
| 6 | `interventions` | Cooling Decision Fact | 150,000 | 8 | `record_id` | `location_id` → `locations(location_id)`, `record_id` → `weather_observations(record_id)` | PK (`record_id`) | [`DBMS Presentation/schema.sql`](../DBMS%20Presentation/schema.sql) |

### 2. Production Supabase PostgreSQL Database (`public` schema) — 7 Tables

| # | Table Name | Role in Web App | Columns | Primary Key | Foreign Keys | RLS Enabled | Migration File |
|---|---|---|---|---|---|---|---|
| 1 | `public.profiles` | User profile synced with `auth.users` | 7 | `id` (`UUID`) | `id` → `auth.users(id)` | Yes | `20261020000001`, `20261028000001`, `20261201000001` |
| 2 | `public.user_settings` | User UI theme, units, JSONB prefs | 6 | `user_id` (`UUID`) | `user_id` → `auth.users(id)` | Yes | `20261020000001`, `20261201000001` |
| 3 | `public.heat_readings` | User-submitted live field telemetry | 16 | `id` (`UUID`) | `user_id` → `auth.users(id)` | Yes | `20261020000001`, `20261201000001` |
| 4 | `public.saved_analyses` | Saved Data Explorer filter snapshots | 8 | `id` (`UUID`) | `user_id` → `auth.users(id)` | Yes | `20261020000001`, `20261201000001` |
| 5 | `public.contact_messages` | Private research contact inbox | 8 | `id` (`UUID`) | `user_id` → `auth.users(id)` (`ON DELETE SET NULL`) | Yes | `20261020000001`, `20261201000001` |
| 6 | `public.security_audit_logs` | Append-only security & privacy events | 4 | `id` (`UUID`) | `user_id` → `auth.users(id)` | Yes | `20261201000001` |
| 7 | `public.heatshield_master` | 150k research corpus for Explorer | 58 | `record_id` (`VARCHAR(32)`) | None (flat OLAP table) | Yes (`SELECT` public) | `20261020000002` |

---

## Part B: Detailed Table-by-Table Reference — Academic Normalized Schema (`heatshield_db`)

### Table 1: `locations` (Geospatial Station Dimension)

- **Purpose:** Stores static geographic, administrative, demographic, and baseline cooling infrastructure attributes for the 100 represented monitoring sites in Solapur.
- **Why It Exists:** Eliminates 1,500× repetition of static station metadata (`location_name`, `latitude`, `longitude`, `elevation_m`, `population_density_per_km2`) across the 150,000 time-series observations.
- **Dependent Tables:** `land_cover` (1:1), `weather_observations` (1:N), `surface_observations` (1:N), `heat_assessments` (1:N), `interventions` (1:N).
- **Primary Key:** `location_id` (`pk_locations`)
- **Unique Constraints:** `uq_locations_name UNIQUE (location_name)`
- **Foreign Keys:** None (Root Dimension Table)
- **Indexes:** `PRIMARY (location_id)`, `uq_locations_name (location_name)`, `idx_locations_zone (zone_type)`, `idx_locations_coords (latitude, longitude)`

| Column Name | MySQL Data Type | PostgreSQL Data Type | Nullable | Default | Constraints / Bounds |
|---|---|---|---|---|---|
| `location_id` | `VARCHAR(20)` | `VARCHAR(20)` | `NOT NULL` | — | `PRIMARY KEY` (`SOL-LOC-001` to `SOL-LOC-100`) |
| `location_name` | `VARCHAR(120)` | `VARCHAR(120)` | `NOT NULL` | — | `UNIQUE` (`uq_locations_name`) |
| `zone_type` | `VARCHAR(30)` | `VARCHAR(30)` | `NOT NULL` | — | 9 urban categories (`Residential`, `Commercial`, etc.) |
| `city` | `VARCHAR(50)` | `VARCHAR(50)` | `NOT NULL` | `'Solapur'` | Study city |
| `state` | `VARCHAR(50)` | `VARCHAR(50)` | `NOT NULL` | `'Maharashtra'` | State |
| `country` | `VARCHAR(50)` | `VARCHAR(50)` | `NOT NULL` | `'India'` | Country |
| `latitude` | `DECIMAL(9,6)` | `DECIMAL(9,6)` | `NOT NULL` | — | `CHECK (latitude BETWEEN 17.500000 AND 17.850000)` |
| `longitude` | `DECIMAL(9,6)` | `DECIMAL(9,6)` | `NOT NULL` | — | `CHECK (longitude BETWEEN 75.750000 AND 76.100000)` |
| `elevation_m` | `SMALLINT` | `SMALLINT` | `NOT NULL` | — | `CHECK (elevation_m BETWEEN 300 AND 800)` |
| `population_density_per_km2` | `INT` | `INT` | `NOT NULL` | — | `CHECK (population_density_per_km2 >= 0)` |
| `distance_to_green_space_m` | `INT` | `INT` | `NOT NULL` | — | `CHECK (distance_to_green_space_m >= 0)` |
| `distance_to_water_m` | `INT` | `INT` | `NOT NULL` | — | `CHECK (distance_to_water_m >= 0)` |
| `cooling_infrastructure_present` | `BOOLEAN` | `BOOLEAN` | `NOT NULL` | — | `TRUE` or `FALSE` |
| `cooling_infrastructure_type` | `VARCHAR(50)` | `VARCHAR(50)` | `NULL` (MySQL) / `NOT NULL` (PG script) | `NULL` (MySQL) | `'Trees'`, `'Park'`, `'Water Feature'`, `'Shade Structure'`, `'None'`/`NULL` |
| `vulnerable_population_index` | `DECIMAL(4,1)` | `DECIMAL(4,1)` | `NOT NULL` | — | `CHECK (vulnerable_population_index BETWEEN 0.0 AND 100.0)` |

- **Actual Sample Row (verified from `DBMS Presentation/dataset/locations.csv`):**
  `('SOL-LOC-001', 'Jule Solapur Sector 1 - D-Mart Enclave', 'Residential', 'Solapur', 'Maharashtra', 'India', 17.632500, 75.894000, 462, 19500, 320, 2800, TRUE, 'Trees', 38.0)`
- **Example SQL Query:**
  ```sql
  SELECT location_id, location_name, zone_type, population_density_per_km2
  FROM locations
  WHERE cooling_infrastructure_present = FALSE
  ORDER BY vulnerable_population_index DESC
  LIMIT 10;
  ```

---

### Table 2: `land_cover` (Morphological & Biophysical Baseline Dimension)

- **Purpose:** Stores stationary biophysical baseline characteristics (average vegetation cover, imperviousness, building density, road density, canopy cover, and surface albedo) for each of the 100 stations.
- **Why It Exists:** Separates morphological land-cover baselines from dynamic satellite snapshots (`surface_observations`) and administrative/demographic station metadata (`locations`), eliminating transitive redundancy.
- **Relationships:** Strict **1:1** identifying relationship with `locations` (`land_cover.location_id` is both `PK` and `FK` referencing `locations.location_id`).
- **Dependent Tables:** None.
- **Primary Key:** `location_id` (`pk_land_cover`)
- **Foreign Keys:** `fk_landcover_location`: `location_id` → `locations(location_id)` (`ON DELETE CASCADE ON UPDATE CASCADE`)
- **Indexes:** `PRIMARY (location_id)`, `idx_landcover_zone (zone_type)`

| Column Name | MySQL Data Type | Nullable | Default | Constraints / Bounds |
|---|---|---|---|---|
| `location_id` | `VARCHAR(20)` | `NOT NULL` | — | `PRIMARY KEY`, `FOREIGN KEY` → `locations(location_id)` |
| `zone_type` | `VARCHAR(30)` | `NOT NULL` | — | Indexed urban zone classification |
| `base_vegetation_cover_pct` | `DECIMAL(4,1)` | `NOT NULL` | — | `CHECK (base_vegetation_cover_pct BETWEEN 0.0 AND 100.0)` |
| `base_impervious_surface_pct` | `DECIMAL(4,1)` | `NOT NULL` | — | `CHECK (base_impervious_surface_pct BETWEEN 0.0 AND 100.0)` |
| `base_building_density_index` | `DECIMAL(3,2)` | `NOT NULL` | — | `CHECK (base_building_density_index BETWEEN 0.00 AND 1.00)` |
| `base_road_density_km_per_km2` | `DECIMAL(4,1)` | `NOT NULL` | — | `CHECK (base_road_density_km_per_km2 >= 0.0)` |
| `base_tree_canopy_cover_pct` | `DECIMAL(4,1)` | `NOT NULL` | — | `CHECK (base_tree_canopy_cover_pct BETWEEN 0.0 AND 100.0)` |
| `surface_albedo` | `DECIMAL(3,2)` | `NOT NULL` | — | `CHECK (surface_albedo BETWEEN 0.00 AND 1.00)` |

- **Actual Sample Row (verified from `DBMS Presentation/dataset/land_cover.csv`):**
  `('SOL-LOC-001', 'Residential', 25.7, 62.0, 0.68, 14.5, 16.8, 0.18)`
- **Example SQL Query:**
  ```sql
  SELECT l.location_name, lc.base_impervious_surface_pct, lc.surface_albedo
  FROM locations l
  JOIN land_cover lc ON l.location_id = lc.location_id
  WHERE lc.surface_albedo < 0.15
  ORDER BY lc.base_impervious_surface_pct DESC;
  ```

---

### Table 3: `weather_observations` (Meteorological Time-Series Fact Table)

- **Purpose:** Stores all 150,000 atmospheric and meteorological readings (2m air temperature, diurnal min/max, humidity, wind, solar radiation, rainfall, cloud cover, pressure) across 2021–2025.
- **Why It Exists:** Acts as the central temporal event table (`1:N` child of `locations`) that anchors each observation event (`record_id`) for co-registered surface, risk, and intervention records.
- **Dependent Tables:** `surface_observations` (1:1), `heat_assessments` (1:1), `interventions` (1:1).
- **Primary Key:** `record_id` (`pk_weather`)
- **Unique Constraints:** `uq_weather_station_time UNIQUE (location_id, observation_datetime)` (enforces natural composite candidate key uniqueness)
- **Foreign Keys:** `fk_weather_location`: `location_id` → `locations(location_id)` (`ON DELETE CASCADE ON UPDATE CASCADE`)
- **Indexes:** `PRIMARY (record_id)`, `uq_weather_station_time (location_id, observation_datetime)`, `idx_weather_loc_time`, `idx_weather_date`, `idx_weather_season`, `idx_weather_temp`

| Column Name | MySQL Data Type | Nullable | Constraints / Bounds |
|---|---|---|---|
| `record_id` | `VARCHAR(30)` | `NOT NULL` | `PRIMARY KEY` (`HS-YYYY-NNNNNNN`) |
| `location_id` | `VARCHAR(20)` | `NOT NULL` | `FOREIGN KEY` → `locations(location_id)` |
| `observation_datetime` | `DATETIME` | `NOT NULL` | Part of `UNIQUE (location_id, observation_datetime)` |
| `observation_date` | `DATE` | `NOT NULL` | Indexed calendar date (`2021-01-01` to `2025-12-31`) |
| `year` | `SMALLINT` | `NOT NULL` | `2021` to `2025` |
| `month` | `TINYINT` | `NOT NULL` | `1` to `12` |
| `day` | `TINYINT` | `NOT NULL` | `1` to `31` |
| `season` | `VARCHAR(20)` | `NOT NULL` | `CHECK (season IN ('Summer', 'Monsoon', 'Post-Monsoon', 'Winter'))` |
| `air_temperature_c` | `DECIMAL(5,2)` | `NOT NULL` | `CHECK (min_air_temperature_c <= air_temperature_c AND air_temperature_c <= max_air_temperature_c)` |
| `max_air_temperature_c` | `DECIMAL(5,2)` | `NOT NULL` | Diurnal maximum |
| `min_air_temperature_c` | `DECIMAL(5,2)` | `NOT NULL` | Diurnal minimum |
| `relative_humidity_pct` | `DECIMAL(4,1)` | `NOT NULL` | `CHECK (relative_humidity_pct BETWEEN 0.0 AND 100.0)` |
| `wind_speed_mps` | `DECIMAL(4,2)` | `NOT NULL` | `CHECK (wind_speed_mps >= 0.0)` |
| `wind_direction_deg` | `DECIMAL(4,1)` | `NOT NULL` | `0.0` to `360.0` degrees |
| `solar_radiation_w_m2` | `DECIMAL(6,1)` | `NOT NULL` | `CHECK (solar_radiation_w_m2 >= 0.0)` |
| `precipitation_mm` | `DECIMAL(5,1)` | `NOT NULL` | `CHECK (precipitation_mm >= 0.0)` |
| `cloud_cover_pct` | `DECIMAL(4,1)` | `NOT NULL` | `CHECK (cloud_cover_pct BETWEEN 0.0 AND 100.0)` |
| `atmospheric_pressure_hpa` | `DECIMAL(6,1)` | `NOT NULL` | Barometric pressure (hPa) |

- **Actual Sample Row (verified from `DBMS Presentation/dataset/weather_observations.csv`):**
  `('HS-2021-0000001', 'SOL-LOC-001', '2021-01-01 08:00:00', '2021-01-01', 2021, 1, 1, 'Winter', 29.39, 32.49, 16.47, 41.9, 2.22, 68.5, 324.6, 0.0, 23.0, 963.9)`

---

### Table 4: `surface_observations` (Remote Sensing & Spectral Fact Table)

- **Purpose:** Stores satellite-derived Land Surface Temperature (LST), thermal anomaly, spectral indices (`ndvi`, `ndbi`, `ndwi`), dynamic seasonal vegetation/canopy cover, shade availability, and surface properties per observation event.
- **Why It Exists:** Separates orbital radiative surface observations from in-situ atmospheric weather station measurements (vertical partitioning by sensor domain).
- **Primary Key:** `record_id` (`pk_surface`)
- **Foreign Keys:**
  - `fk_surface_location`: `location_id` → `locations(location_id)` (`ON DELETE CASCADE ON UPDATE CASCADE`)
  - `fk_surface_record`: `record_id` → `weather_observations(record_id)` (`ON DELETE CASCADE ON UPDATE CASCADE`)
- **Dependent Tables:** None.
- **Indexes:** `PRIMARY (record_id)`, `idx_surface_loc_time (location_id, observation_datetime)`, `idx_surface_lst (land_surface_temperature_c)`, `idx_surface_ndvi (ndvi)`

| Column Name | MySQL Data Type | Nullable | Constraints / Bounds |
|---|---|---|---|
| `record_id` | `VARCHAR(30)` | `NOT NULL` | `PRIMARY KEY`, `FOREIGN KEY` → `weather_observations(record_id)` |
| `location_id` | `VARCHAR(20)` | `NOT NULL` | `FOREIGN KEY` → `locations(location_id)` |
| `observation_datetime` | `DATETIME` | `NOT NULL` | Indexed timestamp |
| `land_surface_temperature_c` | `DECIMAL(5,2)` | `NOT NULL` | Indexed radiative LST (°C) |
| `surface_temperature_anomaly_c` | `DECIMAL(5,2)` | `NOT NULL` | Deviation from baseline (°C) |
| `ndvi` | `DECIMAL(4,3)` | `NOT NULL` | `CHECK (ndvi BETWEEN -1.000 AND 1.000)` |
| `ndbi` | `DECIMAL(4,3)` | `NOT NULL` | `CHECK (ndbi BETWEEN -1.000 AND 1.000)` |
| `ndwi` | `DECIMAL(4,3)` | `NOT NULL` | `CHECK (ndwi BETWEEN -1.000 AND 1.000)` |
| `vegetation_cover_pct` | `DECIMAL(4,1)` | `NOT NULL` | `CHECK (vegetation_cover_pct BETWEEN 0.0 AND 100.0)` |
| `impervious_surface_pct` | `DECIMAL(4,1)` | `NOT NULL` | `CHECK (impervious_surface_pct BETWEEN 0.0 AND 100.0)` |
| `building_density_index` | `DECIMAL(3,2)` | `NOT NULL` | `0.00` to `1.00` |
| `road_density_km_per_km2` | `DECIMAL(4,1)` | `NOT NULL` | Road density |
| `tree_canopy_cover_pct` | `DECIMAL(4,1)` | `NOT NULL` | Dynamic tree canopy (%) |
| `shade_availability_pct` | `DECIMAL(4,1)` | `NOT NULL` | `CHECK (shade_availability_pct BETWEEN 0.0 AND 100.0)` |
| `surface_albedo` | `DECIMAL(3,2)` | `NOT NULL` | `CHECK (surface_albedo BETWEEN 0.00 AND 1.00)` |

- **Actual Sample Row (verified from `DBMS Presentation/dataset/surface_observations.csv`):**
  `('HS-2021-0000001', 'SOL-LOC-001', '2021-01-01 08:00:00', 31.54, 1.66, 0.107, 0.406, -0.182, 23.3, 62.0, 0.68, 14.5, 15.2, 11.4, 0.18)`

---

### Table 5: `heat_assessments` (Public Health Exposure & Thermal Risk Fact Table)

- **Purpose:** Stores computed Urban Heat Island (UHI) intensity, anthropogenic exposure factors (pedestrian, traffic, built-up), composite Heat Exposure Index, vulnerability context, and categorical risk tier (`Low`, `Moderate`, `High`, `Very High`).
- **Why It Exists:** Isolates derived epidemiological and public-health risk evaluations from raw meteorological and satellite sensor measurements.
- **Primary Key:** `record_id` (`pk_heat_assessments`)
- **Foreign Keys:**
  - `fk_assess_location`: `location_id` → `locations(location_id)` (`ON DELETE CASCADE ON UPDATE CASCADE`)
  - `fk_assess_record`: `record_id` → `weather_observations(record_id)` (`ON DELETE CASCADE ON UPDATE CASCADE`)
- **Indexes:** `PRIMARY (record_id)`, `idx_assess_risk (heat_risk_category)`, `idx_assess_uhi (urban_heat_island_intensity_c)`, `idx_assess_hei (heat_exposure_index)`

| Column Name | MySQL Data Type | Nullable | Constraints / Bounds |
|---|---|---|---|
| `record_id` | `VARCHAR(30)` | `NOT NULL` | `PRIMARY KEY`, `FOREIGN KEY` → `weather_observations(record_id)` |
| `location_id` | `VARCHAR(20)` | `NOT NULL` | `FOREIGN KEY` → `locations(location_id)` |
| `observation_datetime` | `DATETIME` | `NOT NULL` | Observation timestamp |
| `urban_heat_island_intensity_c` | `DECIMAL(4,2)` | `NOT NULL` | Indexed UHI delta (°C) |
| `pedestrian_activity_index` | `DECIMAL(4,1)` | `NOT NULL` | Exposure metric (`0–100`) |
| `traffic_intensity_index` | `DECIMAL(4,1)` | `NOT NULL` | Traffic metric (`0–100`) |
| `built_up_intensity_index` | `DECIMAL(4,1)` | `NOT NULL` | Urban compactness (`0–100`) |
| `heat_exposure_index` | `DECIMAL(4,1)` | `NOT NULL` | `CHECK (heat_exposure_index BETWEEN 0.0 AND 100.0)` |
| `vulnerable_population_index` | `DECIMAL(4,1)` | `NOT NULL` | `CHECK (vulnerable_population_index BETWEEN 0.0 AND 100.0)` |
| `heat_risk_category` | `VARCHAR(20)` | `NOT NULL` | `CHECK (heat_risk_category IN ('Low', 'Moderate', 'High', 'Very High'))` |

- **Actual Sample Row (verified from `DBMS Presentation/dataset/heat_assessments.csv`):**
  `('HS-2021-0000001', 'SOL-LOC-001', '2021-01-01 08:00:00', 3.08, 52.0, 32.0, 64.4, 39.9, 38.0, 'Moderate')`

---

### Table 6: `interventions` (Cooling Priority & Urban Planning Fact Table)

- **Purpose:** Stores Multi-Criteria Decision Making (MCDM) Cooling Priority Scores, shade/green deficits, recommended urban cooling interventions, and modeled temperature reduction potential.
- **Why It Exists:** Decouples urban planning decision-support outputs from physical measurements so planners can update scoring weights or recommendations without touching sensor logs.
- **Primary Key:** `record_id` (`pk_interventions`)
- **Foreign Keys:**
  - `fk_interv_location`: `location_id` → `locations(location_id)` (`ON DELETE CASCADE ON UPDATE CASCADE`)
  - `fk_interv_record`: `record_id` → `weather_observations(record_id)` (`ON DELETE CASCADE ON UPDATE CASCADE`)
- **Indexes:** `PRIMARY (record_id)`, `idx_interv_score (cooling_priority_score)`, `idx_interv_action (recommended_intervention)`

| Column Name | MySQL Data Type | Nullable | Constraints / Bounds |
|---|---|---|---|
| `record_id` | `VARCHAR(30)` | `NOT NULL` | `PRIMARY KEY`, `FOREIGN KEY` → `weather_observations(record_id)` |
| `location_id` | `VARCHAR(20)` | `NOT NULL` | `FOREIGN KEY` → `locations(location_id)` |
| `observation_datetime` | `DATETIME` | `NOT NULL` | Observation timestamp |
| `shade_gap_index` | `DECIMAL(4,1)` | `NOT NULL` | `CHECK (shade_gap_index BETWEEN 0.0 AND 100.0)` |
| `green_cover_deficit_pct` | `DECIMAL(4,1)` | `NOT NULL` | `CHECK (green_cover_deficit_pct BETWEEN 0.0 AND 100.0)` |
| `cooling_priority_score` | `DECIMAL(4,1)` | `NOT NULL` | `CHECK (cooling_priority_score BETWEEN 0.0 AND 100.0)` |
| `recommended_intervention` | `VARCHAR(120)` | `NOT NULL` | 9 distinct cooling strategy strings |
| `estimated_cooling_potential_c` | `DECIMAL(4,2)` | `NOT NULL` | `CHECK (estimated_cooling_potential_c >= 0.00)` |

- **Actual Sample Row (verified from `DBMS Presentation/dataset/interventions.csv`):**
  `('HS-2021-0000001', 'SOL-LOC-001', '2021-01-01 08:00:00', 63.1, 33.4, 44.0, 'Urban Green Infrastructure & Shade Enhancement', 2.20)`

---

## Part C: Detailed Table-by-Table Reference — Production Supabase PostgreSQL Schema

### 1. `public.profiles`
- **Purpose:** Stores researcher profile details synchronized automatically with Supabase `auth.users` via trigger `on_auth_user_created`.
- **PK & FK:** `id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
- **Columns:**
  - `id` (`UUID`, PK, FK)
  - `full_name` (`TEXT`, `CHECK (full_name IS NULL OR length(full_name) <= 120)`)
  - `avatar_url` (`TEXT`, `CHECK (avatar_url IS NULL OR (length(avatar_url) <= 512 AND avatar_url ~* '^https://'))`)
  - `affiliation` (`TEXT`, `DEFAULT 'MIT Vishwaprayag University'`, `CHECK (affiliation IS NULL OR length(affiliation) <= 160)`)
  - `role` (`TEXT NOT NULL DEFAULT 'researcher'`, `CHECK (role IN ('researcher', 'student', 'analyst', 'citizen_scientist'))`) — column-level `GRANT` revokes client writes to `role`, `created_at`, `updated_at`.
  - `created_at` (`TIMESTAMPTZ NOT NULL DEFAULT now()`)
  - `updated_at` (`TIMESTAMPTZ NOT NULL DEFAULT now()`, auto-updated via `trg_profiles_updated_at`)
- **RLS Policies:** `profiles_select_own`, `profiles_update_own`, `profiles_insert_own` (`auth.uid() = id`).

### 2. `public.user_settings`
- **Purpose:** Persists user UI theme (`system`/`light`/`dark`), temperature unit (`celsius`/`fahrenheit`), and flexible JSONB preferences (capped at 32 KB).
- **PK & FK:** `user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
- **Columns:** `user_id` (`UUID`), `theme` (`TEXT NOT NULL DEFAULT 'system'`), `units` (`TEXT NOT NULL DEFAULT 'celsius'`), `preferences` (`JSONB NOT NULL DEFAULT '{}'::jsonb`, `CHECK (octet_length(preferences::text) <= 32768)`), `created_at` (`TIMESTAMPTZ`), `updated_at` (`TIMESTAMPTZ`).
- **Security:** Column-level `GRANT INSERT (user_id, theme, units, preferences)` and `GRANT UPDATE (theme, units, preferences)` prevent timestamp tampering.

### 3. `public.heat_readings`
- **Purpose:** Stores user-submitted in-situ microclimate observations submitted from `/submit-reading` (`SubmitReading.jsx`), strictly isolated from the 150,000-row synthetic corpus.
- **PK:** `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- **FK:** `user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`
- **Columns & Constraints:**
  - `temperature_c` (`NUMERIC NOT NULL`, `-10.0` to `75.0`)
  - `humidity_percent` (`NUMERIC`, `0.0` to `100.0`)
  - `surface_temp_c` (`NUMERIC`, `NULL` or `-10.0` to `95.0`)
  - `heat_index_c` (`NUMERIC`, `NULL` or `-20.0` to `120.0`)
  - `latitude` (`DOUBLE PRECISION`, `-90.0` to `90.0`), `longitude` (`DOUBLE PRECISION`, `-180.0` to `180.0`)
  - `station_id` (`TEXT`, max 64 chars), `substrate` (`TEXT`, max 64 chars), `instrument_spec` (`TEXT`, max 128 chars), `notes` (`TEXT`, max 2000 chars)
  - `recorded_at` (`TIMESTAMPTZ NOT NULL DEFAULT now()`), `status` (`TEXT NOT NULL DEFAULT 'pending'`, `'pending'|'verified'|'flagged'|'rejected'`)
  - `created_at`, `updated_at` (`TIMESTAMPTZ NOT NULL DEFAULT now()`)
- **Trigger Protection (`trg_heat_readings_guard`):** Verifies `auth.users.email_confirmed_at IS NOT NULL`, enforces max 20 submissions/hour/user, locks `status := 'pending'` and server timestamps, and logs to `security_audit_logs`.

### 4. `public.saved_analyses`
- **Purpose:** Stores saved filter queries and result snapshots created by authenticated users in `ExploreData.jsx`.
- **PK:** `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- **FK:** `user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`
- **Columns:** `title` (`TEXT NOT NULL`, 1–200 chars), `description` (`TEXT`, <=1000 chars), `filters` (`JSONB`, <=256 KB), `analysis_data` (`JSONB`, <=256 KB), `created_at`, `updated_at`.
- **Trigger Protection (`trg_saved_analyses_guard`):** Enforces a max quota of 100 saved analyses per user and logs `'analysis_saved'`.

### 5. `public.contact_messages`
- **Purpose:** Write-only research inquiry inbox populated from `/contact` (`Contact.jsx`) or the `submit-contact` Edge Function.
- **PK:** `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- **FK:** `user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL` (nullable for anonymous visitors; anonymized on account purge)
- **Columns:** `name` (2–120 chars), `email` (regex + <=255 chars), `subject` (3–200 chars), `message` (10–3000 chars), `status` (`'new'|'read'|'archived'|'spam'`), `created_at`.
- **RLS & Trigger (`trg_contact_messages_guard`):** `anon` and `authenticated` have `INSERT` only (no `SELECT`/`UPDATE`/`DELETE` policies). Trigger deduplicates identical inquiries within 5 min, limits to 3/email/hour, and caps anonymous bursts at 30/10 min.

### 6. `public.security_audit_logs`
- **Purpose:** Privacy-safe append-only audit ledger populated only by `SECURITY DEFINER` triggers and RPCs (`reading_submitted`, `analysis_saved`, `data_exported`, etc.).
- **PK:** `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- **FK:** `user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE`
- **Columns:** `event_type` (`TEXT NOT NULL CHECK (...)`), `metadata` (`JSONB NOT NULL DEFAULT '{}'::jsonb`, <=4 KB), `created_at` (`TIMESTAMPTZ`).
- **RLS:** Authenticated users can `SELECT` their own rows (`auth.uid() = user_id`), but all direct `INSERT`/`UPDATE`/`DELETE` privileges are revoked from `anon` and `authenticated`.

### 7. `public.heatshield_master`
- **Purpose:** Read-only (to clients) 150,000-row research corpus queried with pagination and prefix search by `ExploreData.jsx` via `masterDataService.js`.
- **PK:** `record_id VARCHAR(32) PRIMARY KEY`
- **Columns:** All 57 columns from `Heat Shield Master Dataset(2).csv` + `created_at TIMESTAMPTZ NOT NULL DEFAULT now()` (58 columns total).
- **RLS:** Public `SELECT` allowed to `anon, authenticated` (`USING (true)`); writes restricted exclusively to `service_role` batch import scripts (`scripts/importMasterDataset.js`, `scripts/import_master_dataset.py`).

---

## Why the Database Is Divided Into Multiple Tables

1. **Elimination of Spatial Redundancy:** Keeping 15 station columns inside 150,000 rows forces 1,500 copies per station. Separating `locations` reduces 150,000 × 15 station values down to 100 × 15.
2. **Domain Separation (Vertical Partitioning of Fact Tables):** Atmospheric sensors (`weather_observations`), orbital satellite radiometers (`surface_observations`), epidemiological risk models (`heat_assessments`), and municipal planning recommendations (`interventions`) have distinct refresh semantics and query workloads.
3. **OLTP vs. OLAP Separation in Supabase:** Live user submissions (`heat_readings`), user accounts (`profiles`, `user_settings`), and private inquiries (`contact_messages`) require strict `auth.uid()` RLS isolation and transactional triggers, whereas `heatshield_master` is a static, read-only 150,000-row analytical corpus.
4. **Referential & Domain Integrity:** Foreign keys guarantee that no observation or intervention can exist for a non-existent monitoring station or weather event, while `CHECK` constraints enforce physical laws (`min_air_temperature_c <= air_temperature_c <= max_air_temperature_c`, `-1 <= ndvi <= 1`, `0 <= relative_humidity_pct <= 100`).
