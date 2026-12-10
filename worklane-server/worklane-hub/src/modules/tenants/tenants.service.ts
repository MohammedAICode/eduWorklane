import { prisma } from '../../db/prisma.js';
import { Prisma } from '../../generated/prisma/client.js';
import { TenantStatus } from '../../generated/prisma/enums.js';
import type {
  CreateTenantInput,
  ListTenantsInput,
  TenantStatusInput,
  UpdateTenantInput,
} from '../../schemas/tenant.schema.js';
import { AppError } from '../../utils/app-error.js';
import { HTTP_STATUS } from '../../utils/constants/http-status.js';
import { MESSAGES } from '../../utils/constants/messages.js';
import { OUTBOX_TYPES, RESERVED_SLUGS } from '../../utils/constants/tenant.js';

const notFound = () => new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.TENANT_NOT_FOUND);

const buildWhere = ({ status, search }: ListTenantsInput): Prisma.TenantWhereInput => ({
  ...(status && { status }),
  ...(search && {
    OR: [
      { name: { contains: search, mode: 'insensitive' } },
      { slug: { contains: search, mode: 'insensitive' } },
      { adminName: { contains: search, mode: 'insensitive' } },
      { adminEmail: { contains: search, mode: 'insensitive' } },
    ],
  }),
});

export const listTenants = async (query: ListTenantsInput) => {
  const where = buildWhere(query);
  const [items, total, grouped] = await Promise.all([
    prisma.tenant.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
    prisma.tenant.count({ where }),
    prisma.tenant.groupBy({
      by: ['status'],
      where: buildWhere({ ...query, status: undefined }),
      _count: true,
    }),
  ]);
  const counts = { ACTIVE: 0, PROVISIONING: 0, SUSPENDED: 0 };
  grouped.forEach((row) => {
    counts[row.status] = row._count;
  });
  return { items, total, page: query.page, pageSize: query.pageSize, counts };
};

export const createTenant = async ({ name, slug, admin }: CreateTenantInput) => {
  if ((RESERVED_SLUGS as readonly string[]).includes(slug)) {
    throw new AppError(HTTP_STATUS.CONFLICT, MESSAGES.SLUG_RESERVED);
  }
  if (await prisma.tenant.findUnique({ where: { slug } })) {
    throw new AppError(HTTP_STATUS.CONFLICT, MESSAGES.SLUG_TAKEN);
  }
  return prisma.$transaction(async (tx) => {
    const tenant = await tx.tenant.create({
      data: {
        name,
        slug,
        adminName: admin.fullName,
        adminEmail: admin.email,
        adminPhone: admin.phone,
      },
    });
    await tx.outbox.create({
      data: {
        type: OUTBOX_TYPES.ADMIN_PROVISION,
        idempotencyKey: `provision-admin:${tenant.id}`,
        payload: {
          tenantId: tenant.id,
          fullName: admin.fullName,
          email: admin.email,
          phone: admin.phone ?? null,
        },
      },
    });
    return tenant;
  });
};

export const updateTenant = async (id: string, { name, admin }: UpdateTenantInput) => {
  const found = await prisma.tenant.findUnique({ where: { id } });
  if (!found) throw notFound();
  return prisma.tenant.update({
    where: { id },
    data: {
      name,
      adminName: admin?.fullName,
      adminEmail: admin?.email,
      adminPhone: admin?.phone,
    },
  });
};

export const setTenantStatus = async (id: string, { status }: TenantStatusInput) => {
  const found = await prisma.tenant.findUnique({ where: { id } });
  if (!found) throw notFound();
  if (found.status === TenantStatus.PROVISIONING) {
    throw new AppError(HTTP_STATUS.CONFLICT, MESSAGES.TENANT_PENDING);
  }
  return prisma.tenant.update({ where: { id }, data: { status } });
};
