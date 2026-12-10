import { type FormEvent, useState } from 'react';
import { TEXT, WORKSPACE_DOMAIN } from '../../constants/console';
import { tenantService } from '../../services';
import type { Tenant } from '../../types/tenant';
import { getErrorMessage } from '../../utils/error';
import { Alert } from '../Alert/Alert';
import { Button } from '../Button/Button';
import { Drawer } from '../Drawer/Drawer';
import { TextField } from '../TextField/TextField';
import './TenantDrawer.css';

interface TenantDrawerProps {
  tenant?: Tenant;
  onClose: () => void;
  onSaved: () => void;
}

const toSlug = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30);

export function TenantDrawer({ tenant, onClose, onSaved }: TenantDrawerProps) {
  const t = TEXT.tenants;
  const [name, setName] = useState(tenant?.name ?? '');
  const [slug, setSlug] = useState(tenant?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(false);
  const [fullName, setFullName] = useState(tenant?.adminName ?? '');
  const [email, setEmail] = useState(tenant?.adminEmail ?? '');
  const [phone, setPhone] = useState(tenant?.adminPhone ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const changeName = (value: string) => {
    setName(value);
    if (!tenant && !slugTouched) setSlug(toSlug(value));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    const admin = { fullName, email, phone: phone || undefined };
    try {
      if (tenant) await tenantService.updateTenant(tenant.id, { name, admin });
      else await tenantService.createTenant({ name, slug, admin });
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <Drawer
      title={tenant ? t.editTitle : t.createTitle}
      subtitle={tenant ? t.editSubtitle : t.createSubtitle}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" compact type="button" onClick={onClose}>
            {t.cancel}
          </Button>
          <Button compact type="submit" form="tenant-form" loading={saving}>
            {tenant ? t.save : t.create}
          </Button>
        </>
      }
    >
      <form id="tenant-form" className="wl-tenant-form" onSubmit={submit}>
        {error && <Alert message={error} />}
        <section className="wl-tenant-form__section">
          <div>
            <h3 className="wl-tenant-form__heading">{t.details}</h3>
            <p className="wl-tenant-form__hint">{t.detailsHint}</p>
          </div>
          <TextField
            label={t.name}
            value={name}
            onChange={(e) => changeName(e.target.value)}
            required
          />
          <TextField
            label={t.slug}
            value={slug}
            suffix={WORKSPACE_DOMAIN}
            hint={t.slugHint}
            disabled={!!tenant}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value.toLowerCase());
            }}
            required
          />
        </section>
        <section className="wl-tenant-form__section">
          <div>
            <h3 className="wl-tenant-form__heading">{t.admin}</h3>
            <p className="wl-tenant-form__hint">{t.adminHint}</p>
          </div>
          <TextField
            label={t.adminName}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <TextField
            label={t.adminEmail}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <TextField
            label={t.adminPhone}
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </section>
      </form>
    </Drawer>
  );
}
