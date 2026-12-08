-- ============================================================================
-- HEATSHIELD: SQL DATA OPERATIONS & CRUD TESTING SCRIPT
-- Academic Course: Database Management Systems (SC2110)
-- Academic Institution: MIT Vishwaprayag University (MIT-VPU), Solapur
-- Team: TF-141 | Backend & Database Lead: Bhavin Shankur (SCFU425014)
-- Target Dialect: MySQL 8.0+ / 9.x (InnoDB Storage Engine)
-- Database: heatshield_db
-- ============================================================================

USE heatshield_db;

-- ============================================================================
-- SECTION 0: DATABASE & TABLE STRUCTURE INSPECTION
-- ============================================================================
SHOW TABLES;
DESCRIBE locations;
DESCRIBE weather_observations;


-- ============================================================================
-- SECTION 1: INSERT OPERATIONS (CREATE / DML)
-- ============================================================================

-- 1.1 Single-row INSERT into parent dimension table (locations)
-- Note: Coordinates & elevation satisfy CHECK constraints in schema.sql
INSERT INTO locations (
    location_id, location_name, zone_type, city, state, country,
    latitude, longitude, elevation_m, population_density_per_km2,
    distance_to_green_space_m, distance_to_water_m,
    cooling_infrastructure_present, cooling_infrastructure_type,
    vulnerable_population_index
) VALUES (
    'SOL-LOC-999',
    'Test Microclimate Station - Akkalkot Road',
    'Commercial',
    'Solapur',
    'Maharashtra',
    'India',
    17.658500,
    75.921500,
    458,
    24500,
    520,
    1800,
    0,
    NULL,
    61.5
);

-- 1.2 Multi-row INSERT into locations
INSERT INTO locations (
    location_id, location_name, zone_type, city, state, country,
    latitude, longitude, elevation_m, population_density_per_km2,
    distance_to_green_space_m, distance_to_water_m,
    cooling_infrastructure_present, cooling_infrastructure_type,
    vulnerable_population_index
) VALUES
    ('SOL-LOC-997', 'Test Station - Hotgi Road Corridor', 'Transit', 'Solapur', 'Maharashtra', 'India', 17.641000, 75.910000, 460, 18500, 400, 2100, 1, 'Trees', 47.0),
    ('SOL-LOC-998', 'Test Station - Siddheshwar Tank Park', 'Green Space', 'Solapur', 'Maharashtra', 'India', 17.669500, 75.901200, 455, 9200, 50, 120, 1, 'Water Body', 28.0);

-- 1.3 INSERT into child dimension table (land_cover)
INSERT INTO land_cover (
    location_id, zone_type,
    base_vegetation_cover_pct, base_impervious_surface_pct,
    base_building_density_index, base_road_density_km_per_km2,
    base_tree_canopy_cover_pct, surface_albedo
) VALUES (
    'SOL-LOC-999', 'Commercial',
    14.5, 78.0, 0.72, 12.4, 9.5, 0.18
);

-- 1.4 INSERT into weather_observations (time-series fact table)
INSERT INTO weather_observations (
    record_id, location_id, observation_datetime, observation_date,
    year, month, day, season,
    air_temperature_c, max_air_temperature_c, min_air_temperature_c,
    relative_humidity_pct, wind_speed_mps, wind_direction_deg,
    solar_radiation_w_m2, precipitation_mm, cloud_cover_pct,
    atmospheric_pressure_hpa
) VALUES (
    'REC-TEST-999-01', 'SOL-LOC-999', '2025-05-15 14:00:00', '2025-05-15',
    2025, 5, 15, 'Summer',
    42.40, 43.80, 28.90,
    24.5, 2.35, 240.0,
    890.5, 0.0, 10.0,
    1006.2
);

