const CLASSIFICATIONS = ['Vegetarian', 'Non-vegetarian'];
const VERIFICATION_STATUSES = ['verified', 'incomplete', 'requires_confirmation'];

function isNonEmptyString(value, maxLength) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maxLength;
}

function validateEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateDish(payload) {
  const errors = [];
  if (!isNonEmptyString(payload.name, 150)) errors.push('name is required');
  if (payload.price === null || payload.price === undefined || (typeof payload.price === 'string' && !payload.price.trim())
      || !Number.isFinite(Number(payload.price)) || Number(payload.price) < 0) {
    errors.push('price must be a non-negative number');
  }
  if (!isNonEmptyString(payload.category, 60)) errors.push('category is required');
  if (payload.description !== undefined && typeof payload.description !== 'string') errors.push('description must be text');
  if (payload.imageUrl !== undefined && (typeof payload.imageUrl !== 'string' || payload.imageUrl.length > 2000)) errors.push('imageUrl must be text up to 2000 characters');
  if (payload.ingredients !== undefined && (!Array.isArray(payload.ingredients) || payload.ingredients.some((item) => typeof item !== 'string'))) {
    errors.push('ingredients must be an array of text values');
  }
  if (payload.allergens !== undefined && (!Array.isArray(payload.allergens) || payload.allergens.some((item) => !isNonEmptyString(item, 60)))) {
    errors.push('allergens must be an array of text values');
  }
  if (payload.classification !== undefined && !CLASSIFICATIONS.includes(payload.classification)) {
    errors.push(`classification must be one of: ${CLASSIFICATIONS.join(', ')}`);
  }
  if (payload.verificationStatus !== undefined && !VERIFICATION_STATUSES.includes(payload.verificationStatus)) {
    errors.push(`verificationStatus must be one of: ${VERIFICATION_STATUSES.join(', ')}`);
  }
  return errors;
}

module.exports = { isNonEmptyString, validateEmail, validateDish };
