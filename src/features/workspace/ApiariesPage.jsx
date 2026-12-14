
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAppData } from '../../context/appDataContext';

import {
    Badge,
    EmptyState,
    PageTitle,
    SearchBox
} from '../../components/common/UI';

import { useDialog } from '../../components/common/useDialog';
import { id, validCoordinates } from './workspaceUtils';

import './workspace.css';

// Add or edit an apiary.
function ApiaryForm({ initial, onSave, onClose }) {
    const dialogRef = useDialog(onClose);
    const [error, setError] = useState('');

    // Validate and save the apiary.
    function submit(event) {
        event.preventDefault();
        setError('');

        const data = new FormData(event.currentTarget);

        const name = String(data.get('name')).trim();
        const location = String(data.get('location')).trim();

        const coordinates = String(
            data.get('coordinates') || ''
        ).trim();

        if (!name || !location) {
            setError('أدخل اسم المنحل وموقعه.');
            return;
        }

        if (coordinates && !validCoordinates(coordinates)) {
            setError('أدخل خط العرض وخط الطول بصورة صحيحة.');
            return;
        }

        onSave({
            ...initial,
            name,
            location,
            coordinates
        });
    }

    return (
        <div
            className="modal-backdrop"
            role="presentation"
            onMouseDown={event => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >

            <form
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="apiary-form-title"
                tabIndex={-1}
                className="modal-card"
                onSubmit={submit}
            >

                <button
                    type="button"
                    className="modal-close"
                    onClick={onClose}
                    aria-label="إغلاق"
                >
                    ×
                </button>

                <span className="eyebrow">
                    إدارة المواقع
                </span>

                <h2 id="apiary-form-title">
                    {initial
                        ? 'تعديل بيانات المنحل'
                        : 'إضافة منحل جديد'}
                </h2>

                <label className="form-field">
                    اسم المنحل

                    <input
                        className="app-input"
                        name="name"
                        defaultValue={initial?.name || ''}
                        required
                        placeholder="مثال: منحل السدر"
                    />
                </label>

                <label className="form-field">
                    الموقع

                    <input
                        className="app-input"
                        name="location"
                        defaultValue={initial?.location || ''}
                        required
                        placeholder="المدينة، المنطقة"
                    />
                </label>

                <label className="form-field">
                    الإحداثيات (اختياري)

                    <input
                        className="app-input"
                        name="coordinates"
                        defaultValue={initial?.coordinates || ''}
                        placeholder="21.10, 40.31"
                        dir="ltr"
                    />
                </label>

                {error && (
                    <p role="alert" className="form-error">
                        {error}
                    </p>
                )}

                <div className="form-actions">

                    <button
                        type="submit"
                        className="app-button app-button--primary"
                    >
                        حفظ المنحل
                    </button>

                    <button
                        type="button"
                        className="app-button app-button--secondary"
                        onClick={onClose}
                    >
                        إلغاء
                    </button>

                </div>

            </form>

        </div>
    );
}

// Display and manage apiaries.
export function ApiariesPage() {
    const {
        apiaries,
        setApiaries,
        updateWorkspace
    } = useAppData();

    const [searchParams, setSearchParams] = useSearchParams();

    const [search, setSearch] = useState('');

    const [form, setForm] = useState(() =>
        searchParams.get('new') === '1' ? {} : null
    );

    const query = searchParams.toString();
    const [previousQuery, setPreviousQuery] = useState(query);

    // Open the add form when following a new shortcut.
    if (query !== previousQuery) {
        setPreviousQuery(query);

        if (searchParams.get('new') === '1') {
            setForm({});
        }
    }

    // Filter apiaries by name or location.
    const filtered = apiaries.filter(apiary =>
        `${apiary.name} ${apiary.location}`.includes(search.trim())
    );

    // Save only the editable apiary fields.
    function save(record) {
        const { name, location, coordinates } = record;

        if (record.id) {

            setApiaries(old =>
                old.map(item =>
                    item.id === record.id
                        ? { ...item, name, location, coordinates }
                        : item
                )
            );

        } else {

            const newApiary = {
                id: id(),
                name,
                location,
                coordinates,
                hives: []
            };

            setApiaries(old => [newApiary, ...old]);
        }

        setForm(null);
        setSearchParams({});
    }

    // Remove the apiary and its related records.
    function remove(apiary) {
        if (!window.confirm(
            `حذف ${apiary.name} وخلاياه وسجلاتها المرتبطة؟`
        )) {
            return;
        }

        updateWorkspace(old => ({
            apiaries: old.apiaries.filter(
                item => item.id !== apiary.id
            ),
            alerts: old.alerts.filter(
                item => item.apiaryId !== apiary.id
            ),
            inspections: old.inspections.filter(
                item => item.apiaryId !== apiary.id
            )
        }));
    }

    return (
        <div className="page-stack">

            <PageTitle
                eyebrow="إدارة المواقع"
                title="المناحل والخلايا"
                description="أدر مواقع المناحل وتابع الخلايا والسجلات المرتبطة بكل موقع."
                action={
                    <button
                        className="app-button app-button--primary"
                        onClick={() => setForm({})}
                    >
                        ＋ إضافة منحل
                    </button>
                }
            />

            {/* Search apiaries */}
            <div className="toolbar">

                <SearchBox
                    value={search}
                    onChange={setSearch}
                    placeholder="ابحث باسم المنحل أو الموقع"
                />

                <span className="toolbar-note">
                    {filtered.length} من {apiaries.length} مناحل
                </span>

            </div>

            {/* Apiary cards */}
            {filtered.length > 0 ? (

                <div className="apiary-grid">

                    {filtered.map(apiary => (
                        <article
                            className="apiary-card"
                            key={apiary.id}
                        >

                            <div className="apiary-card__top">

                                <span className="apiary-card__icon">
                                    ⬡
                                </span>

                                <Badge tone="healthy">
                                    {apiary.hives.length} خلايا
                                </Badge>

                            </div>

                            <h2>{apiary.name}</h2>

                            <p className="apiary-card__location">
                                ⌖ {apiary.location}
                            </p>

                            <div className="apiary-card__metrics">

                                <span>
                                    <small>الخلايا</small>

                                    <strong>
                                        {apiary.hives.length}
                                    </strong>
                                </span>

                                <span>
                                    <small>تحتاج متابعة</small>

                                    <strong>
                                        {apiary.hives.filter(
                                            hive => hive.status !== 'healthy'
                                        ).length}
                                    </strong>
                                </span>

                            </div>

                            {/* Apiary actions */}
                            <div className="apiary-card__actions">

                                <Link
                                    className="app-button app-button--primary"
                                    to={`/apiaries/${apiary.id}`}
                                >
                                    عرض التفاصيل ←
                                </Link>

                                <button
                                    className="app-button app-button--secondary"
                                    onClick={() => setForm(apiary)}
                                >
                                    تعديل
                                </button>

                                <button
                                    className="icon-action icon-action--danger"
                                    onClick={() => remove(apiary)}
                                    aria-label={`حذف ${apiary.name}`}
                                >
                                    ⌫
                                </button>

                            </div>

                        </article>
                    ))}

                </div>

            ) : (

                <EmptyState
                    title={
                        search
                            ? 'لم نعثر على مناحل'
                            : 'لا توجد مناحل بعد'
                    }
                    text={
                        search
                            ? 'جرّب كلمات بحث أخرى.'
                            : 'أضف أول منحل لتنظيم خلاياك.'
                    }
                    action={
                        !search && (
                            <button
                                className="app-button app-button--primary"
                                onClick={() => setForm({})}
                            >
                                إضافة منحل
                            </button>
                        )
                    }
                />

            )}

            {/* Add or edit form */}
            {form !== null && (
                <ApiaryForm
                    initial={form.id ? form : null}
                    onSave={save}
                    onClose={() => {
                        setForm(null);
                        setSearchParams({});
                    }}
                />
            )}

        </div>
    );
}
