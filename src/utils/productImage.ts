/**
 * Общий выбор URL картинки товара по категории (карточка и модалка описания).
 * Один и тот же товар всегда получает один и тот же URL.
 */
const ROLL_IMAGES = [
  'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=400',
  'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400',
  'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=400',
  'https://images.unsplash.com/photo-1553621042-f6e147245754?w=400',
  'https://images.unsplash.com/photo-1580822184713-fc5400e7fe10?w=400',
  'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400',
];
const DESSERT_IMAGES = [
  'https://images.unsplash.com/photo-1533134242443-d4e21543e3c3?w=400',
  'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400',
  'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400',
  'https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=400',
  'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400',
  'https://images.unsplash.com/photo-1556909212-d5b604d0c90d?w=400',
];
const PIZZA_IMAGES = [
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400',
  'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400',
  'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=400',
  'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=400',
  'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400',
  'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400',
];
const DRINK_IMAGES = [
  'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=400',
  'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400',
  'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400',
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400',
  'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400',
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400',
];
const SNACK_IMAGES = [
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
  'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=400',
  'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=400',
  'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400',
  'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400',
  'https://images.unsplash.com/photo-1562967916-eb82221dfb92?w=400',
];
const ADDITION_IMAGES = [
  'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=400',
  'https://images.unsplash.com/photo-1562967916-eb82221dfb92?w=400',
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
  'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=400',
];

const CATEGORY_IMAGES: Record<string, string[]> = {
  '0': ROLL_IMAGES,
  '1': ROLL_IMAGES,
  '2': ROLL_IMAGES,
  '3': ROLL_IMAGES,
  '4': ROLL_IMAGES,
  '5': ROLL_IMAGES,
  '6': ROLL_IMAGES,
  '7': PIZZA_IMAGES,
  '8': DRINK_IMAGES,
  '9': SNACK_IMAGES,
  '10': DESSERT_IMAGES,
  '11': ADDITION_IMAGES,
};

export function getProductImageUrl(itemId: string, categoryId: string): string {
  const pool = CATEGORY_IMAGES[categoryId] ?? ROLL_IMAGES;
  let n = 0;
  for (let i = 0; i < itemId.length; i++) n = (n + itemId.charCodeAt(i)) % pool.length;
  return pool[n];
}
