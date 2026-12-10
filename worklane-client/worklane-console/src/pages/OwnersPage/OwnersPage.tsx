import { useCallback, useState } from 'react';
import { FiEdit2, FiPlus, FiPower } from 'react-icons/fi';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { ConfirmDialog } from '../../components/ConfirmDialog/ConfirmDialog';
import { DataTable } from '../../components/DataTable/DataTable';
import { IconButton } from '../../components/IconButton/IconButton';
import { OwnerDrawer } from '../../components/OwnerDrawer/OwnerDrawer';
import { StatusBadge } from '../../components/StatusBadge/StatusBadge';
import { TEXT } from '../../constants/console';
import { useAuth } from '../../hooks/useAuth';
import { useFetch } from '../../hooks/useFetch';
import { ownerService } from '../../services';
import type { Owner } from '../../types/owner';
import { getErrorMessage } from '../../utils/error';
import { getInitials } from '../../utils/format';
import './OwnersPage.css';

type DrawerState = { owner?: Owner } | null;

export function OwnersPage() {
  const t = TEXT.owners;
  const { user } = useAuth();
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [target, setTarget] = useState<Owner | null>(null);
  const [acting, setActing] = useState(false);
  const [actionError, setActionError] = useState('');

  const load = useCallback(
    () => ownerService.listOwners().then((response) => response.data.items),
    [],
  );
  const { data, error, reload } = useFetch(load);

  const closeAndReload = () => {
    setDrawer(null);
    reload();
  };

  const toggleStatus = async () => {
    if (!target) return;
    setActing(true);
    setActionError('');
    try {
      await ownerService.setOwnerStatus(target.id, !target.isActive);
      setTarget(null);
      reload();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setActing(false);
    }
  };

  return (
    <div className="wl-owners">
      <header className="wl-owners__header">
        <div>
          <h1 className="wl-owners__title">{t.title}</h1>
          <p className="wl-owners__subtitle">{t.subtitle}</p>
        </div>
        <Button compact onClick={() => setDrawer({})}>
          <FiPlus aria-hidden="true" />
          {t.newOwner}
        </Button>
      </header>

      {error && <Alert message={error} />}

      <DataTable columns={t.columns} empty={TEXT.empty} isEmpty={!!data && data.length === 0}>
        {data?.map((owner) => {
          const isSuper = owner.role === 'SUPER';
          return (
            <tr key={owner.id} className="wl-owners__row">
              <td className="wl-owners__cell">
                <div className="wl-owners__person">
                  <span className="wl-owners__avatar">
                    {getInitials(owner.fullName || owner.username)}
                  </span>
                  <span className="wl-owners__name">{owner.fullName || owner.username}</span>
                  {isSuper && <span className="wl-owners__super">{t.superBadge}</span>}
                </div>
              </td>
              <td className="wl-owners__cell wl-owners__muted">{owner.username}</td>
              <td className="wl-owners__cell wl-owners__muted">
                {isSuper ? t.fullAccess : `${owner.permissions.length} permissions`}
              </td>
              <td className="wl-owners__cell">
                <StatusBadge
                  label={owner.isActive ? 'Active' : 'Inactive'}
                  tone={owner.isActive ? 'success' : 'neutral'}
                />
              </td>
              <td className="wl-owners__cell">
                <div className="wl-owners__actions">
                  {(!isSuper || owner.id === user?.id) && (
                    <IconButton label={TEXT.tenants.edit} onClick={() => setDrawer({ owner })}>
                      <FiEdit2 />
                    </IconButton>
                  )}
                  {!isSuper && (
                    <IconButton
                      label={owner.isActive ? t.deactivate : t.activate}
                      onClick={() => {
                        setActionError('');
                        setTarget(owner);
                      }}
                    >
                      <FiPower />
                    </IconButton>
                  )}
                </div>
              </td>
            </tr>
          );
        })}
      </DataTable>

      {drawer && (
        <OwnerDrawer
          owner={drawer.owner}
          onClose={() => setDrawer(null)}
          onSaved={closeAndReload}
        />
      )}
      {target && (
        <ConfirmDialog
          title={`${target.isActive ? t.deactivate : t.activate} ${target.fullName || target.username}?`}
          body={target.isActive ? t.deactivateBody : t.activateBody}
          confirmLabel={target.isActive ? t.deactivate : t.activate}
          danger={target.isActive}
          loading={acting}
          error={actionError}
          onConfirm={toggleStatus}
          onCancel={() => setTarget(null)}
        />
      )}
    </div>
  );
}
