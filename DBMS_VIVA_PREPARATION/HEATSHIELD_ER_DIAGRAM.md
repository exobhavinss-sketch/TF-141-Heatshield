# HeatShield — Entity-Relationship (ER) Diagrams & Relationship Guide

**Project:** HeatShield — Urban Heat Exposure Analysis and Cooling Intelligence Platform  
**Team:** TF-141 | **Institution:** MIT Vishwaprayag University (MIT-VPU), Solapur  
**Author:** Bhavin Shankur (`SCFU425014`)

---

## 1. ER Diagram 1 — Normalized Academic Relational Database (`heatshield_db`)

This diagram reflects the **exact 6 tables, column names, keys, and cardinalities** implemented in [`DBMS Presentation/schema.sql`](../DBMS%20Presentation/schema.sql) and [`Datasets/database/heatshield_schema_postgres.sql`](../Datasets/database/heatshield_schema_postgres.sql).

```mermaid
erDiagram
    LOCATIONS ||--|| LAND_COVER : "defines_baseline_1_to_1"
    LOCATIONS ||--o{ WEATHER_OBSERVATIONS : "records_1_to_N"
    LOCATIONS ||--o{ SURFACE_OBSERVATIONS : "senses_1_to_N"
    LOCATIONS ||--o{ HEAT_ASSESSMENTS : "experiences_1_to_N"
    LOCATIONS ||--o{ INTERVENTIONS : "prioritizes_1_to_N"

    WEATHER_OBSERVATIONS ||--|| SURFACE_OBSERVATIONS : "co_registers_1_to_1"
    WEATHER_OBSERVATIONS ||--|| HEAT_ASSESSMENTS : "evaluates_1_to_1"
    WEATHER_OBSERVATIONS ||--|| INTERVENTIONS : "triggers_1_to_1"

    LOCATIONS {
        VARCHAR_20 location_id PK "Station ID (SOL-LOC-001..100)"
        VARCHAR_120 location_name UK "Unique neighborhood name"
        VARCHAR_30 zone_type "9 Urban zone classes"
        VARCHAR_50 city "Default Solapur"
        VARCHAR_50 state "Default Maharashtra"
        VARCHAR_50 country "Default India"
        DECIMAL_9_6 latitude "17.50 to 17.85 N"
        DECIMAL_9_6 longitude "75.75 to 76.10 E"
        SMALLINT elevation_m "300 to 800 m"
        INT population_density_per_km2 "Ward pop density"
        INT distance_to_green_space_m "Meters to park"
        INT distance_to_water_m "Meters to waterbody"
        BOOLEAN cooling_infrastructure_present "Active cooling flag"
        VARCHAR_50 cooling_infrastructure_type "Asset type or NULL"
        DECIMAL_4_1 vulnerable_population_index "0.0 to 100.0"
    }

    LAND_COVER {
        VARCHAR_20 location_id PK, FK "FK to locations"
        VARCHAR_30 zone_type "Urban zone class"
        DECIMAL_4_1 base_vegetation_cover_pct "Mean vegetation pct"
        DECIMAL_4_1 base_impervious_surface_pct "Mean impervious pct"
        DECIMAL_3_2 base_building_density_index "0.00 to 1.00"
        DECIMAL_4_1 base_road_density_km_per_km2 "Road density"
        DECIMAL_4_1 base_tree_canopy_cover_pct "Mean canopy pct"
        DECIMAL_3_2 surface_albedo "0.00 to 1.00"
    }

    WEATHER_OBSERVATIONS {
        VARCHAR_30 record_id PK "HS-YYYY-NNNNNNN"
        VARCHAR_20 location_id FK "FK to locations"
        DATETIME observation_datetime UK "Composite UK with location_id"
        DATE observation_date "Calendar date"
        SMALLINT year "2021 to 2025"
        TINYINT month "1 to 12"
        TINYINT day "1 to 31"
        VARCHAR_20 season "Summer/Monsoon/Post-Monsoon/Winter"
        DECIMAL_5_2 air_temperature_c "Ambient air temp C"
        DECIMAL_5_2 max_air_temperature_c "Diurnal max C"
        DECIMAL_5_2 min_air_temperature_c "Diurnal min C"
        DECIMAL_4_1 relative_humidity_pct "0.0 to 100.0 pct"
        DECIMAL_4_2 wind_speed_mps "Wind speed m/s"
        DECIMAL_4_1 wind_direction_deg "Compass degrees"
        DECIMAL_6_1 solar_radiation_w_m2 "Irradiance W/m2"
        DECIMAL_5_1 precipitation_mm "Rainfall mm"
        DECIMAL_4_1 cloud_cover_pct "0.0 to 100.0 pct"
        DECIMAL_6_1 atmospheric_pressure_hpa "Pressure hPa"
    }

    SURFACE_OBSERVATIONS {
        VARCHAR_30 record_id PK, FK "FK to weather_observations"
        VARCHAR_20 location_id FK "FK to locations"
        DATETIME observation_datetime "Satellite pass timestamp"
        DECIMAL_5_2 land_surface_temperature_c "Radiative LST C"
        DECIMAL_5_2 surface_temperature_anomaly_c "Surface anomaly C"
        DECIMAL_4_3 ndvi "-1.000 to +1.000"
        DECIMAL_4_3 ndbi "-1.000 to +1.000"
        DECIMAL_4_3 ndwi "-1.000 to +1.000"
        DECIMAL_4_1 vegetation_cover_pct "Dynamic vegetation pct"
        DECIMAL_4_1 impervious_surface_pct "Impervious pct"
        DECIMAL_3_2 building_density_index "Building density"
        DECIMAL_4_1 road_density_km_per_km2 "Road density"
        DECIMAL_4_1 tree_canopy_cover_pct "Dynamic canopy pct"
        DECIMAL_4_1 shade_availability_pct "Shade cover pct"
        DECIMAL_3_2 surface_albedo "Surface reflectance"
    }

    HEAT_ASSESSMENTS {
        VARCHAR_30 record_id PK, FK "FK to weather_observations"
        VARCHAR_20 location_id FK "FK to locations"
        DATETIME observation_datetime "Assessment timestamp"
        DECIMAL_4_2 urban_heat_island_intensity_c "UHI delta C"
        DECIMAL_4_1 pedestrian_activity_index "0.0 to 100.0"
        DECIMAL_4_1 traffic_intensity_index "0.0 to 100.0"
        DECIMAL_4_1 built_up_intensity_index "0.0 to 100.0"
        DECIMAL_4_1 heat_exposure_index "0.0 to 100.0"
        DECIMAL_4_1 vulnerable_population_index "0.0 to 100.0"
        VARCHAR_20 heat_risk_category "Low/Moderate/High/Very High"
    }

    INTERVENTIONS {
        VARCHAR_30 record_id PK, FK "FK to weather_observations"
        VARCHAR_20 location_id FK "FK to locations"
        DATETIME observation_datetime "Planning timestamp"
        DECIMAL_4_1 shade_gap_index "0.0 to 100.0"
        DECIMAL_4_1 green_cover_deficit_pct "0.0 to 100.0"
        DECIMAL_4_1 cooling_priority_score "MCDM score 0-100"
        VARCHAR_120 recommended_intervention "Cooling action"
        DECIMAL_4_2 estimated_cooling_potential_c "Modeled delta C"
    }
```

