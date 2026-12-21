-- Start the 2026 schedule with the latest language list and empty days.
WITH template AS (
	SELECT data FROM plans WHERE year = 2025 ORDER BY revision DESC LIMIT 1
), days AS (
	SELECT value AS day FROM json_each(
		'["2026-12-27","2026-12-28","2026-12-29","2026-12-30","2026-12-31","2027-01-01"]'
	)
)
INSERT INTO plans (year, revision, data, editor)
SELECT 2026, 1, json_object(
	'languages', json_extract(template.data, '$.languages'),
	'dates', (SELECT json_group_array(day) FROM days),
	'schedules', (
		SELECT json_group_object(language.value, (
			SELECT json_group_object(day, json('{}')) FROM days
		))
		FROM json_each(template.data, '$.languages') AS language
	)
), 'Vorlage'
FROM template
WHERE NOT EXISTS (SELECT 1 FROM plans WHERE year = 2026);
