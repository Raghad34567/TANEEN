// Shared labels and helper functions.
export const severityLabel = { high: 'مرتفع', medium: 'متوسط', low: 'منخفض' };
export const hiveStatusLabel = { healthy: 'مستقرة', warning: 'تحتاج متابعة', attention: 'تتطلب فحصًا' };
export const followUpLabel = { new: 'جديد', open: 'جديد', in_progress: 'قيد المعالجة', resolved: 'تمت المعالجة' };
export const dateText = (value) => {
    if (!value)
        return '—';
    const date = new Date(`${value.slice(0, 10)}T12:00:00`);
    return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('ar-SA', { dateStyle: 'medium' }).format(date);
};
export const dateTimeText = (value) => {
    if (!value)
        return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? dateText(value) : new Intl.DateTimeFormat('ar-SA', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
};
export const id = () => crypto.randomUUID();
export const findApiary = (apiaries, record) => apiaries.find((item) => item.id === record.apiaryId);
export const findHive = (apiary, record) => apiary?.hives.find((item) => item.id === record.hiveId);
export const alertStatus = (alert) => alert.status === 'resolved' ? 'resolved' : alert.status === 'in_progress' ? 'in_progress' : 'new';
// Check latitude and longitude before saving a location.
export function validCoordinates(value) {
    const parts = value.split(',').map(part => part.trim());
    if (parts.length !== 2 || parts.some(part => part === ''))
        return false;
    const [latitude, longitude] = parts.map(Number);
    return Number.isFinite(latitude) && Number.isFinite(longitude) && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
}