---

## 2. ER Diagram 2 — Production Supabase PostgreSQL Schema

This diagram represents the **exact live web application database** defined in [`supabase/migrations/`](../supabase/migrations/).

```mermaid
erDiagram
    AUTH_USERS ||--o| PROFILES : "has_profile_1_to_1"
    AUTH_USERS ||--o| USER_SETTINGS : "has_settings_1_to_1"
    AUTH_USERS ||--o{ HEAT_READINGS : "submits_1_to_N"
    AUTH_USERS ||--o{ SAVED_ANALYSES : "saves_1_to_N"
    AUTH_USERS ||--o{ CONTACT_MESSAGES : "authors_optional_1_to_N"
    AUTH_USERS ||--o{ SECURITY_AUDIT_LOGS : "records_1_to_N"

    AUTH_USERS {
        UUID id PK "Supabase GoTrue user UUID"
        TEXT email "Verified user email"
        TIMESTAMPTZ email_confirmed_at "Used by RLS/trigger guard"
    }

    PROFILES {
        UUID id PK, FK "FK to auth.users.id"
        TEXT full_name "Max 120 chars"
        TEXT avatar_url "HTTPS URL max 512"
        TEXT affiliation "Default MIT-VPU"
        TEXT role "Server-protected role"
        TIMESTAMPTZ created_at "Audit create time"
        TIMESTAMPTZ updated_at "Trigger maintained"
    }

    USER_SETTINGS {
        UUID user_id PK, FK "FK to auth.users.id"
        TEXT theme "system/light/dark"
        TEXT units "celsius/fahrenheit"
        JSONB preferences "Max 32 KB JSONB"
        TIMESTAMPTZ created_at "Audit create time"
        TIMESTAMPTZ updated_at "Trigger maintained"
    }

    HEAT_READINGS {
        UUID id PK "gen_random_uuid()"
        UUID user_id FK "FK to auth.users.id"
        NUMERIC temperature_c "-10.0 to 75.0"
        NUMERIC humidity_percent "0.0 to 100.0"
        NUMERIC surface_temp_c "-10.0 to 95.0"
        NUMERIC heat_index_c "-20.0 to 120.0"
        DOUBLE_PRECISION latitude "-90.0 to 90.0"
        DOUBLE_PRECISION longitude "-180.0 to 180.0"
        TEXT station_id "Optional station code"
        TEXT substrate "Asphalt/Concrete/etc"
        TEXT instrument_spec "Sensor model"
        TEXT notes "Field notes max 2000"
        TIMESTAMPTZ recorded_at "Observation time"
        TEXT status "pending/verified/flagged/rejected"
    }

    SAVED_ANALYSES {
        UUID id PK "gen_random_uuid()"
        UUID user_id FK "FK to auth.users.id"
        TEXT title "1 to 200 chars"
        TEXT description "Max 1000 chars"
        JSONB filters "Filter JSON <= 256 KB"
        JSONB analysis_data "Result snapshot <= 256 KB"
        TIMESTAMPTZ created_at "Audit create time"
        TIMESTAMPTZ updated_at "Trigger maintained"
    }

    CONTACT_MESSAGES {
        UUID id PK "gen_random_uuid()"
        UUID user_id FK "Nullable FK ON DELETE SET NULL"
        TEXT name "2 to 120 chars"
        TEXT email "Validated email"
        TEXT subject "3 to 200 chars"
        TEXT message "10 to 3000 chars"
        TEXT status "new/read/archived/spam"
        TIMESTAMPTZ created_at "Server locked"
    }

    SECURITY_AUDIT_LOGS {
        UUID id PK "gen_random_uuid()"
        UUID user_id FK "FK to auth.users.id"
        TEXT event_type "7 enumerated event types"
        JSONB metadata "Max 4 KB JSONB"
        TIMESTAMPTZ created_at "Server locked"
    }

    HEATSHIELD_MASTER {
        VARCHAR_32 record_id PK "HS-YYYY-NNNNNNN"
        VARCHAR_20 location_id "SOL-LOC-001..100"
        TIMESTAMPTZ observation_datetime "2021-2025 timestamp"
        DATE observation_date "Indexed date"
        VARCHAR_40 zone_type "Indexed urban zone"
        DECIMAL_5_2 air_temperature_c "Ambient air temp C"
        DECIMAL_5_2 land_surface_temperature_c "Radiative LST C"
        VARCHAR_20 heat_risk_category "Low/Moderate/High/Very High"
        TIMESTAMPTZ created_at "Import timestamp"
    }
```

