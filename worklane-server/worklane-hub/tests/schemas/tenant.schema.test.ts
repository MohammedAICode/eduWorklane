import { describe, expect, it } from 'vitest';
import {
  createTenantSchema,
  listTenantsSchema,
  tenantStatusSchema,
  updateTenantSchema,
} from '../../src/schemas/tenant.schema.js';

const valid = {
  name: 'Smile School',
  slug: 'smile-school',
  admin: { fullName: 'Rahul Mehta', email: 'Rahul@School.in' },
};

describe('tenant schemas', () => {
  it('accepts a valid tenant and lowercases the email', () => {
    expect(createTenantSchema.parse(valid).admin.email).toBe('rahul@school.in');
  });

  it.each(['ab', 'Bad Slug', '-start', 'end-', 'double--dash', 'a'.repeat(31)])(
    'rejects slug %s',
    (slug) => {
      expect(createTenantSchema.safeParse({ ...valid, slug }).success).toBe(false);
    },
  );

  it('rejects a bad email and phone', () => {
    expect(
      createTenantSchema.safeParse({ ...valid, admin: { ...valid.admin, email: 'x' } }).success,
    ).toBe(false);
    expect(
      createTenantSchema.safeParse({ ...valid, admin: { ...valid.admin, phone: 'abc' } }).success,
    ).toBe(false);
  });

  it('requires at least one field on update', () => {
    expect(updateTenantSchema.safeParse({}).success).toBe(false);
    expect(updateTenantSchema.safeParse({ name: 'New name' }).success).toBe(true);
  });

  it('only allows ACTIVE or SUSPENDED as a manual status', () => {
    expect(tenantStatusSchema.safeParse({ status: 'PROVISIONING' }).success).toBe(false);
    expect(tenantStatusSchema.safeParse({ status: 'SUSPENDED' }).success).toBe(true);
  });

  it('applies list defaults', () => {
    expect(listTenantsSchema.parse({})).toMatchObject({ page: 1, pageSize: 8 });
  });
});
