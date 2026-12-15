/* Contact form component */

import { useRef, useState } from 'react';
import { sendContactMessage } from '../../services/emailService';
import { validateContactMessage } from '../../services/contactValidation';

function LandingContactForm() {
    const [status, setStatus] = useState({ type: '', message: '' });
    const [sending, setSending] = useState(false);
    const sendingLock = useRef(false);

    async function handleSubmit(event) {
        event.preventDefault();

        if (sendingLock.current) {
            return;
        }

        const form = event.currentTarget;
        const formData = new FormData(form);

        const values = {
            name: String(formData.get('name') || '').trim(),
            email: String(formData.get('email') || '').trim(),
            subject: String(formData.get('subject') || '').trim(),
            message: String(formData.get('message') || '').trim(),
        };

        const validationMessage = validateContactMessage(values);

        if (validationMessage) {
            setStatus({
                type: 'error',
                message: validationMessage,
            });
            return;
        }

        sendingLock.current = true;
        setSending(true);
        setStatus({ type: '', message: '' });

        try {
            await sendContactMessage(values);

            setStatus({
                type: 'success',
                message: 'تم إرسال رسالتك بنجاح، شكراً لتواصلك معنا.',
            });

            form.reset();
        } catch (error) {
            setStatus({
                type: 'error',
                message: error?.message || 'تعذر إرسال الرسالة، يرجى المحاولة مرة أخرى.',
            });
        } finally {
            sendingLock.current = false;
            setSending(false);
        }
    }

    return (
        <form
            className="contact-form"
            onSubmit={handleSubmit}
            noValidate
            aria-busy={sending}
        >
            <div className="contact-form__grid">
                <label className="contact-form__field">
                    الاسم
                    <input
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        maxLength={100}
                        placeholder="الاسم الكامل"
                        disabled={sending}
                    />
                </label>

                <label className="contact-form__field">
                    البريد الإلكتروني
                    <input
                        name="email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        dir="ltr"
                        required
                        maxLength={254}
                        placeholder="name@example.com"
                        disabled={sending}
                    />
                </label>

                <label className="contact-form__field contact-form__field--wide">
                    الموضوع
                    <input
                        name="subject"
                        type="text"
                        required
                        maxLength={150}
                        placeholder="موضوع رسالتك"
                        disabled={sending}
                    />
                </label>

                <label className="contact-form__field contact-form__field--wide">
                    الرسالة
                    <textarea
                        name="message"
                        required
                        minLength={5}
                        maxLength={4000}
                        rows={5}
                        placeholder="اكتب رسالتك هنا…"
                        disabled={sending}
                    />
                </label>
            </div>

            {status.message && (
                <p
                    className={`contact-form__status contact-form__status--${status.type}`}
                    role={status.type === 'error' ? 'alert' : 'status'}
                >
                    {status.message}
                </p>
            )}

            <button
                className="contact-form__submit"
                type="submit"
                disabled={sending}
            >
                {sending ? (
                    <>
                        <span
                            className="contact-form__spinner"
                            aria-hidden="true"
                        />
                        جارٍ إرسال الرسالة…
                    </>
                ) : (
                    <>
                        إرسال الرسالة
                        <span aria-hidden="true">←</span>
                    </>
                )}
            </button>
        </form>
    );
}

export default LandingContactForm;