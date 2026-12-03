# HeatShield — Complete Normalization & Functional Dependency Guide (UNF to BCNF)

**Project:** HeatShield — Urban Heat Exposure Analysis and Cooling Intelligence Platform  
**Team:** TF-141 | **Institution:** MIT Vishwaprayag University (MIT-VPU), Solapur  
**Author:** Bhavin Shankur (`SCFU425014`)

---

## 1. What Is Normalization? (Simple Viva Explanation)

**Normalization** is the systematic process of organizing columns and tables in a relational database to:
1. **Minimize data redundancy** (don't store Solapur station coordinates 1,500 times each).
2. **Eliminate modification anomalies** (Insertion, Update, and Deletion anomalies).
3. **Preserve data integrity** using functional dependencies, candidate keys, and foreign keys.

---

## 2. Visual Workflow: Master CSV to Normalized Relational Schema

```mermaid
flowchart LR
    A["Raw CSV: 150,000 rows x 57 cols\n(Monolithic Flat Relation)"] --> B["1NF Check\nAtomic values, no arrays,\nunique row ID"]
    B --> C["2NF Decomposition\nRemove partial FDs on\n(location_id, observation_datetime)"]
    C --> D["3NF Decomposition\nSeparate land_cover baseline\n& vertical fact domains"]
    D --> E["BCNF Audit\nCheck all non-trivial FDs\nand materialized columns"]
    E --> F["6-Table heatshield_db\n(locations, land_cover, weather,\nsurface, assessments, interventions)"]
```

---

## 3. Starting Point: Unnormalized Form (UNF) & Modification Anomalies

In [`Heat Shield Master Dataset(2).csv`](../Heat%20Shield%20Master%20Dataset(2).csv) (and the staging table `heatshield_master`), all **57 attributes** for **150,000 observations** across **100 Solapur locations** reside in a single flat table:

$$\text{HEATSHIELD\_MASTER}(\text{record\_id}, \text{location\_id}, \text{observation\_datetime}, \dots, \text{cooling\_priority\_score})$$

### Sample Flat Rows (Actual Data Values)

| `record_id` | `location_id` | `observation_datetime` | `location_name` | `zone_type` | `latitude` | `longitude` | `air_temperature_c` | `land_surface_temperature_c` | `cooling_priority_score` |
|---|---|---|---|---|---|---|---|---|---|
| `HS-2021-0000001` | `SOL-LOC-001` | `2021-01-01 08:00:00` | `Jule Solapur Sector 1 - D-Mart Enclave` | `Residential` | `17.632500` | `75.894000` | `29.39` | `31.54` | `44.0` |
| `HS-2021-0000002` | `SOL-LOC-002` | `2021-01-01 08:00:00` | `...` | `...` | `...` | `...` | `...` | `...` | `...` |

*(Each of the 100 locations repeats its static name, coordinates, elevation, and population density **1,500 times** across 2021–2025.)*

### Three Anomalies in the Flat Table
1. **Insertion Anomaly:** You cannot register a new monitoring station (e.g., `SOL-LOC-101`) in `heatshield_master` before it records its first weather reading because `record_id`, `observation_datetime`, and `air_temperature_c` are `NOT NULL`.
2. **Update Anomaly:** If `SOL-LOC-001`'s `population_density_per_km2` (`19500`) changes in a new census, you must update **1,500 rows**. A partial failure leaves conflicting population densities for the same station.
3. **Deletion Anomaly:** Deleting all 2021–2025 weather observations for a decommissioned station erases the station's coordinates, elevation, and metadata completely.

---

## 4. Verified Functional Dependencies (FDs) & Attribute Closures

From the schema constraints (`PRIMARY KEY`, `UNIQUE`) and empirical checks across all **150,000 rows** of the Solapur CSV:

### Core Functional Dependencies ($F$)
- **FD1 (Surrogate Key):** $\text{record\_id} \rightarrow \text{All 56 other attributes}$
- **FD2 (Natural Composite Key):** $\{\text{location\_id}, \text{observation\_datetime}\} \rightarrow \text{record\_id}, \text{All observation attributes}$
- **FD3 (Station Dimension):** $\text{location\_id} \rightarrow \{\text{location\_name}, \text{zone\_type}, \text{city}, \text{state}, \text{country}, \text{latitude}, \text{longitude}, \text{elevation\_m}, \text{population\_density\_per\_km2}, \text{distance\_to\_green\_space\_m}, \text{distance\_to\_water\_m}, \text{cooling\_infrastructure\_present}, \text{cooling\_infrastructure\_type}, \text{vulnerable\_population\_index}\}$
- **FD4 (Station Alternate Key):** $\text{location\_name} \rightarrow \text{location\_id}$ (100 unique names verified)
- **FD5 (Morphological Baseline):** $\text{location\_id} \rightarrow \{\text{base\_vegetation\_cover\_pct}, \text{base\_impervious\_surface\_pct}, \text{base\_building\_density\_index}, \text{base\_road\_density\_km\_per\_km2}, \text{base\_tree\_canopy\_cover\_pct}, \text{surface\_albedo}\}$
- **FD6 (Temporal Decomposition):** $\text{observation\_datetime} \rightarrow \text{observation\_date} \rightarrow \{\text{year}, \text{month}, \text{day}\}$ and $\text{month} \rightarrow \text{season}$

### Solved Attribute Closure ($X^+$) & Candidate Key Proof
1. **Prove $\{\text{record\_id}\}$ is a Candidate Key:**
   - Start: $\text{Closure} = \{\text{record\_id}\}$.
   - Apply FD1: $\text{Closure}$ expands to all 57 attributes.
   - Minimality: Single attribute (no proper non-empty subset). Hence **`record_id` is a Candidate Key**.
2. **Prove $\{\text{location\_id}, \text{observation\_datetime}\}$ is a Candidate Key:**
   - Start: $\text{Closure} = \{\text{location\_id}, \text{observation\_datetime}\}$.
   - Apply FD3: adds all 14 station attributes.
   - Apply FD6: adds `observation_date`, `year`, `month`, `day`, `season`.
   - Apply FD2: adds `record_id` and all remaining dynamic measurements $\implies$ all 57 attributes!
   - Minimality check:
     - $\{\text{location\_id}\}^+$ stops at static station & baseline columns (cannot determine `air_temperature_c`).
     - $\{\text{observation\_datetime}\}^+$ stops at calendar columns (cannot determine `location_name`).
   - Therefore, **`(location_id, observation_datetime)` is a minimal Superkey (Natural Composite Candidate Key)**, enforced via `uq_weather_station_time UNIQUE (location_id, observation_datetime)`.

---

## 5. Step-by-Step Normalization: 1NF → 2NF → 3NF → BCNF

### Step 1: First Normal Form (1NF)
- **Rule:** Atomic (indivisible) values per cell, no repeating groups/arrays, unique row identity.
- **Check on HeatShield Master Dataset:**
  - Every cell stores one scalar value (`17.6325`, `'Residential'`, `29.39`). No comma-separated lists or nested arrays.
  - Rows are uniquely identified by `record_id` and `(location_id, observation_datetime)`.
- **Verdict:** **Already in 1NF** (`heatshield_master` in both MySQL and Supabase PostgreSQL is a 1NF flat relation).

---

### Step 2: Second Normal Form (2NF)
- **Rule:** Must be in 1NF, and **no non-prime attribute may be partially dependent on any proper subset of a composite candidate key**.
- **Violation in 1NF (`heatshield_master`):**
  - Composite candidate key: $K = \{\text{location\_id}, \text{observation\_datetime}\}$.
  - **Partial Dependency 1:** $\text{location\_id} \rightarrow \{\text{location\_name}, \text{zone\_type}, \text{latitude}, \text{longitude}, \text{elevation\_m}, \text{population\_density\_per\_km2}, \dots\}$ (depends only on `location_id` $\subset K$).
  - **Partial Dependency 2:** $\text{observation\_datetime} \rightarrow \{\text{observation\_date}, \text{year}, \text{month}, \text{day}, \text{season}\}$ (depends only on `observation_datetime` $\subset K$).
- **2NF Decomposition:**
  1. Extract `locations` (`location_id PK`, plus the 14 static station attributes) — **100 rows**.
  2. Extract `time_dimension` (`observation_datetime PK`, `observation_date`, `year`, `month`, `day`, `season`) — or keep calendar columns in a temporal table if normalizing strictly.
  3. Retain time- and location-dependent facts in `observations_2nf(record_id PK, location_id FK, observation_datetime, ...)`.
- **Result:** Eliminates 1,499 redundant copies of station attributes per site and fixes insertion, update, and deletion anomalies for stations.

---

### Step 3: Third Normal Form (3NF)
- **Rule:** Must be in 2NF, and **no non-prime attribute may be transitively dependent on any candidate key** (for every non-trivial FD $X \rightarrow Y$, either $X$ is a superkey or $Y$ is a prime attribute).
- **Transitive Dependencies Identified:**
  1. **Morphological Baseline Dependency:** $\text{record\_id} \rightarrow \text{location\_id} \rightarrow \{\text{base\_impervious\_surface\_pct}, \text{base\_building\_density\_index}, \text{base\_road\_density\_km\_per\_km2}, \text{surface\_albedo}\}$.
  2. **Temporal Calendar Chain:** $\text{record\_id} \rightarrow \text{observation\_datetime} \rightarrow \text{observation\_date} \rightarrow \{\text{year}, \text{month}, \text{day}\}$ and $\text{month} \rightarrow \text{season}$.
  3. **Domain Separation (Vertical Partitioning):** Separating 40 dynamic attributes into cohesive 3NF domain tables (`weather_observations`, `surface_observations`, `heat_assessments`, `interventions`).
- **3NF Decomposition in `heatshield_db`:**
  - `locations(location_id PK, ...)` (100 rows)
  - `land_cover(location_id PK/FK, ...)` (100 rows)
  - `weather_observations(record_id PK, location_id FK, ...)` (150,000 rows)
  - `surface_observations(record_id PK/FK, location_id FK, ...)` (150,000 rows)
  - `heat_assessments(record_id PK/FK, location_id FK, ...)` (150,000 rows)
  - `interventions(record_id PK/FK, location_id FK, ...)` (150,000 rows)

---

### Step 4: Boyce-Codd Normal Form (BCNF) & Honest Empirical Audit

- **Rule:** A relation $R$ is in **BCNF** iff for **every** non-trivial functional dependency $X \rightarrow Y$ holding on $R$, **$X$ is a superkey of $R$**.

> [!IMPORTANT]
> **Critical Viva Accuracy Check (Verified Directly Against the 150,000-Row CSVs):**  
> Never blindly claim "all 6 tables are 100% pure theoretical BCNF" if an examiner inspects every column! Here is the exact, verified truth across the 6 tables in `DBMS Presentation/schema.sql`:

| Table | Strict BCNF Status | Verified Determinants & Findings | Engineering Rationale |
|---|---|---|---|
| `locations` | **In BCNF** | Determinants: `location_id` (PK), `location_name` (UNIQUE), `(latitude, longitude)` (100 unique pairs). Every determinant of a non-trivial domain FD is a superkey. *(Note: `city`, `state`, `country` are constant study-area defaults `'Solapur'`, `'Maharashtra'`, `'India'`.)* | Clean dimension table. |
| `land_cover` | **In BCNF** | Only non-trivial FD determinant is `location_id` (PK). *(Note: `zone_type` is also stored in `locations`, representing controlled vertical duplication for direct zone queries.)* | Clean 1:1 morphological extension. |
| `weather_observations` | **3NF/BCNF with Materialized Calendar Columns** | Primary determinants are `record_id` (PK) and `(location_id, observation_datetime)` (UNIQUE). **However**, `observation_datetime -> observation_date -> {year, month, day}` and `month -> season` also hold (`observation_date` and `month` are NOT superkeys). | `year`, `month`, `day`, `season` are **intentionally materialized** for B-tree indexing and fast `GROUP BY season`/`year` without slow `EXTRACT()` runtime expressions. Moving them to a `calendar_dates` table achieves strict theoretical BCNF. |
| `surface_observations` | **Pragmatic 3NF/BCNF with Snapshot Duplication** | `vegetation_cover_pct`, `tree_canopy_cover_pct`, `ndvi`, `ndbi`, `ndwi`, `land_surface_temperature_c`, `shade_availability_pct` vary over time (4 seasonal canopy values per station). **However**, `impervious_surface_pct`, `building_density_index`, `road_density_km_per_km2`, `surface_albedo` do not change over time in the synthetic CSV (`location_id` determines them), and `observation_datetime` duplicates `weather_observations`. | Kept as satellite-pass snapshot attributes for single-table remote sensing queries without 3-way joins. |
| `heat_assessments` | **Pragmatic 3NF/BCNF with Denormalized Vulnerability** | `record_id` and `(location_id, observation_datetime)` determine all risk metrics. **However**, `vulnerable_population_index` is determined by `location_id` alone (duplicated from `locations`), and `observation_datetime` is duplicated from `weather_observations`. | Allows instant risk-tier + demographic vulnerability filtering on `heat_assessments` without joining `locations`. |
| `interventions` | **In BCNF (except copied timestamp)** | `record_id` and `(location_id, observation_datetime)` determine `shade_gap_index`, `green_cover_deficit_pct`, `cooling_priority_score`, `recommended_intervention`, `estimated_cooling_potential_c`. Only `observation_datetime` is transitively copied from `weather_observations`. | Enables direct temporal filtering on `interventions`. |

### Summary Verdict to Speak Confidently in Viva
> *"Our 6-table `heatshield_db` eliminates all 2NF partial dependencies and 3NF structural redundancies for stations (`locations`) and morphological baselines (`land_cover`), and cleanly separates atmospheric, surface, risk, and intervention domains. `locations`, `land_cover`, and `interventions` satisfy BCNF for their domain attributes, while `weather_observations`, `surface_observations`, and `heat_assessments` intentionally materialize a few derived temporal (`year`, `month`, `season`) and snapshot (`vulnerable_population_index`, `observation_datetime`) columns for high-speed analytical indexing—a classic, deliberate OLAP/time-series trade-off. Meanwhile, `public.heatshield_master` in Supabase is intentionally kept in 1NF to support zero-join paginated PostgREST queries from the React Data Explorer, while user OLTP tables (`profiles`, `user_settings`, `heat_readings`, `saved_analyses`, `contact_messages`, `security_audit_logs`) are normalized around `auth.users(id)`."*

---

## 6. Lossless Decomposition & Dependency Preservation

- **Lossless-Join Property:** Guaranteed because every decomposition retains a common candidate key (`location_id` between `locations` and `land_cover`/`weather_observations`; `record_id` across `weather_observations`, `surface_observations`, `heat_assessments`, and `interventions`). Re-joining all 6 tables via `INNER JOIN` on `location_id` and `record_id` reconstructs all **150,000 exact records** with zero spurious tuples.
- **Dependency Preservation:** All key FDs ($\text{location\_id} \rightarrow \text{station attributes}$, $\text{location\_id} \rightarrow \text{land cover}$, $\text{record\_id} \rightarrow \text{weather/surface/risk/intervention}$) are preserved inside individual tables and enforced by `PRIMARY KEY`, `UNIQUE`, and `FOREIGN KEY` constraints without requiring cross-table triggers.
- **When Denormalization Is Useful (and Used in HeatShield):**
  - `public.heatshield_master` in Supabase is deliberately denormalized (1NF) so [`ExploreData.jsx`](../src/pages/ExploreData.jsx) can filter, sort, and paginate 150,000 rows over a single REST call without multi-table join overhead.
  - `edadv/outputs/` & [`src/data/edadvSummary.json`](../src/data/edadvSummary.json) pre-aggregate statistics for instant dashboard charts.
