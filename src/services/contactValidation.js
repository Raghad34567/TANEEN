// Check contact form input.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function validateContactMessage({ name, email, subject, message }) {
    if (![name, email, subject, message].every((value) => String(value || '').trim())) {
        return 'يرجى تعبئة جميع الحقول المطلوبة.';
    }
    if (!emailPattern.test(String(email).trim())) {
        return 'يرجى إدخال بريد إلكتروني صحيح.';
    }
    if (name.length > 100 || email.length > 254 || subject.length > 150 || message.length > 4000 || message.length < 5) {
        return 'تحقق من طول الحقول، واكتب رسالة من ٥ أحرف على الأقل.';
    }
    return '';
}
