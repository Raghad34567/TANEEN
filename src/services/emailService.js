// Send contact messages through the configured email service.
import emailjs from '@emailjs/browser';
export function getEmailConfigurationError(env) {
    const { VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY } = env || {};
    const values = [VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY];
    const isPlaceholder = (value) => !value?.trim() || /^YOUR_.*_HERE$/i.test(value.trim());
    if (values.some(isPlaceholder)) {
        if (env?.DEV)
            console.warn('EmailJS configuration is incomplete. Check the VITE_EMAILJS_* variables in .env.local.');
        const configError = new Error('نعتذر، خدمة إرسال الرسائل غير متاحة حالياً. حاول مرة أخرى لاحقاً.');
        configError.code = 'EMAILJS_CONFIG_MISSING';
        return configError;
    }
    return null;
}
function createEmailJsError(error, env) {
    const status = Number.isFinite(Number(error?.status)) ? Number(error.status) : null;
    const providerText = String(error?.text || error?.message || '');
    const lowerText = providerText.toLowerCase();
    let code = status ? `EMAILJS_HTTP_${status}` : 'EMAILJS_REQUEST_FAILED';
    let message = 'تعذر إرسال الرسالة حالياً. حاول مرة أخرى لاحقاً.';
    if (status === 0 || /failed to fetch|fetch failed|network error|load failed/i.test(lowerText)) {
        code = 'EMAILJS_NETWORK_ERROR';
        message = 'تعذر الاتصال بخدمة إرسال الرسائل. تحقق من الاتصال وحاول مرة أخرى.';
    }
    else if (/service.{0,30}(not found|invalid)|service_id.{0,30}(not found|invalid)/i.test(lowerText)) {
        code = 'EMAILJS_SERVICE_NOT_FOUND';
        message = 'تعذر العثور على خدمة البريد المرتبطة بالنموذج. يرجى مراجعة إعدادات الخدمة.';
    }
    else if (/template.{0,30}(not found|invalid)|template_id.{0,30}(not found|invalid)/i.test(lowerText)) {
        code = 'EMAILJS_TEMPLATE_NOT_FOUND';
        message = 'تعذر العثور على قالب الرسائل. يرجى مراجعة إعدادات القالب.';
    }
    else if (status === 400) {
        message = 'رفضت خدمة البريد الطلب. تحقق من أسماء حقول القالب وإعداداته.';
    }
    else if (status === 401) {
        code = 'EMAILJS_PUBLIC_KEY_REJECTED';
        message = 'لم تقبل خدمة البريد بيانات الاعتماد الحالية. يرجى مراجعة المفتاح العام.';
    }
    else if (status === 403) {
        message = 'رفضت خدمة البريد الطلب. تحقق من صلاحية الخدمة أو قيود الحساب.';
    }
    else if (status === 404) {
        message = 'لم يتم العثور على خدمة البريد أو قالب الرسائل بالإعدادات الحالية.';
    }
    else if (status === 429) {
        code = 'EMAILJS_RATE_LIMITED';
        message = 'تم تجاوز حد الإرسال مؤقتاً. انتظر قليلاً ثم حاول مرة أخرى.';
    }
    else if (status !== null && status >= 500) {
        message = 'خدمة البريد تواجه مشكلة مؤقتة. حاول مرة أخرى لاحقاً.';
    }
    else if (/public.?key|user_id/i.test(lowerText)) {
        code = 'EMAILJS_PUBLIC_KEY_REJECTED';
        message = 'لم تقبل خدمة البريد بيانات الاعتماد الحالية. يرجى مراجعة المفتاح العام.';
    }
    if (env.DEV) {
        console.error('[EmailJS] Request failed', { status, code });
    }
    const result = new Error(message);
    result.code = code;
    result.status = status;
    result.cause = error;
    return result;
}
export async function sendContactMessage({ name, email, subject, message }, options = {}) {
    const env = options.env || import.meta.env;
    const configError = getEmailConfigurationError(env);
    if (configError)
        throw configError;
    const templateParams = {
        from_name: name,
        from_email: email,
        reply_to: email,
        subject,
        message,
    };
    try {
        const send = options.send || ((...args) => emailjs.send(...args));
        return await send(env.VITE_EMAILJS_SERVICE_ID, env.VITE_EMAILJS_TEMPLATE_ID, templateParams, { publicKey: env.VITE_EMAILJS_PUBLIC_KEY });
    }
    catch (error) {
        throw createEmailJsError(error, env);
    }
}
