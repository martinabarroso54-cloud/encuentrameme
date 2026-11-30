export interface Meme {
  id: number;
  title: string;
  description: string;
  type: 'image' | 'gif';
  imageUrl: string;
  tags: string[];
}

export const mockMemes: Meme[] = [
  {
    id: 1,
    title: 'Gato sorprendido',
    description: 'Un gato con expresión de sorpresa y ojos abiertos.',
    type: 'image',
    imageUrl: 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=800',
    tags: ['gato', 'sorpresa', 'reacción', 'animales'],
  },
  {
    id: 2,
    title: 'Perro confundido',
    description: 'Un perro mirando a cámara con expresión de confusión.',
    type: 'image',
    imageUrl:
      'https://images.unsplash.com/photo-1517849845537-4d257902454a?w=800',
    tags: ['perro', 'confusión', 'duda', 'animales'],
  },
  {
    id: 3,
    title: 'Gato descansando',
    description: 'Un gato relajado que parece no tener ninguna preocupación.',
    type: 'image',
    imageUrl:
      'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800',
    tags: ['gato', 'relajado', 'sueño', 'tranquilidad'],
  },
  {
    id: 4,
    title: 'Perro feliz',
    description: 'Un perro mostrando una expresión de felicidad.',
    type: 'image',
    imageUrl:
      'https://images.unsplash.com/photo-1507146426996-ef05306b995a?w=800',
    tags: ['perro', 'felicidad', 'alegría', 'animales'],
  },
  {
    id: 5,
    title: 'Gato curioso',
    description: 'Un gato observando algo con mucha curiosidad.',
    type: 'image',
    imageUrl:
      'https://images.unsplash.com/photo-1535268647677-300dbf3d78d1?w=800',
    tags: ['gato', 'curiosidad', 'mirada', 'animales'],
  },
  {
    id: 6,
    title: 'Reacción inesperada',
    description: 'Una reacción de sorpresa ante una situación inesperada.',
    type: 'image',
    imageUrl: 'https://images.unsplash.com/photo-1543852786-1cf6624b9987?w=800',
    tags: ['reacción', 'sorpresa', 'expresión'],
  },
  {
    id: 7,
    title: 'Gato mirando',
    description: 'Un gato mirando fijamente como si estuviera juzgando.',
    type: 'image',
    imageUrl:
      'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=800',
    tags: ['gato', 'juicio', 'mirada', 'reacción'],
  },
  {
    id: 8,
    title: 'Perro dramático',
    description: 'Un perro con una expresión intensa y dramática.',
    type: 'gif',
    imageUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=800',
    tags: ['perro', 'drama', 'reacción', 'animales'],
  },
  {
    id: 9,
    title: 'Gato sorprendido GIF',
    description: 'Una reacción de sorpresa protagonizada por un gato.',
    type: 'gif',
    imageUrl:
      'https://images.unsplash.com/photo-1495360010541-f48722b34f7d?w=800',
    tags: ['gato', 'sorpresa', 'gif', 'reacción'],
  },
];