> [!NOTE]
> `public.heatshield_master` is intentionally decoupled (no foreign keys to `auth.users`) because it holds the 150,000-row public synthetic research corpus, whereas `heat_readings` holds user-submitted live field telemetry protected by Row Level Security.

---

## 3. Relationship-by-Relationship Specification (`heatshield_db`)

| # | Parent Table | Child Table | Referencing Column(s) | Referenced Column(s) | Cardinality | Participation | On Delete / Update | Why the Relationship Exists |
|---|---|---|---|---|---|---|---|---|
| 1 | `locations` | `land_cover` | `land_cover.location_id` | `locations.location_id` | **1 : 1** | Total on `land_cover`, Total in dataset on `locations` | `CASCADE / CASCADE` | Every station has exactly one fixed morphological baseline profile. |
| 2 | `locations` | `weather_observations` | `weather_observations.location_id` | `locations.location_id` | **1 : N** (1 : 1,500) | Total on `weather_observations` | `CASCADE / CASCADE` | One monitoring station records 1,500 time-series atmospheric observations over 2021–2025. |
| 3 | `weather_observations` | `surface_observations` | `surface_observations.record_id` | `weather_observations.record_id` | **1 : 1** | Total on `surface_observations` | `CASCADE / CASCADE` | Each atmospheric observation timestamp co-registers with one satellite surface observation (`record_id`). |
| 4 | `locations` | `surface_observations` | `surface_observations.location_id` | `locations.location_id` | **1 : N** | Total on `surface_observations` | `CASCADE / CASCADE` | Allows direct spatial joins/filtering on `surface_observations` by `location_id` without traversing `weather_observations`. |
| 5 | `weather_observations` | `heat_assessments` | `heat_assessments.record_id` | `weather_observations.record_id` | **1 : 1** | Total on `heat_assessments` | `CASCADE / CASCADE` | Each observation event produces one UHI and thermal health risk assessment. |
| 6 | `locations` | `heat_assessments` | `heat_assessments.location_id` | `locations.location_id` | **1 : N** | Total on `heat_assessments` | `CASCADE / CASCADE` | Links risk evaluations directly to spatial station metadata. |
| 7 | `weather_observations` | `interventions` | `interventions.record_id` | `weather_observations.record_id` | **1 : 1** | Total on `interventions` | `CASCADE / CASCADE` | Each observation event yields one MCDM cooling priority score and intervention recommendation. |
| 8 | `locations` | `interventions` | `interventions.location_id` | `locations.location_id` | **1 : N** | Total on `interventions` | `CASCADE / CASCADE` | Enables direct hotspot prioritization grouped by station or zone. |

