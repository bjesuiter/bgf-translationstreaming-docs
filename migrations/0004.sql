-- Populate only the untouched English schedule in the initial 2026 template.
UPDATE plans
SET data = json_set(data, '$.schedules."S01 - English"', (
	SELECT json_group_object(value, json_object(
		'morning', json('[{"location":"igr-to-igr"}]'),
		'afternoon', json('[{"location":"igr-to-igr"}]'),
		'evening', json('[{"location":"igr-to-igr"}]')
	)) FROM json_each(plans.data, '$.dates')
))
WHERE year = 2026 AND revision = 1 AND editor = 'Vorlage'
	AND NOT EXISTS (SELECT 1 FROM plans WHERE year = 2026 AND revision > 1)
	AND json_extract(data, '$.schedules."S01 - English"') = (
		SELECT json_group_object(value, json('{}')) FROM json_each(plans.data, '$.dates')
	);
