import MemeCard from './MemeCard';

interface Meme {
  id: string;
  title: string;
  description: string;
  type: 'image' | 'gif';
  imageUrl: string;
  tags: string[];
}

interface MemeGridProps {
  memes: Meme[];
  onSelectMeme: (meme: Meme) => void;
}

export default function MemeGrid({ memes, onSelectMeme }: MemeGridProps) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: '1.5rem',
        width: '100%',
      }}
    >
      {memes.map((meme) => (
        <MemeCard
          key={meme.id}
          meme={meme}
          onClick={() => onSelectMeme(meme)}
        />
      ))}
    </div>
  );
}
