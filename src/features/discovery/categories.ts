export const subcategories: readonly (readonly string[])[] = [
 ['Quloqchin','Karnay','Televizor'], ['Smartfon','Planshet','Quvvatlagich'], ['Noutbuk','Monitor','Klaviatura'],
 ['Qahva','Changyutgich','Muzlatkich'], ['Kreslo','Stol','Shkaf'], ['Kurtka','Poyabzal','Ko‘ylak'],
 ['Velosiped','Trenajyor','To‘p'], ['Aravacha','O‘yinchoq','Bolalar kiyimi'], ['Drel','Arra','Perforator'],
 ['Fotoapparat','Obyektiv','Shtativ'], ['Konsol','Geympad','PlayStation'], ['Kitob','Darslik','Lug‘at'],
 ['Gitara','Pianino','Sintezator'], ['Chodir','Ryukzak','Uyqu qopi'], ['Chiroq','Idish','Gilam'], ['Dron','Kolleksiya','Aksessuar'],
];
export function categoryIndex(value:string|null|undefined){
 return value!=null&&/^\d{1,2}$/.test(value)&&Number(value)<subcategories.length?Number(value):null;
}
export function subcategoryTerm(category:number|null,value:string|null|undefined){
 return category!==null&&value&&subcategories[category]?.includes(value)?value:'';
}
export function categoryHref(category:number|null,subcategory=''){
 const params=new URLSearchParams();
 if(category!==null)params.set('category',String(category));
 if(subcategory)params.set('subcategory',subcategory);
 return '/categories'+(params.size?'?'+params:'');
}
export const russianCategories=[
 'Электроника','Телефоны','Компьютеры','Бытовая техника','Мебель','Одежда и обувь','Спорт','Детские товары',
 'Строительные инструменты','Фото и видео','Игровые приставки','Книги','Музыкальные инструменты','Туризм','Товары для дома','Прочее',
];
export const russianSubcategories=[
 ['Наушники','Колонки','Телевизоры'],['Смартфоны','Планшеты','Зарядные устройства'],['Ноутбуки','Мониторы','Клавиатуры'],
 ['Кофе','Пылесосы','Холодильники'],['Кресла','Столы','Шкафы'],['Куртки','Обувь','Платья'],
 ['Велосипеды','Тренажёры','Мячи'],['Коляски','Игрушки','Детская одежда'],['Дрели','Пилы','Перфораторы'],
 ['Фотоаппараты','Объективы','Штативы'],['Приставки','Геймпады','PlayStation'],['Книги','Учебники','Словари'],
 ['Гитары','Пианино','Синтезаторы'],['Палатки','Рюкзаки','Спальные мешки'],['Светильники','Посуда','Ковры'],['Дроны','Коллекции','Аксессуары'],
];
