'use client';

import React, { useState } from 'react';
import PhoneNumberInput from './PhoneNumberInput';
import { Tag, MapPin, Building2, Navigation, ChevronDown, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { parsePhone } from '@/lib/phone';
import { useT } from '../context/LocaleContext';

const UAE_EMIRATES = [
  'Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman',
  'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah',
];

const lbl = {
  display: 'block',
  fontSize: '13px',
  fontWeight: '500',
  color: '#111114',
  marginBottom: '6px',
};

const opt = { fontWeight: 400, textTransform: 'none', letterSpacing: 0, color: '#6b6b73', fontSize: '12px' };

const baseField = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: '12px',
  color: '#111114',
  fontSize: '16px', // 16px+ stops iPhones zooming into the field
  outline: 'none',
  transition: 'border-color 0.2s, box-shadow 0.2s, background 0.2s',
  appearance: 'none',
  WebkitAppearance: 'none',
};

const fieldStyle = (hasError) => ({
  ...baseField,
  border: hasError ? '1px solid rgba(252,165,165,0.9)' : '1px solid #d9d9de',
  background: hasError ? 'rgba(255,242,242,0.7)' : 'rgba(255,255,255,0.6)',
});

const focus = (hasError) => ({
  onFocus: e => {
    e.target.style.borderColor = hasError ? 'rgba(252,165,165,0.9)' : '#111114';
    e.target.style.boxShadow = hasError ? '0 0 0 3px rgba(252,165,165,0.15)' : '0 0 0 3px rgba(17,17,20,0.08)';
  },
  onBlur: e => {
    e.target.style.borderColor = hasError ? 'rgba(252,165,165,0.9)' : '#d9d9de';
    e.target.style.boxShadow = 'none';
  },
});

function FieldError({ message }) {
  if (!message) return null;
  return (
    <motion.p
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.18 }}
      className="flex items-center gap-1.5 mt-1.5"
      style={{ color: 'rgb(220,38,38)', fontSize: '11px', fontWeight: 600 }}
    >
      <span className="w-1 h-1 rounded-full bg-red-500 inline-block shrink-0" />
      {message}
    </motion.p>
  );
}