---

## 4. Relationship-by-Relationship Specification (Supabase Production Backend)

| # | Parent Table | Child Table | Referencing Column | Referenced Column | Cardinality | Participation | On Delete | Why the Relationship Exists |
|---|---|---|---|---|---|---|---|---|
| 1 | `auth.users` | `public.profiles` | `profiles.id` | `auth.users.id` | **1 : 1** | Partial on `auth.users` (auto-created by trigger) | `CASCADE` | Extends Supabase Auth identity with researcher name, affiliation, and role. |
| 2 | `auth.users` | `public.user_settings` | `user_settings.user_id` | `auth.users.id` | **1 : 1** | Partial on `auth.users` (auto-created by trigger) | `CASCADE` | Stores per-user theme, temperature units, and JSONB UI preferences. |
| 3 | `auth.users` | `public.heat_readings` | `heat_readings.user_id` | `auth.users.id` | **1 : N** | Partial on `auth.users`, Total on `heat_readings` | `CASCADE` | Tracks ownership of every submitted field reading for RLS (`auth.uid() = user_id`). |
| 4 | `auth.users` | `public.saved_analyses` | `saved_analyses.user_id` | `auth.users.id` | **1 : N** | Partial on `auth.users`, Total on `saved_analyses` | `CASCADE` | Associates saved Data Explorer filter snapshots with the researcher who saved them. |
| 5 | `auth.users` | `public.contact_messages` | `contact_messages.user_id` | `auth.users.id` | **1 : N** | Optional on both sides (`user_id` nullable) | `SET NULL` | Allows both logged-in users and anonymous visitors to submit inquiries; preserves message if user deletes account. |
| 6 | `auth.users` | `public.security_audit_logs` | `security_audit_logs.user_id` | `auth.users.id` | **1 : N** | Partial on `auth.users` | `CASCADE` | Records privacy-safe security events (`reading_submitted`, `data_exported`) per user. |

---

## 5. Key Conceptual Distinctions for Viva

- **Strong Entity vs. Weak / Identifying Sub-Entity:**
  - `locations` and `weather_observations` are **strong entities** because they have independent primary keys (`location_id` and `record_id`).
  - `land_cover` uses `location_id` as both **Primary Key and Foreign Key** (`1:1` identifying extension of `locations`), and `surface_observations`, `heat_assessments`, and `interventions` use `record_id` as both **Primary Key and Foreign Key** (`1:1` identifying extensions of `weather_observations`).
- **Why there is NO M:N Junction Table in the Current Schema:**
  - Every relationship in both `heatshield_db` and Supabase is currently `1:1` or `1:N`.
  - However, if HeatShield later adds a normalized catalog of municipal intervention programs (e.g., `intervention_catalog`) where one station can deploy many interventions and one intervention applies to many stations, a junction table `station_interventions(location_id, intervention_id, deployed_date)` would be introduced to model `M:N`.
