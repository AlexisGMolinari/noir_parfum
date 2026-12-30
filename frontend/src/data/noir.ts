// Datos temporales de la perfumería NOIR PARFUM.
// Espejan js/productos.js de los bocetos (frontend/referencia_html).
// Cuando Symfony exponga los endpoints de la perfumería, reemplazar las
// consultas de estos helpers por llamadas a productosPublicos en api.ts.

export interface PerfumeDetalle {
  id: number;
  nombre: string;
  marca: string; // colección: Noir Privé, Noir Atelier, Noir Botanique, Noir Héritage
  precio: number; // precio del frasco sellado 100 ml en pesos
  genero: 'Unisex' | 'Femenino' | 'Masculino';
  familia: string;
  salida: string;
  corazon: string;
  fondo: string;
  descripcion: string;
  imagen: string;
  color: string;
  conc: string;
  origen: 'Árabe' | 'Diseñador' | 'Nicho';
  formatos: number[]; // ml disponibles: 100, 101 (tester), 10, 5, 2 (decants)
  perfil: { Especiado: number; Dulzor: number; Proyección: number };
}

export const MULTIPLICADORES_ML: Record<number, number> = {
  100: 1, 101: 0.82, 10: 0.16, 5: 0.09, 2: 0.045,
};

export const FORMATOS: number[] = [100, 101, 10, 5, 2];

export const fmtNombre = (f: number): string => ({
  100: 'Frasco sellado 100 ml',
  101: 'Tester box 100 ml',
  10: 'Decant 10 ml',
  5: 'Decant 5 ml',
  2: 'Decant 2 ml',
}[f] || f + ' ml');

export const fmtTipo = (f: number): string =>
  f === 100 ? 'Frasco sellado' : f === 101 ? 'Tester box' : 'Decant ' + f + ' ml';

export const fmtTipoLargo = (f: number): string =>
  f === 100 ? 'Frasco sellado' : f === 101 ? 'Tester box 100 ml' : 'Decant ' + f + ' ml';

export const dinero = (n: number): string =>
  '$' + Math.round(n).toLocaleString('es-AR') + ' ARS';

export const PERFUMES: PerfumeDetalle[] = [
  ['Ámbar Imperial', 'Noir Parfum', 180, 'Unisex', 'Oriental', 'Bergamota, Azafrán', 'Rosa, Canela', 'Ámbar, Vainilla', 'Cálido y envolvente, para la noche.'],
  ['Rouge Velours', 'Atelier Lys', 210, 'Femenino', 'Floral', 'Frambuesa, Pimienta rosa', 'Rosa, Peonía', 'Pachulí, Almizcle', 'Una rosa oscura con textura de terciopelo.'],
  ['Or Solaire', 'Noir Parfum', 150, 'Femenino', 'Cítrica', 'Limón, Mandarina', 'Azahar, Jazmín', 'Cedro, Almizcle', 'Luz de media tarde en un frasco.'],
  ['Forêt Secrète', 'Casa Verenne', 195, 'Masculino', 'Amaderada', 'Enebro, Cardamomo', 'Ciprés, Salvia', 'Vetiver, Musgo', 'Bosque húmedo después de la lluvia.'],
  ['Cuir Nomade', 'Casa Verenne', 240, 'Masculino', 'Cuero', 'Azafrán, Pimienta', 'Cuero, Iris', 'Oud, Ámbar', 'Cuero curtido y humo suave.'],
  ['Ivoire', 'Atelier Lys', 130, 'Femenino', 'Floral', 'Pera, Bergamota', 'Gardenia, Iris', 'Sándalo, Almizcle', 'Limpio, sereno y luminoso.'],
  ['Nuit Violette', 'Orsay & Fils', 175, 'Unisex', 'Oriental', 'Ciruela, Cardamomo', 'Violeta, Heliotropo', 'Benjuí, Vainilla', 'Violetas profundas sobre resinas dulces.'],
  ['Tabac Doré', 'Orsay & Fils', 260, 'Masculino', 'Amaderada', 'Coñac, Canela', 'Tabaco, Miel', 'Tonka, Cedro', 'La sobremesa de un salón antiguo.'],
  ['Rose Impériale', 'Atelier Lys', 220, 'Femenino', 'Floral', 'Lichi, Limón', 'Rosa de Damasco, Geranio', 'Cachemira, Ámbar', 'Un ramo generoso y elegante.'],
  ['Azur Profond', 'Casa Verenne', 120, 'Masculino', 'Acuática', 'Pomelo, Sal marina', 'Lavanda, Romero', 'Ambroxan, Cedro', 'Frescura mineral de costa.'],
  ['Oud Héritage', 'Noir Parfum', 320, 'Unisex', 'Amaderada', 'Azafrán, Nuez moscada', 'Oud, Rosa', 'Cuero, Sándalo', 'Nuestra composición más intensa.'],
  ['Miel d\'Or', 'Orsay & Fils', 90, 'Unisex', 'Gourmand', 'Naranja, Jengibre', 'Miel, Flor de tilo', 'Vainilla, Tonka', 'Dulzor dorado, sin exceso.'],
].map((d, i) => ({
  id: i + 1,
  nombre: d[0] as string,
  marca: d[1] as string,
  precio: (d[2] as number) * 1000,
  genero: d[3] as PerfumeDetalle['genero'],
  familia: d[4] as string,
  salida: d[5] as string,
  corazon: d[6] as string,
  fondo: d[7] as string,
  descripcion: d[8] as string,
  imagen: `/perfumes/p${i + 1}.webp`,
  color: '#c8872e #7a1f2b #d9b56a #1f4a46 #b4632f #e2c48d #3b2a63 #8a6a1f #a8485c #2c5378 #5b3a1e #c9a227'.split(' ')[i],
  conc: [11, 5].includes(i + 1) ? 'Extrait de parfum' : [3, 10].includes(i + 1) ? 'Eau de toilette' : 'Eau de parfum',
  origen: (['Árabe', 'Diseñador', 'Nicho'] as const)[i % 3],
  formatos: FORMATOS.filter(f => f === 101 ? i % 2 === 0 : f === 2 ? i % 3 !== 1 : true),
  perfil: {
    Especiado: [9, 8, 6, 7, 9, 5, 8, 9, 7, 5, 10, 6][i],
    Dulzor: [8, 7, 5, 2, 4, 4, 9, 7, 6, 2, 5, 10][i],
    Proyección: [9, 8, 6, 7, 9, 5, 8, 9, 7, 6, 10, 5][i],
  },
}));

