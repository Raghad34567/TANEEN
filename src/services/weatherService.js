
// Convert weather codes into readable descriptions
function getWeatherCondition(code) {
    if (code === 0) return 'سماء صافية';
    if (code === 1) return 'مشمس غالبًا';
    if (code === 2) return 'غائم جزئيًا';
    if (code === 3) return 'غائم';

    if ([45, 48].includes(code)) return 'ضباب';
    if ([51, 53, 55, 56, 57].includes(code)) return 'رذاذ';
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'أمطار';
    if ([71, 73, 75, 77, 85, 86].includes(code)) return 'ثلوج';
    if ([95, 96, 99].includes(code)) return 'عواصف رعدية';

    return 'حالة غير محددة';
}

// Fetch current weather for the apiary location
export async function getWeather({ coordinates, signal }) {
    if (!coordinates?.trim()) {
        throw new Error('أضف إحداثيات المنحل لعرض الطقس.');
    }

    const parts = coordinates.split(',').map(part => part.trim());

    const [latitude, longitude] = parts.map(Number);

    // Validate the coordinates
    if (
        parts.length !== 2 ||
        parts.some(part => part === '') ||
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        Math.abs(latitude) > 90 ||
        Math.abs(longitude) > 180
    ) {
        throw new Error('إحداثيات المنحل غير صحيحة.');
    }

    // Prepare the API request
    const url = new URL('https://api.open-meteo.com/v1/forecast');

    url.search = new URLSearchParams({
        latitude: latitude,
        longitude: longitude,
        current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',
        temperature_unit: 'celsius',
        wind_speed_unit: 'kmh',
        timezone: 'auto'
    }).toString();

    // Limit the API request to 10 seconds
const timeoutSignal = AbortSignal.timeout(10000);

const requestSignal = signal
? AbortSignal.any([signal, timeoutSignal])
: timeoutSignal;

const response = await fetch(url, {
signal: requestSignal
});

    // Check the API response
    if (!response.ok) {
        throw new Error('تعذر جلب بيانات الطقس.');
    }

    const data = await response.json();
    const current = data.current;

    if (
        !current ||
        !Number.isFinite(current.temperature_2m) ||
        !Number.isFinite(current.relative_humidity_2m) ||
        !Number.isFinite(current.wind_speed_10m)
    ) {
        throw new Error('بيانات الطقس غير متوفرة.');
    }

    // Return the required weather data
    return {
        temperature: Math.round(current.temperature_2m),
        humidity: Math.round(current.relative_humidity_2m),
        wind: Math.round(current.wind_speed_10m),
        condition: getWeatherCondition(current.weather_code)
    };
}
