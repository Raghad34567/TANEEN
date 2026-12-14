
import { useState } from 'react';
import { useAuth } from '../../context/authContext';
import { PageTitle, Panel } from '../../components/common/UI';

import './workspace.css';
import './ProfilePage.css';

export function ProfilePage() {
    const { user, updateName, changePassword } = useAuth();

    const [name, setName] = useState(user.name || '');
    const [nameError, setNameError] = useState('');
    const [nameSuccess, setNameSuccess] = useState('');

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');

    const [savingName, setSavingName] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);

    // Save the user's name
    async function handleNameSubmit(event) {
        event.preventDefault();

        setNameError('');
        setNameSuccess('');

        if (name.trim().length < 2) {
            setNameError('أدخل الاسم الكامل بشكل صحيح.');
            return;
        }

        setSavingName(true);

        try {
            const error = await updateName(name);

            if (error) {
                setNameError(error);
            } else {
                setNameSuccess('تم تحديث الاسم بنجاح.');
            }
        } catch {
            setNameError('تعذر حفظ البيانات.');
        } finally {
            setSavingName(false);
        }
    }

    // Validate and change the password
    async function handlePasswordSubmit(event) {
        event.preventDefault();

        setPasswordError('');
        setPasswordSuccess('');

        if (!currentPassword) {
            setPasswordError('أدخل كلمة المرور الحالية.');
            return;
        }

        if (newPassword.length < 6) {
            setPasswordError('يجب أن تتكون كلمة المرور من ٦ أحرف على الأقل.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setPasswordError('كلمتا المرور غير متطابقتين.');
            return;
        }

        if (currentPassword === newPassword) {
            setPasswordError('اختر كلمة مرور مختلفة عن الحالية.');
            return;
        }

        setSavingPassword(true);

        try {
            const error = await changePassword(
                currentPassword,
                newPassword
            );

            if (error) {
                setPasswordError(error);
            } else {
                setPasswordSuccess('تم تغيير كلمة المرور بنجاح.');

                // Clear the password fields
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
            }
        } catch {
            setPasswordError('تعذر تغيير كلمة المرور.');
        } finally {
            setSavingPassword(false);
        }
    }

    return (
        <div className="page-stack">

            <PageTitle
                eyebrow="إدارة الحساب"
                title="الملف الشخصي"
                description="أدر بيانات حسابك وإعدادات الأمان."
            />

            {/* User information */}
            <div className="profile-summary">

                <div className="profile-avatar">
                    {(user.name || 'ن').charAt(0)}
                </div>

                <div>
                    <h2>{user.name || 'النحّال'}</h2>
                    <p dir="ltr">{user.email}</p>
                </div>

            </div>

            <div className="profile-grid">

                {/* Personal information form */}
                <Panel title="المعلومات الشخصية">

                    <form
                        className="profile-form"
                        onSubmit={handleNameSubmit}
                    >

                        <label className="form-field">
                            الاسم الكامل

                            <input
                                className="app-input"
                                type="text"
                                value={name}
                                onChange={(event) =>
                                    setName(event.target.value)
                                }
                                autoComplete="name"
                                required
                            />
                        </label>

                        <label className="form-field">
                            البريد الإلكتروني

                            <input
                                className="app-input"
                                type="email"
                                value={user.email || ''}
                                readOnly
                                dir="ltr"
                            />
                        </label>

                        {nameError && (
                            <p className="form-error" role="alert">
                                {nameError}
                            </p>
                        )}

                        {nameSuccess && (
                            <p className="profile-success" role="status">
                                {nameSuccess}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="app-button app-button--primary"
                            disabled={savingName}
                        >
                            {savingName
                                ? 'جارٍ الحفظ...'
                                : 'حفظ التغييرات'}
                        </button>

                    </form>

                </Panel>

                {/* Change password form */}
                <Panel title="تغيير كلمة المرور">

                    <form
                        className="profile-form"
                        onSubmit={handlePasswordSubmit}
                    >

                        <label className="form-field">
                            كلمة المرور الحالية

                            <input
                                className="app-input"
                                type="password"
                                value={currentPassword}
                                onChange={(event) =>
                                    setCurrentPassword(event.target.value)
                                }
                                autoComplete="current-password"
                                required
                            />
                        </label>

                        <label className="form-field">
                            كلمة المرور الجديدة

                            <input
                                className="app-input"
                                type="password"
                                value={newPassword}
                                onChange={(event) =>
                                    setNewPassword(event.target.value)
                                }
                                autoComplete="new-password"
                                minLength={6}
                                required
                            />
                        </label>

                        <label className="form-field">
                            تأكيد كلمة المرور الجديدة

                            <input
                                className="app-input"
                                type="password"
                                value={confirmPassword}
                                onChange={(event) =>
                                    setConfirmPassword(event.target.value)
                                }
                                autoComplete="new-password"
                                required
                            />
                        </label>

                        {passwordError && (
                            <p className="form-error" role="alert">
                                {passwordError}
                            </p>
                        )}

                        {passwordSuccess && (
                            <p className="profile-success" role="status">
                                {passwordSuccess}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="app-button app-button--primary"
                            disabled={savingPassword}
                        >
                            {savingPassword
                                ? 'جارٍ التحديث...'
                                : 'تغيير كلمة المرور'}
                        </button>

                    </form>

                </Panel>

            </div>

        </div>
    );
}