const LINEAS = ['Privé', 'Atelier', 'Botanique', 'Héritage'];
const INDICE_LINEA = [0, 1, 2, 2, 3, 1, 0, 3, 1, 2, 3, 0];
PERFUMES.forEach((p, i) => { p.marca = 'Noir ' + LINEAS[INDICE_LINEA[i]]; });

export const COLECCIONES = ['Noir Privé', 'Noir Atelier', 'Noir Botanique', 'Noir Héritage'];

export const FAMILIAS = ['Floral', 'Oriental', 'Amaderada', 'Cítrica', 'Acuática', 'Cuero', 'Gourmand'];

export const ORIGENES = ['Árabe', 'Diseñador', 'Nicho'];

export const GENEROS = ['Unisex', 'Femenino', 'Masculino'];

export const COLECCIONES_IMAGENES: Record<string, string> = {
  'Noir Privé': '/perfumes/p7b.webp',
  'Noir Atelier': '/perfumes/p2b.webp',
  'Noir Botanique': '/perfumes/p10b.webp',
  'Noir Héritage': '/perfumes/p11b.webp',
};

export const FAMILIA_IMAGENES: Record<string, string> = {
  Floral: '/perfumes/p9.webp',
  Oriental: '/perfumes/p1.webp',
  Amaderada: '/perfumes/p4.webp',
  Cítrica: '/perfumes/p3.webp',
  Acuática: '/perfumes/p10.webp',
  Cuero: '/perfumes/p5.webp',
  Gourmand: '/perfumes/p12.webp',
};

export const FAMILIA_SUBTITULOS: Record<string, string> = {
  Floral: 'Rosa, iris, gardenia',
  Oriental: 'Ámbar, especias, vainilla',
  Amaderada: 'Cedro, vetiver, oud',
  Cítrica: 'Limón, mandarina, azahar',
  Acuática: 'Sal, lavanda, ambroxan',
  Cuero: 'Cuero, humo, iris',
  Gourmand: 'Miel, tonka, jengibre',
};

export const porId = (id: number | string | undefined | null): PerfumeDetalle | undefined =>
  PERFUMES.find(p => p.id === Number(id));

export const destacados = (): PerfumeDetalle[] => [1, 2, 5, 11].map(i => porId(i)!).filter(Boolean);

export const relacionados = (p: PerfumeDetalle, n = 3): PerfumeDetalle[] =>
  PERFUMES.filter(x => x.id !== p.id)
    .sort((a, b) => Number(b.familia === p.familia) - Number(a.familia === p.familia))
    .slice(0, n);

export const precioFormato = (p: PerfumeDetalle, ml: number): number =>
  Math.round(p.precio * (MULTIPLICADORES_ML[ml] ?? 1));

export const norm = (s: string): string =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
