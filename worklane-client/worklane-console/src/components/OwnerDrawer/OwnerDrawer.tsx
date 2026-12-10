import { type FormEvent, useState } from 'react';
import { TEXT } from '../../constants/console';
import { PERMISSION_OPTIONS } from '../../constants/permissions';
import { ownerService } from '../../services';
import type { Owner } from '../../types/owner';
import { getErrorMessage } from '../../utils/error';
import { Alert } from '../Alert/Alert';
import { Button } from '../Button/Button';
import { Drawer } from '../Drawer/Drawer';
import { TextField } from '../TextField/TextField';
import './OwnerDrawer.css';

interface OwnerDrawerProps {
  owner?: Owner;
  onClose: () => void;
  onSaved: () => void;
}

export function OwnerDrawer({ owner, onClose, onSaved }: OwnerDrawerProps) {
  const t = TEXT.owners;
  const isSuper = owner?.role === 'SUPER';
  const [fullName, setFullName] = useState(owner?.fullName ?? '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [permissions, setPermissions] = useState<string[]>(owner?.permissions ?? []);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const toggle = (value: string) =>
    setPermissions((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (owner) await ownerService.updateOwner(owner.id, { fullName, permissions });
      else await ownerService.createOwner({ fullName, username, password, permissions });
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <Drawer
      title={owner ? t.editTitle : t.createTitle}
      subtitle={owner ? t.editSubtitle : t.createSubtitle}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" compact type="button" onClick={onClose}>
            {TEXT.tenants.cancel}
          </Button>
          <Button compact type="submit" form="owner-form" loading={saving}>
            {owner ? t.save : t.create}
          </Button>
        </>
      }
    >
      <form id="owner-form" className="wl-owner-form" onSubmit={submit}>
        {error && <Alert message={error} />}
        <TextField
          label={t.fullName}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        {!owner && (
          <>
            <TextField
              label={t.username}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <TextField
              label={t.password}
              type="password"
              hint={t.passwordHint}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </>
        )}
        <fieldset className="wl-owner-form__permissions">
          <legend className="wl-owner-form__legend">{t.permissions}</legend>
          {isSuper ? (
            <p className="wl-owner-form__full">{t.fullAccess}</p>
          ) : (
            PERMISSION_OPTIONS.map((option) => (
              <label key={option.value} className="wl-owner-form__option">
                <input
                  type="checkbox"
                  checked={permissions.includes(option.value)}
                  onChange={() => toggle(option.value)}
                />
                {option.label}
              </label>
            ))
          )}
        </fieldset>
      </form>
    </Drawer>
  );
}
