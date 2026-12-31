/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS test harness loads transpiled modules in a VM. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function load(file, dependencies) {
  const source = fs.readFileSync(file, 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const testModule = { exports: {} };
  vm.runInNewContext(compiled, { module: testModule, exports: testModule.exports, require: name => {
    if (name in dependencies) return dependencies[name];
    return require(name);
  }, URL, Set, Error });
  return testModule.exports;
}

const validation = load('src/features/listings/validation.ts', {
  '@/features/discovery/data': { categories: ['Elektronika'] },
  '@/features/location/locations': { getLocation: id => id === 'UZB001' ? { id } : undefined },
});
const auth = load('src/features/listings/authorization.ts', { 'server-only': {}, './validation': validation });
const { createListingRepository } = load('src/features/listings/prisma-repository.ts', { 'server-only': {} });
const base = { title: 'Noutbuk', description: 'Yaxshi holatda foydalanilgan buyum.', category: 'Elektronika', locationId: 'UZB001', condition: 'GOOD', imageUrls: [] };

async function main() {
  assert.equal(validation.listingInputSchema.safeParse({ ...base, type: 'SALE' }).success, false);
  assert.equal(validation.listingInputSchema.safeParse({ ...base, type: 'RENTAL', rentalPrice: 0, rentalPeriod: 'DAILY', returnTerms: 'Kelishilgan tartibda qaytarish.' }).success, false);
  assert.equal(validation.listingInputSchema.safeParse({ ...base, type: 'REQUEST', fulfillmentTypes: [] }).success, false);
  assert.equal(validation.listingInputSchema.safeParse({ ...base, type: 'BARTER', exchangeWanted: 'Telefon', acceptsOther: true }).success, true);
  let writes = 0;
  const repo = { findOwned: async (_id, ownerId) => ownerId === 'owner' ? { id: 'c123456789012345678901234', status: 'ACTIVE' } : null, updateOwned: async () => { writes++; return 1; } };
  const operation = { id: 'c123456789012345678901234', action: 'PAUSE' };
  await assert.rejects(auth.mutateOwnedListing(repo, 'other', operation), /NOT_FOUND/);
  assert.equal(writes, 0);
  await auth.mutateOwnedListing(repo, 'owner', operation);
  assert.equal(writes, 1);
  await assert.rejects(auth.mutateOwnedListing({ ...repo, updateOwned: async () => 0 }, 'owner', operation), /CONFLICT/);
  let update;
  const scoped = createListingRepository({ findFirst: async () => ({ id: operation.id, status: 'ACTIVE' }), updateMany: async args => { update = args; return { count: 1 }; } });
  await auth.mutateOwnedListing(scoped, 'owner', { ...operation, action: 'EDIT' }, { ...base, type: 'BARTER', exchangeWanted: 'Telefon', acceptsOther: true });
  assert.equal(update.where.ownerId, 'owner');
  assert.equal(update.where.status, 'ACTIVE');
  assert.equal(update.data.status, 'PENDING_REVIEW');
  console.log('Listing validation and ownership checks passed.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