-- 1.5 INSERT into surface_observations, heat_assessments, and interventions
INSERT INTO surface_observations (
    record_id, location_id, observation_datetime,
    land_surface_temperature_c, surface_temperature_anomaly_c,
    ndvi, ndbi, ndwi,
    vegetation_cover_pct, impervious_surface_pct,
    building_density_index, road_density_km_per_km2,
    tree_canopy_cover_pct, shade_availability_pct, surface_albedo
) VALUES (
    'REC-TEST-999-01', 'SOL-LOC-999', '2025-05-15 14:00:00',
    49.60, 4.85,
    0.145, 0.340, -0.210,
    14.5, 78.0, 0.72, 12.4, 9.5, 16.0, 0.18
);

INSERT INTO heat_assessments (
    record_id, location_id, observation_datetime,
    urban_heat_island_intensity_c, pedestrian_activity_index,
    traffic_intensity_index, built_up_intensity_index,
    heat_exposure_index, vulnerable_population_index, heat_risk_category
) VALUES (
    'REC-TEST-999-01', 'SOL-LOC-999', '2025-05-15 14:00:00',
    3.95, 78.0, 82.5, 80.0, 86.4, 61.5, 'Very High'
);

INSERT INTO interventions (
    record_id, location_id, observation_datetime,
    shade_gap_index, green_cover_deficit_pct,
    cooling_priority_score, recommended_intervention,
    estimated_cooling_potential_c
) VALUES (
    'REC-TEST-999-01', 'SOL-LOC-999', '2025-05-15 14:00:00',
    84.0, 35.5, 88.2, 'Cool Roof + Roadside Shade Canopy', 2.65
);

-- 1.6 INSERT IGNORE (skips duplicate PK without raising an error)
INSERT IGNORE INTO locations (
    location_id, location_name, zone_type, city, state, country,
    latitude, longitude, elevation_m, population_density_per_km2,
    distance_to_green_space_m, distance_to_water_m,
    cooling_infrastructure_present, cooling_infrastructure_type,
    vulnerable_population_index
) VALUES (
    'SOL-LOC-999', 'Duplicate Test Name', 'Commercial', 'Solapur', 'Maharashtra', 'India',
    17.658500, 75.921500, 458, 24500, 520, 1800, 0, NULL, 61.5
);

-- 1.7 UPSERT using INSERT ... ON DUPLICATE KEY UPDATE
INSERT INTO land_cover (
    location_id, zone_type,
    base_vegetation_cover_pct, base_impervious_surface_pct,
    base_building_density_index, base_road_density_km_per_km2,
    base_tree_canopy_cover_pct, surface_albedo
) VALUES (
    'SOL-LOC-999', 'Commercial',
    16.0, 76.5, 0.72, 12.4, 11.0, 0.20
)
ON DUPLICATE KEY UPDATE
    base_vegetation_cover_pct = VALUES(base_vegetation_cover_pct),
    base_impervious_surface_pct = VALUES(base_impervious_surface_pct),
    base_tree_canopy_cover_pct = VALUES(base_tree_canopy_cover_pct),
    surface_albedo = VALUES(surface_albedo);


-- ============================================================================
-- SECTION 2: SELECT OPERATIONS (READ / DQL)
-- ============================================================================

-- 2.1 Select all columns with LIMIT
SELECT * FROM locations LIMIT 10;

-- 2.2 Select specific columns with aliases
SELECT
    location_id AS station_code,
    location_name AS station_name,
    zone_type,
    population_density_per_km2 AS pop_density
FROM locations
ORDER BY population_density_per_km2 DESC
LIMIT 10;

-- 2.3 DISTINCT values
SELECT DISTINCT zone_type FROM locations ORDER BY zone_type;
SELECT DISTINCT heat_risk_category FROM heat_assessments;

-- 2.4 Filtering with WHERE (=, >, <, BETWEEN, IN, LIKE, IS NULL, AND/OR)
SELECT location_id, location_name, zone_type, vulnerable_population_index
FROM locations
WHERE zone_type IN ('Residential', 'Commercial')
  AND vulnerable_population_index BETWEEN 50.0 AND 90.0
  AND cooling_infrastructure_type IS NULL
ORDER BY vulnerable_population_index DESC;