export default function AddressInputForm({ initialData, onSave, onCancel }) {
  const t = useT();
  const [form, setForm] = useState({
    addressLabel:  initialData?.addressLabel  || '',
    customerPhone: initialData?.customerPhone || initialData?.customer_phone || '',
    addressLine1:  initialData?.addressLine1  || initialData?.address_line1  || '',
    apartment:     initialData?.apartment     || '',
    city:          initialData?.city          || '',
    state:         initialData?.state         || '',
    country:       'United Arab Emirates',
    latitude:      null,
    longitude:     null,
    isDefault:     initialData?.isDefault     || false,
    zipCode:       initialData?.zipCode       || initialData?.zip_code || '0000',
    landmark:      '',
  });

  const [errors, setErrors]       = useState({});
  const [saving, setSaving]       = useState(false);
  const [saveError, setSaveError] = useState(null);

  const set = e => {
    const { name, value, type, checked } = e.target;
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors(p => { const n = { ...p }; delete n[name]; return n; });
    if (saveError) setSaveError(null);
  };

  const validate = () => {
    const errs = {};
    if (!form.city)                { errs.city          = t('Please select an emirate'); }
    if (!form.state.trim())        { errs.state         = t('Area / community is required'); }
    if (!form.addressLine1.trim()) { errs.addressLine1  = t('Building / villa / street is required'); }
    // parsePhone carries the reason, so the customer is told what is wrong with
    // the number rather than just that something is.
    const phone = parsePhone(form.customerPhone);
    if (!phone.ok)                 { errs.customerPhone = phone.reason; }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSaving(true);
    setSaveError(null);

    const { landmark, ...rest } = form;
    const addressLine1 = landmark.trim()
      ? `${rest.addressLine1} (Near ${landmark.trim()})`
      : rest.addressLine1;

    // Store the canonical E.164 form, never whatever shape was typed.
    const customerPhone = parsePhone(rest.customerPhone).e164;

    try {
      await onSave({ ...rest, addressLine1, customerPhone });
      // Parent closes the modal on success — saving stays true until unmount
    } catch (err) {
      setSaveError(t(err?.message || 'Something went wrong. Please try again.'));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="space-y-5">

        {/* ── Row 1: Emirate + Area ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          <div>
            <label style={lbl}>
              {t('Emirate')} <span style={{ color: '#6b6b73' }}>*</span>
            </label>
            <div className="relative">
              <MapPin size={13} className="absolute start-3 top-[13px] pointer-events-none" style={{ color: errors.city ? 'rgb(220,38,38)' : '#6b6b73' }} />
              <ChevronDown size={13} className="absolute end-3 top-[13px] pointer-events-none" style={{ color: errors.city ? 'rgb(220,38,38)' : '#6b6b73' }} />
              <select
                name="city"
                value={form.city}
                onChange={set}
                style={{ ...fieldStyle(!!errors.city), paddingInlineStart: '34px', paddingInlineEnd: '32px', cursor: 'pointer' }}
                {...focus(!!errors.city)}
              >
                <option value="">{t('Select emirate…')}</option>
                {/* Stored in English (couriers read it); shown in the visitor's language */}
                {UAE_EMIRATES.map(em => (
                  <option key={em} value={em}>{t(em)}</option>
                ))}
              </select>
            </div>
            <AnimatePresence><FieldError message={errors.city} /></AnimatePresence>
          </div>

          <div>
            <label style={lbl}>
              {t('Area / Community')} <span style={{ color: '#6b6b73' }}>*</span>
            </label>
            <input
              name="state"
              value={form.state}
              onChange={set}
              placeholder={t('e.g. Jumeirah, JBR, Mirdif, Al Nahyan')}
              style={fieldStyle(!!errors.state)}
              {...focus(!!errors.state)}
            />
            <AnimatePresence><FieldError message={errors.state} /></AnimatePresence>
          </div>
        </div>

        {/* ── Row 2: Building / Villa / Street ── */}
        <div>
          <label style={lbl}>
            {t('Building / Villa / Street')} <span style={{ color: '#6b6b73' }}>*</span>
          </label>
          <div className="relative">
            <Building2 size={13} className="absolute start-3 top-[13px] pointer-events-none" style={{ color: errors.addressLine1 ? 'rgb(220,38,38)' : '#6b6b73' }} />
            <input
              name="addressLine1"
              value={form.addressLine1}
              onChange={set}
              placeholder={t('e.g. Al Fattan Tower, Villa 23, Shk Zayed Rd')}
              style={{ ...fieldStyle(!!errors.addressLine1), paddingInlineStart: '34px' }}
              {...focus(!!errors.addressLine1)}
            />
          </div>
          <AnimatePresence><FieldError message={errors.addressLine1} /></AnimatePresence>
        </div>

        {/* ── Row 3: Floor / Apt + Nearest Landmark ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          <div>
            <label style={lbl}>
              {t('Floor / Apartment')} <span style={opt}>{t('optional')}</span>
            </label>
            <input
              name="apartment"
              value={form.apartment}
              onChange={set}
              placeholder={t('e.g. Floor 5, Apt 501, Unit B')}
              style={fieldStyle(false)}
              {...focus(false)}
            />
          </div>

          <div>
            <label style={lbl}>
              {t('Nearest Landmark')} <span style={opt}>{t('optional')}</span>
            </label>
            <div className="relative">
              <Navigation size={13} className="absolute start-3 top-[13px] pointer-events-none" style={{ color: '#6b6b73' }} />
              <input
                name="landmark"
                value={form.landmark}
                onChange={set}
                placeholder={t('e.g. Near Mall of Emirates')}
                style={{ ...fieldStyle(false), paddingInlineStart: '34px' }}
                {...focus(false)}
              />
            </div>
          </div>
        </div>

        {/* ── Divider ── */}
        <div style={{ borderTop: '1px solid #ececec', margin: '4px 0' }} />

        {/* ── Phone ── */}
        <div>
          <label style={lbl}>
            {t('Phone Number')} <span style={{ color: '#6b6b73' }}>*</span>
          </label>
          {/* The input renders its own error styling and message, including the
              submit-time one we hand it, so there is no second FieldError here. */}
          <PhoneNumberInput
            value={form.customerPhone}
            onChange={set}
            error={errors.customerPhone}
            required
          />
        </div>

        {/* ── Label + Default ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">

          <div>
            <label style={lbl}>
              {t('Address Label')} <span style={opt}>{t('optional')}</span>
            </label>
            <div className="relative">
              <Tag size={13} className="absolute start-3 top-[13px] pointer-events-none" style={{ color: '#6b6b73' }} />
              <input
                name="addressLabel"
                value={form.addressLabel}
                onChange={set}
                placeholder={t('e.g. Home, Office, Villa…')}
                style={{ ...fieldStyle(false), paddingInlineStart: '34px' }}
                {...focus(false)}
              />
            </div>
          </div>

          <label
            className="flex items-center gap-3 cursor-pointer rounded-xl px-4 py-3"
            style={{ background: '#f6f5f2', border: '1px solid #ececec' }}
          >
            <input
              type="checkbox"
              name="isDefault"
              checked={form.isDefault}
              onChange={set}
              className="w-4 h-4 rounded"
              style={{ accentColor: '#111114' }}
            />
            <span className="text-[13px] font-medium text-[#111114]">{t('Set as primary address')}</span>
          </label>
        </div>

        {/* ── API save error banner ── */}
        <AnimatePresence>
          {saveError && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2.5 px-4 py-3 rounded-2xl"
              style={{
                background: 'rgba(254,226,226,0.75)',
                border: '1px solid rgba(252,165,165,0.45)',
                color: 'rgb(185,28,28)',
              }}
            >
              <AlertCircle size={15} className="shrink-0" />
              <span style={{ fontSize: '12px', fontWeight: 600 }}>{saveError}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Buttons ── */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="flex-1 h-12 rounded-full text-[14px] font-semibold transition-colors hover:bg-[#f6f5f2] active:scale-[0.98] disabled:opacity-40"
            style={{
              border: '1px solid #d9d9de',
              color: '#111114',
              background: '#ffffff',
            }}
          >
            {t('Cancel')}
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex-1 h-12 rounded-full bg-[#111114] text-white text-[14px] font-semibold transition-colors hover:bg-[#2a2a31] active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                {t('Saving…')}
              </>
            ) : (
              t('Save Address')
            )}
          </button>
        </div>

      </div>
    </form>
  );
}
