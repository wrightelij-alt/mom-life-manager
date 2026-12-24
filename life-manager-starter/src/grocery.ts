export const groceryCategories=['produce','meat','dairy','pantry','frozen','household','other'] as const;
export type GroceryCategory=typeof groceryCategories[number];
export function validateGrocery(name:string,quantity:string,category:string):string|null {if(!name.trim())return 'Item name is required';if(name.trim().length>160)return 'Item name is too long';if(!quantity.trim())return 'Quantity is required';if(quantity.trim().length>60)return 'Quantity is too long';if(!groceryCategories.includes(category as GroceryCategory))return 'Invalid category';return null;}