-- 2.5 Pattern matching with LIKE
SELECT location_id, location_name, zone_type
FROM locations
WHERE location_name LIKE '%Peth%'
   OR location_name LIKE 'Test%';

-- 2.6 Pagination using LIMIT and OFFSET
SELECT location_id, location_name, zone_type
FROM locations
ORDER BY location_id ASC
LIMIT 5 OFFSET 5;

-- 2.7 Aggregate functions (COUNT, AVG, MIN, MAX, SUM)
SELECT
    COUNT(*) AS total_stations,
    ROUND(AVG(population_density_per_km2), 0) AS avg_pop_density,
    MAX(vulnerable_population_index) AS max_vulnerability,
    MIN(elevation_m) AS min_elevation,
    SUM(CASE WHEN cooling_infrastructure_present = 1 THEN 1 ELSE 0 END) AS stations_with_cooling
FROM locations;

-- 2.8 GROUP BY and HAVING
SELECT
    l.zone_type,
    COUNT(DISTINCT l.location_id) AS station_count,
    ROUND(AVG(w.air_temperature_c), 2) AS avg_air_temp_c,
    ROUND(AVG(s.land_surface_temperature_c), 2) AS avg_lst_c,
    ROUND(AVG(h.urban_heat_island_intensity_c), 2) AS avg_uhi_c
FROM locations l
INNER JOIN weather_observations w ON l.location_id = w.location_id
INNER JOIN surface_observations s ON w.record_id = s.record_id
INNER JOIN heat_assessments h ON w.record_id = h.record_id
GROUP BY l.zone_type
HAVING AVG(h.urban_heat_island_intensity_c) >= 1.00
ORDER BY avg_uhi_c DESC;

-- 2.9 Multi-table INNER JOIN (Locations + Weather + Surface + Heat + Interventions)
SELECT
    l.location_id,
    l.location_name,
    w.observation_datetime,
    w.air_temperature_c,
    s.land_surface_temperature_c,
    h.heat_risk_category,
    i.cooling_priority_score,
    i.recommended_intervention
FROM locations l
INNER JOIN weather_observations w ON l.location_id = w.location_id
INNER JOIN surface_observations s ON w.record_id = s.record_id
INNER JOIN heat_assessments h ON w.record_id = h.record_id
INNER JOIN interventions i ON w.record_id = i.record_id
WHERE l.location_id = 'SOL-LOC-999';

-- 2.10 LEFT JOIN (find stations with or without land_cover records)
SELECT
    l.location_id,
    l.location_name,
    lc.base_tree_canopy_cover_pct,
    lc.surface_albedo
FROM locations l
LEFT JOIN land_cover lc ON l.location_id = lc.location_id
WHERE l.location_id LIKE 'SOL-LOC-99%';

-- 2.11 Subqueries (Scalar & IN)
SELECT location_id, location_name, vulnerable_population_index
FROM locations
WHERE vulnerable_population_index > (
    SELECT AVG(vulnerable_population_index) FROM locations
)
ORDER BY vulnerable_population_index DESC
LIMIT 10;

SELECT location_id, location_name
FROM locations
WHERE location_id IN (
    SELECT DISTINCT location_id
    FROM heat_assessments
    WHERE heat_risk_category = 'Very High'
)
LIMIT 10;

-- 2.12 CTE (Common Table Expression) & Window Function (RANK)
WITH zone_heat_summary AS (
    SELECT
        l.location_id,
        l.location_name,
        l.zone_type,
        ROUND(AVG(h.heat_exposure_index), 2) AS avg_hei
    FROM locations l
    INNER JOIN heat_assessments h ON l.location_id = h.location_id
    GROUP BY l.location_id, l.location_name, l.zone_type
)
SELECT
    location_id,
    location_name,
    zone_type,
    avg_hei,
    RANK() OVER (PARTITION BY zone_type ORDER BY avg_hei DESC) AS zone_heat_rank
FROM zone_heat_summary
LIMIT 15;


