import { useCallback, useEffect, useState } from 'react';
import { FiEdit2, FiPlus, FiPower, FiSearch } from 'react-icons/fi';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { ConfirmDialog } from '../../components/ConfirmDialog/ConfirmDialog';
import { DataTable } from '../../components/DataTable/DataTable';
import { FilterTabs } from '../../components/FilterTabs/FilterTabs';
import { IconButton } from '../../components/IconButton/IconButton';
import { Pagination } from '../../components/Pagination/Pagination';
import { StatusBadge } from '../../components/StatusBadge/StatusBadge';
import { TenantDrawer } from '../../components/TenantDrawer/TenantDrawer';
import { STATUS_LABELS, TEXT, TENANT_PAGE_SIZE, TENANT_TABS } from '../../constants/console';
import { PERMISSIONS } from '../../constants/permissions';
import { useAuth } from '../../hooks/useAuth';
import { useFetch } from '../../hooks/useFetch';
import { tenantService } from '../../services';
import type { Tenant, TenantStatus } from '../../types/tenant';
import { getErrorMessage } from '../../utils/error';
import { formatDate, getInitials } from '../../utils/format';
import { hasPermission } from '../../utils/permissions';
import './TenantsPage.css';

const TONES = { ACTIVE: 'success', PROVISIONING: 'warning', SUSPENDED: 'neutral' } as const;
const SEARCH_DELAY_MS = 300;

type DrawerState = { tenant?: Tenant } | null;

export function TenantsPage() {
  const t = TEXT.tenants;
  const { user } = useAuth();
  const [tab, setTab] = useState('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [target, setTarget] = useState<Tenant | null>(null);
  const [acting, setActing] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const load = useCallback(
    () =>
      tenantService
        .listTenants({
          status: tab === 'ALL' ? undefined : (tab as TenantStatus),
          search,
          page,
          pageSize: TENANT_PAGE_SIZE,
        })
        .then((response) => response.data),
    [tab, search, page],
  );
  const { data, error, reload } = useFetch(load);

  const counts = data?.counts;
  const tabs = TENANT_TABS.map(({ key, label }) => ({
    key,
    label,
    count: counts
      ? key === 'ALL'
        ? counts.ACTIVE + counts.PROVISIONING + counts.SUSPENDED
        : counts[key]
      : undefined,
  }));

  const changeTab = (key: string) => {
    setTab(key);
    setPage(1);
  };

  const closeAndReload = () => {
    setDrawer(null);
    reload();
  };

  const toggleStatus = async () => {
    if (!target) return;
    setActing(true);
    setActionError('');
    try {
      await tenantService.setTenantStatus(
        target.id,
        target.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE',
      );
      setTarget(null);
      reload();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setActing(false);
    }
  };

  const canUpdate = hasPermission(user, PERMISSIONS.TENANT_UPDATE);
  const canSuspend = hasPermission(user, PERMISSIONS.TENANT_SUSPEND);
  const deactivating = target?.status === 'ACTIVE';

  return (
    <div className="wl-tenants">
      <header className="wl-tenants__header">
        <div>
          <h1 className="wl-tenants__title">{t.title}</h1>
          <p className="wl-tenants__subtitle">{t.subtitle}</p>
        </div>
        {hasPermission(user, PERMISSIONS.TENANT_CREATE) && (
          <Button compact onClick={() => setDrawer({})}>
            <FiPlus aria-hidden="true" />
            {t.newTenant}
          </Button>
        )}
      </header>

      <div className="wl-tenants__toolbar">
        <FilterTabs tabs={tabs} active={tab} onChange={changeTab} />
        <label className="wl-tenants__search">
          <FiSearch aria-hidden="true" />
          <input
            type="search"
            value={searchInput}
            placeholder={t.search}
            aria-label={t.search}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </label>
      </div>

      {error && <Alert message={error} />}

      <DataTable
        columns={t.columns}
        empty={t.empty}
        isEmpty={!!data && data.items.length === 0}
        footer={
          data && (
            <Pagination
              page={data.page}
              pageSize={data.pageSize}
              total={data.total}
              onChange={setPage}
            />
          )
        }
      >
        {data?.items.map((tenant) => (
          <tr key={tenant.id} className="wl-tenants__row">
            <td className="wl-tenants__cell">
              <div className="wl-tenants__tenant">
                <span className="wl-tenants__logo">{getInitials(tenant.name)}</span>
                <div>
                  <p className="wl-tenants__name">{tenant.name}</p>
                  <p className="wl-tenants__sub">{tenant.slug}.worklane.app</p>
                </div>
              </div>
            </td>
            <td className="wl-tenants__cell">
              <p>{tenant.adminName}</p>
              <p className="wl-tenants__sub">{tenant.adminEmail}</p>
            </td>
            <td className="wl-tenants__cell">
              <StatusBadge label={STATUS_LABELS[tenant.status]} tone={TONES[tenant.status]} />
            </td>
            <td className="wl-tenants__cell wl-tenants__date">{formatDate(tenant.createdAt)}</td>
            <td className="wl-tenants__cell">
              <div className="wl-tenants__actions">
                {canUpdate && (
                  <IconButton label={t.edit} onClick={() => setDrawer({ tenant })}>
                    <FiEdit2 />
                  </IconButton>
                )}
                {canSuspend && (
                  <IconButton
                    label={tenant.status === 'SUSPENDED' ? t.activate : t.deactivate}
                    disabled={tenant.status === 'PROVISIONING'}
                    title={tenant.status === 'PROVISIONING' ? t.pendingHint : undefined}
                    onClick={() => {
                      setActionError('');
                      setTarget(tenant);
                    }}
                  >
                    <FiPower />
                  </IconButton>
                )}
              </div>
            </td>
          </tr>
        ))}
      </DataTable>

      {drawer && (
        <TenantDrawer
          tenant={drawer.tenant}
          onClose={() => setDrawer(null)}
          onSaved={closeAndReload}
        />
      )}
      {target && (
        <ConfirmDialog
          title={deactivating ? t.deactivateTitle(target.name) : `${t.activate} ${target.name}?`}
          body={deactivating ? t.deactivateBody : t.activateBody}
          confirmLabel={deactivating ? t.deactivate : t.activate}
          danger={deactivating}
          loading={acting}
          error={actionError}
          onConfirm={toggleStatus}
          onCancel={() => setTarget(null)}
        />
      )}
    </div>
  );
}
