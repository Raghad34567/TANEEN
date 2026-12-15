// Send contact messages through the configured email service.

import emailjs from '@emailjs/browser';

// Validate EmailJS configuration.
export function getEmailConfigurationError(env) {
    const requiredVariables = [
        'VITE_EMAILJS_SERVICE_ID',
        'VITE_EMAILJS_TEMPLATE_ID',
        'VITE_EMAILJS_PUBLIC_KEY',
    ];

    const missingVariables = requiredVariables.filter((key) => {
        const value = env?.[key];

        return (
            !value?.trim() ||
            /^YOUR_.*_HERE$/i.test(value.trim())
        );
    });

    if (missingVariables.length > 0) {
        console.error(
            '[EmailJS] Missing configuration:',
            missingVariables
        );

        const configError = new Error(
            `EmailJS configuration is missing: ${missingVariables.join(', ')}`
        );

        configError.code = 'EMAILJS_CONFIG_MISSING';

        return configError;
    }

    return null;
}

// Handle EmailJS request errors.
function createEmailJsError(error) {
    const status = error?.status ?? 'Unknown';

    const providerText =
        error?.text ||
        error?.message ||
        'Unknown error';

    console.error('[EmailJS] Request failed:', {
        status,
        message: providerText,
    });

    const result = new Error(
        `EmailJS Error (${status}): ${providerText}`
    );

    result.code = `EMAILJS_HTTP_${status}`;
    result.status = status;
    result.cause = error;

    return result;
}

// Send the contact form message.
export async function sendContactMessage(
    { name, email, subject, message },
    options = {}
) {
    const env = options.env || import.meta.env;

    const configError = getEmailConfigurationError(env);

    if (configError) {
        throw configError;
    }

    const templateParams = {
        from_name: name,
        from_email: email,
        reply_to: email,
        subject,
        message,
    };

    try {
        const send =
            options.send ||
            ((...args) => emailjs.send(...args));

        return await send(
            env.VITE_EMAILJS_SERVICE_ID.trim(),
            env.VITE_EMAILJS_TEMPLATE_ID.trim(),
            templateParams,
            {
                publicKey:
                    env.VITE_EMAILJS_PUBLIC_KEY.trim(),
            }
        );
    } catch (error) {
        throw createEmailJsError(error);
    }
}