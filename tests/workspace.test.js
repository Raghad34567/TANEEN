import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidData, withCurrentNames, effectiveHiveStatus, afterInspectionDeletion } from '../src/data/workspaceData.js';
import { previewApiaries, previewAlerts, previewInspections } from '../src/data/previewData.js';
import { validCoordinates } from '../src/features/workspace/workspaceUtils.js';
import { getWeather } from '../src/services/weatherService.js';
import { validateContactMessage } from '../src/services/contactValidation.js';

const sample = () => structuredClone({ apiaries: previewApiaries, alerts: previewAlerts, inspections: previewInspections });
test('Accepts valid sample data and rejects broken storage', () => {
    assert.equal(isValidData(sample()), true);
    assert.equal(isValidData({ apiaries: null }), false);
    assert.equal(isValidData({ ...sample(), apiaries: [{ id: 'x' }] }), false);
});
test('New names appear in existing records', () => {
    const data = sample();
    data.apiaries[0].name = 'Updated apiary';
    data.apiaries[0].hives[1].name = 'Updated hive';
    const result = withCurrentNames(data.alerts, data.apiaries)[0];
    assert.equal(result.apiary, 'Updated apiary');
    assert.equal(result.hive, 'Updated hive');
});
test('Active high alert cannot appear healthy', () => {
    const data = sample();
    const hive = { ...data.apiaries[0].hives[1], status: 'healthy' };
    assert.equal(effectiveHiveStatus(hive, data.alerts), 'attention');
});
test('Deleting a linked inspection reopens the alert and updates hive status', () => {
    const data = sample();
    const record = data.inspections.find(item => item.id === 'preview-inspection-1');
    const updated = afterInspectionDeletion(data, record);
    assert.equal(updated.alerts.find(item => item.id === record.alertId).status, 'new');
    assert.equal(updated.apiaries[0].hives[0].status, 'warning');
    assert.equal(updated.inspections.some(item => item.id === record.id), false);
});
test('Deleting the latest follow-up restores a previous inspection', () => {
    const data = sample();
    const record = data.inspections.find(item => item.id === 'preview-inspection-5');
    const previous = { ...record, id: 'prior', date: '2026-12-13', action: 'Previous action' };
    data.inspections.push(previous);
    const updated = afterInspectionDeletion(data, record);
    assert.equal(updated.alerts.find(item => item.id === record.alertId).lastInspectionId, 'prior');
});
test('Coordinates are checked', () => {
    assert.equal(validCoordinates('20.02, 41.46'), true);
    for (const value of ['','20,','91,40','20,181','x,40','20,40,50']) assert.equal(validCoordinates(value), false);
});
test('Weather parses a mocked API response and rejects failures', async () => {
    const original = globalThis.fetch;
    try {
        globalThis.fetch = async url => {
            assert.equal(url.searchParams.get('latitude'), '20.02');
            return { ok: true, json: async () => ({ current: { temperature_2m: 16.2, relative_humidity_2m: 32, wind_speed_10m: 14, weather_code: 2 } }) };
        };
        const result = await getWeather({ coordinates: '20.02, 41.46' });
        assert.equal(result.temperature, 16);
        assert.equal(result.humidity, 32);
        assert.equal(result.wind, 14);
        globalThis.fetch = async () => ({ ok: false });
        await assert.rejects(getWeather({ coordinates: '20.02, 41.46' }));
        await assert.rejects(getWeather({ coordinates: '' }));
    } finally { globalThis.fetch = original; }
});
test('Contact validation checks required fields, email and message length', () => {
    const valid = { name: 'Name', email: 'name@example.com', subject: 'Hello', message: 'A valid message' };
    assert.equal(validateContactMessage(valid), '');
    assert.notEqual(validateContactMessage({ ...valid, email: 'invalid' }), '');
    assert.notEqual(validateContactMessage({ ...valid, message: 'x' }), '');
    assert.notEqual(validateContactMessage({ ...valid, name: '' }), '');
});
