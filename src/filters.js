export const clean = (text) => text.toLowerCase().trim().replace(/\s+/g, ' ');

export const matches = (item, search, category) => {
  const hasText = clean(item.name).includes(clean(search))
    || clean(item.description).includes(clean(search));
  const hasCategory = category === 'All categories' || item.category === category;
  return hasText && hasCategory;
};
