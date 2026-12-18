import slugify from 'slugify';

export async function uniqueSlug(Model, text, excludeId) {
  const base = slugify(String(text), { lower: true, strict: true }) || 'item';
  let slug = base;
  let i = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await Model.exists({ slug, ...(excludeId && { _id: { $ne: excludeId } }) })) slug = `${base}-${++i}`;
  return slug;
}

export function addSlugHook(schema, sourceField) {
  schema.pre('validate', async function () {
    if (!this.slug && this[sourceField]) this.slug = await uniqueSlug(this.constructor, this[sourceField], this._id);
  });
}