-- ============================================================================
-- SECTION 3: UPDATE OPERATIONS (MODIFY / DML)
-- ============================================================================

-- 3.1 Single-row UPDATE with WHERE
UPDATE locations
SET
    cooling_infrastructure_present = 1,
    cooling_infrastructure_type = 'Cool Roof & Mist Canopy',
    vulnerable_population_index = 55.0
WHERE location_id = 'SOL-LOC-999';

-- Verify update
SELECT location_id, cooling_infrastructure_present, cooling_infrastructure_type, vulnerable_population_index
FROM locations
WHERE location_id = 'SOL-LOC-999';

-- 3.2 Arithmetic UPDATE (simulate temperature & cooling score adjustment)
UPDATE interventions
SET
    cooling_priority_score = LEAST(100.0, cooling_priority_score + 2.5),
    estimated_cooling_potential_c = estimated_cooling_potential_c + 0.35
WHERE record_id = 'REC-TEST-999-01';

-- 3.3 Conditional UPDATE using CASE
UPDATE heat_assessments
SET heat_risk_category = CASE
    WHEN heat_exposure_index >= 80.0 THEN 'Very High'
    WHEN heat_exposure_index >= 60.0 THEN 'High'
    WHEN heat_exposure_index >= 40.0 THEN 'Moderate'
    ELSE 'Low'
END
WHERE record_id = 'REC-TEST-999-01';

-- 3.4 Multi-table UPDATE using JOIN
UPDATE land_cover lc
INNER JOIN locations l ON lc.location_id = l.location_id
SET lc.surface_albedo = 0.28
WHERE l.location_id = 'SOL-LOC-999'
  AND l.cooling_infrastructure_present = 1;


-- ============================================================================
-- SECTION 4: DELETE OPERATIONS (REMOVE / DML)
-- ============================================================================

-- 4.1 Targeted DELETE on a specific observation record
DELETE FROM interventions
WHERE record_id = 'REC-TEST-999-01';

-- 4.2 DELETE using a subquery
DELETE FROM heat_assessments
WHERE location_id IN (
    SELECT location_id FROM locations WHERE location_id = 'SOL-LOC-999'
);

-- 4.3 DELETE parent location (demonstrates ON DELETE CASCADE across child tables)
DELETE FROM locations
WHERE location_id IN ('SOL-LOC-997', 'SOL-LOC-998', 'SOL-LOC-999');

-- Verify all test rows are cleaned up
SELECT * FROM locations WHERE location_id IN ('SOL-LOC-997', 'SOL-LOC-998', 'SOL-LOC-999');
SELECT * FROM weather_observations WHERE record_id = 'REC-TEST-999-01';


-- ============================================================================
-- SECTION 5: TRANSACTION CONTROL (TCL: START TRANSACTION, SAVEPOINT, ROLLBACK)
-- ============================================================================
START TRANSACTION;

INSERT INTO locations (
    location_id, location_name, zone_type, city, state, country,
    latitude, longitude, elevation_m, population_density_per_km2,
    distance_to_green_space_m, distance_to_water_m,
    cooling_infrastructure_present, cooling_infrastructure_type,
    vulnerable_population_index
) VALUES (
    'SOL-LOC-996', 'Rollback Test Station', 'Residential', 'Solapur', 'Maharashtra', 'India',
    17.650000, 75.910000, 456, 15000, 300, 1500, 0, NULL, 45.0
);

SAVEPOINT after_test_insert;

UPDATE locations
SET population_density_per_km2 = 19000
WHERE location_id = 'SOL-LOC-996';

-- Undo only the UPDATE while keeping the SAVEPOINT state
ROLLBACK TO SAVEPOINT after_test_insert;

-- Undo the entire transaction so no test data persists
ROLLBACK;

-- Confirm rollback succeeded (returns 0 rows)
SELECT * FROM locations WHERE location_id = 'SOL-LOC-996';

-- ============================================================================
-- END OF SQL DATA OPERATIONS TESTING SCRIPT
-- ============================================================================
