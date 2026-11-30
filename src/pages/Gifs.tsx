import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { generateTextEmbedding } from '../lib/ai';
import MemeGrid from '../components/MemeGrid';
import MemeModal from '../components/MemeModal';

interface Meme {
  id: string;
  title: string;
  description: string;
  type: 'image' | 'gif';
  imageUrl: string;
  tags: string[];
}

interface GifsProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  isAdmin?: boolean;
  onRequestAdmin?: (actionOnSuccess?: () => void) => void;
}

export default function Gifs({
  searchTerm,
  onSearchChange,
  isAdmin,
  onRequestAdmin,
}: GifsProps) {
  const [memes, setMemes] = useState<Meme[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMeme, setSelectedMeme] = useState<Meme | null>(null);
  const [isAiSearching, setIsAiSearching] = useState(false);

  useEffect(() => {
    if (!searchTerm.trim()) {
      fetchGifs();
    } else {
      handleSearch(searchTerm);
    }
  }, [searchTerm]);

  const fetchGifs = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('memes')
        .select('*')
        .eq('type', 'gif')
        .order('created_at', { ascending: false });

      if (error) throw error;
      formatAndSetMemes(data || []);
    } catch (err) {
      console.error('Error al obtener GIFs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (term: string) => {
    setIsLoading(true);
    setIsAiSearching(true);
    try {
      const embedding = await generateTextEmbedding(term);
      if (embedding) {
        const { data: rpcData, error: rpcError } = await supabase.rpc(
          'match_memes',
          {
            query_embedding: embedding,
            match_threshold: 0.1,
            match_count: 20,
            filter_type: 'gif',
          }
        );

        if (!rpcError && rpcData && rpcData.length > 0) {
          formatAndSetMemes(rpcData);
          setIsLoading(false);
          setIsAiSearching(false);
          return;
        }
      }
    } catch (err) {
      console.log('Fallback a filtrado tradicional:', err);
    }

    fetchGifs();
    setIsAiSearching(false);
  };

  const formatAndSetMemes = (data: any[]) => {
    const formattedMemes: Meme[] = data.map((item) => ({
      id: String(item.id),
      title: item.title,
      description: item.description || '',
      type: item.type as 'image' | 'gif',
      imageUrl: item.image_url || item.imageUrl,
      tags: item.tags || [],
    }));
    setMemes(formattedMemes);
  };

  const handleDeleteSuccess = (deletedId: string) => {
    setMemes((prev) => prev.filter((m) => m.id !== deletedId));
  };

  const filteredMemes = memes.filter((meme) => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;

    const matchesTitle = meme.title.toLowerCase().includes(term);
    const matchesDescription = meme.description.toLowerCase().includes(term);
    const matchesTags = meme.tags.some((tag) =>
      tag.toLowerCase().includes(term)
    );

    return matchesTitle || matchesDescription || matchesTags;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1
          style={{
            fontSize: '1.75rem',
            fontWeight: 700,
            color: '#ececf2',
            marginBottom: '0.25rem',
          }}
        >
          GIFs
        </h1>
        <p style={{ color: '#898b98', fontSize: '0.9rem' }}>
          Colección de memes animados guardados en la nube.
        </p>
      </div>

      {isLoading ? (
        <p style={{ color: '#898b98' }}>
          {isAiSearching
            ? '🤖 Analizando intención semántica con IA...'
            : 'Cargando GIFs de la nube...'}
        </p>
      ) : filteredMemes.length === 0 ? (
        <p style={{ color: '#898b98' }}>
          {searchTerm
            ? `No se encontraron GIFs para "${searchTerm}".`
            : 'No hay GIFs guardados aún.'}
        </p>
      ) : (
        <MemeGrid memes={filteredMemes} onSelectMeme={setSelectedMeme} />
      )}

      {selectedMeme && (
        <MemeModal
          meme={selectedMeme}
          onClose={() => setSelectedMeme(null)}
          onDeleteSuccess={handleDeleteSuccess}
          onTagClick={(tag) => {
            onSearchChange(tag);
            setSelectedMeme(null);
          }}
          isAdmin={isAdmin}
          onRequestAdmin={onRequestAdmin}
        />
      )}
    </div>
  );
}
