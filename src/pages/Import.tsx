import { useState, ChangeEvent, DragEvent } from 'react';
import { supabase } from '../lib/supabase';

interface FileItem {
  id: string;
  file: File;
  previewUrl: string;
  title: string;
  description: string;
  tagsInput: string;
  type: 'image' | 'gif';
  isAnalyzing: boolean;
}

export default function Import() {
  const [items, setItems] = useState<FileItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const [message, setMessage] = useState<{
    text: string;
    error?: boolean;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Función para analizar imagen con IA mediante Hugging Face API gratuita
  const analyzeImageWithAI = async (
    file: File
  ): Promise<{ description: string; tags: string[] }> => {
    try {
      // Si es GIF o archivo pesado, retornamos etiquetas genéricas preliminares
      if (file.type === 'image/gif') {
        return {
          description: 'Animación GIF importada',
          tags: ['gif', 'animacion', 'humor'],
        };
      }

      // Convertir archivo a blob/buffer para la API
      const response = await fetch(
        'https://api-inference.huggingface.co/models/Salesforce/blip-image-captioning-base',
        {
          headers: { 'Content-Type': 'application/octet-stream' },
          method: 'POST',
          body: file,
        }
      );

      if (!response.ok) throw new Error('Servicio de IA ocupado');

      const result = await response.json();
      const rawCaption = result[0]?.generated_text || '';

      if (!rawCaption) return { description: '', tags: [] };

      // Extraer palabras clave para generar hashtags
      const extractedTags = rawCaption
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(' ')
        .filter(
          (word: string) =>
            word.length > 3 &&
            !['with', 'that', 'this', 'from', 'there', 'some'].includes(word)
        )
        .slice(0, 5);

      return {
        description: `IA: ${rawCaption}`,
        tags: extractedTags,
      };
    } catch (err) {
      console.log(
        'Análisis IA omitido o no disponible para este archivo:',
        err
      );
      return { description: '', tags: [] };
    }
  };

  const processFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);

    // 1. Crear items preliminares
    const initialItems: FileItem[] = fileArray.map((file) => {
      const isGif =
        file.type === 'image/gif' || file.name.toLowerCase().endsWith('.gif');
      const cleanTitle = file.name
        .replace(/\.[^/.]+$/, '')
        .replace(/[-_]/g, ' ');

      return {
        id: Math.random().toString(36).substring(2, 9),
        file,
        previewUrl: URL.createObjectURL(file),
        title: cleanTitle,
        description: '',
        tagsInput: '',
        type: isGif ? 'gif' : 'image',
        isAnalyzing: true,
      };
    });

    setItems((prev) => [...prev, ...initialItems]);
    setMessage(null);

    // 2. Analizar cada archivo con IA en segundo plano
    for (const item of initialItems) {
      const aiResult = await analyzeImageWithAI(item.file);

      setItems((prev) =>
        prev.map((i) => {
          if (i.id === item.id) {
            const formattedTags = aiResult.tags.map((t) => `#${t}`).join(', ');
            return {
              ...i,
              description: i.description || aiResult.description,
              tagsInput: i.tagsInput || formattedTags,
              isAnalyzing: false,
            };
          }
          return i;
        })
      );
    }
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleItemChange = (
    id: string,
    field: keyof FileItem,
    value: string
  ) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const item = prev.find((i) => i.id === id);
      if (item) URL.revokeObjectURL(item.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const handleBatchUpload = async () => {
    if (items.length === 0) return;

    setIsUploading(true);
    setMessage(null);
    setUploadProgress({ current: 0, total: items.length });

    let successCount = 0;
    const errors: string[] = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      setUploadProgress({ current: i + 1, total: items.length });

      try {
        const fileExt = item.file.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random()
          .toString(36)
          .substring(2, 7)}.${fileExt}`;
        const filePath = `memes/${fileName}`;

        const { error: storageError } = await supabase.storage
          .from('memes')
          .upload(filePath, item.file, { cacheControl: '3600', upsert: false });

        if (storageError) throw storageError;

        const { data: publicUrlData } = supabase.storage
          .from('memes')
          .getPublicUrl(filePath);

        const imageUrl = publicUrlData.publicUrl;

        const tags = item.tagsInput
          .split(',')
          .map((t) => t.trim().replace(/^#/, ''))
          .filter(Boolean);

        const { error: dbError } = await supabase.from('memes').insert([
          {
            title: item.title || 'Meme sin título',
            description: item.description,
            type: item.type,
            image_url: imageUrl,
            tags,
          },
        ]);

        if (dbError) throw dbError;

        successCount++;
      } catch (err: any) {
        console.error(`Error al subir ${item.title}:`, err);
        errors.push(`${item.title}: ${err.message || 'Error desconocido'}`);
      }
    }

    setIsUploading(false);
    setUploadProgress(null);

    if (errors.length === 0) {
      setMessage({
        text: `✓ ¡${successCount} ${
          successCount === 1 ? 'meme guardado' : 'memes guardados'
        } con metadatos de IA!`,
      });
      items.forEach((i) => URL.revokeObjectURL(i.previewUrl));
      setItems([]);
    } else {
      setMessage({
        text: `Se subieron ${successCount} de ${
          items.length
        } memes. Errores: ${errors.join('; ')}`,
        error: true,
      });
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
        maxWidth: '800px',
        margin: '0 auto',
      }}
    >
      <div>
        <h1
          style={{
            fontSize: '1.75rem',
            fontWeight: 700,
            color: '#ececf2',
            marginBottom: '0.25rem',
          }}
        >
          Importar con Reconocimiento IA
        </h1>
        <p style={{ color: '#898b98', fontSize: '0.9rem' }}>
          Carga tus archivos. La IA analizará la imagen para autogenerar
          descripciones y etiquetas.
        </p>
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{
          border: `2px dashed ${isDragging ? '#a58bfa' : '#292a32'}`,
          borderRadius: '12px',
          padding: '2.5rem 1.5rem',
          textAlign: 'center',
          backgroundColor: isDragging ? '#1b1a26' : '#111216',
          transition: 'all 0.2s ease',
          cursor: 'pointer',
          position: 'relative',
        }}
      >
        <input
          type="file"
          accept="image/*,.gif"
          multiple
          onChange={handleFileSelect}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            opacity: 0,
            cursor: 'pointer',
          }}
        />
        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🤖</div>
        <p
          style={{
            fontSize: '1rem',
            fontWeight: 600,
            color: '#ececf2',
            margin: '0 0 0.25rem 0',
          }}
        >
          Arrastra o selecciona imágenes para autoprocesarlas con IA
        </p>
        <p style={{ fontSize: '0.8rem', color: '#898b98', margin: 0 }}>
          Soporta JPG, PNG, WEBP y GIF
        </p>
      </div>

      {message && (
        <div
          style={{
            padding: '0.85rem 1rem',
            borderRadius: '8px',
            backgroundColor: message.error ? '#2a1717' : '#14291d',
            border: `1px solid ${message.error ? '#592e2e' : '#234d34'}`,
            color: message.error ? '#f87171' : '#4ade80',
            fontSize: '0.9rem',
            fontWeight: 500,
          }}
        >
          {message.text}
        </div>
      )}

      {items.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <h3
              style={{
                fontSize: '1.1rem',
                fontWeight: 600,
                color: '#ececf2',
                margin: 0,
              }}
            >
              Archivos en procesamiento ({items.length})
            </h3>
            <button
              onClick={() => setItems([])}
              disabled={isUploading}
              style={{
                backgroundColor: 'transparent',
                color: '#898b98',
                border: 'none',
                fontSize: '0.8rem',
                cursor: 'pointer',
              }}
            >
              Limpiar lista
            </button>
          </div>

          {items.map((item) => (
            <div
              key={item.id}
              style={{
                backgroundColor: '#18191f',
                border: '1px solid #292a32',
                borderRadius: '12px',
                padding: '1rem',
                display: 'flex',
                gap: '1rem',
                alignItems: 'flex-start',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  width: '90px',
                  height: '90px',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  backgroundColor: '#0d0e12',
                  flexShrink: 0,
                }}
              >
                <img
                  src={item.previewUrl}
                  alt="Vista previa"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    bottom: '4px',
                    right: '4px',
                    backgroundColor:
                      item.type === 'gif'
                        ? '#a58bfa'
                        : 'rgba(17, 18, 22, 0.85)',
                    color: item.type === 'gif' ? '#111216' : '#ececf2',
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    padding: '0.15rem 0.35rem',
                    borderRadius: '4px',
                    textTransform: 'uppercase',
                  }}
                >
                  {item.type}
                </span>
              </div>

              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                }}
              >
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) =>
                    handleItemChange(item.id, 'title', e.target.value)
                  }
                  placeholder="Título del meme"
                  style={{
                    backgroundColor: '#111216',
                    border: '1px solid #292a32',
                    borderRadius: '6px',
                    padding: '0.45rem 0.75rem',
                    color: '#ececf2',
                    fontSize: '0.9rem',
                    outline: 'none',
                  }}
                />

                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) =>
                      handleItemChange(item.id, 'description', e.target.value)
                    }
                    placeholder={
                      item.isAnalyzing
                        ? '🤖 Analizando imagen con IA...'
                        : 'Descripción generada por IA'
                    }
                    style={{
                      width: '100%',
                      backgroundColor: '#111216',
                      border: '1px solid #292a32',
                      borderRadius: '6px',
                      padding: '0.45rem 0.75rem',
                      color: item.description.startsWith('IA:')
                        ? '#a58bfa'
                        : '#ececf2',
                      fontSize: '0.85rem',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <input
                  type="text"
                  value={item.tagsInput}
                  onChange={(e) =>
                    handleItemChange(item.id, 'tagsInput', e.target.value)
                  }
                  placeholder={
                    item.isAnalyzing
                      ? 'Generando hashtags...'
                      : '#etiquetas, #autogeneradas'
                  }
                  style={{
                    backgroundColor: '#111216',
                    border: '1px solid #292a32',
                    borderRadius: '6px',
                    padding: '0.45rem 0.75rem',
                    color: '#ececf2',
                    fontSize: '0.85rem',
                    outline: 'none',
                  }}
                />
              </div>

              <button
                onClick={() => removeItem(item.id)}
                disabled={isUploading}
                style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#898b98',
                  fontSize: '1.1rem',
                  cursor: 'pointer',
                  padding: '0.2rem',
                }}
              >
                ✕
              </button>
            </div>
          ))}

          <button
            onClick={handleBatchUpload}
            disabled={isUploading || items.some((i) => i.isAnalyzing)}
            style={{
              backgroundColor: '#a58bfa',
              color: '#111216',
              border: 'none',
              padding: '0.85rem',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '0.95rem',
              cursor: isUploading ? 'wait' : 'pointer',
              marginTop: '0.5rem',
              opacity: items.some((i) => i.isAnalyzing) ? 0.6 : 1,
            }}
          >
            {isUploading && uploadProgress
              ? `Subiendo ${uploadProgress.current} de ${uploadProgress.total} memes...`
              : items.some((i) => i.isAnalyzing)
              ? 'Procesando imágenes con IA...'
              : `Guardar ${items.length} ${
                  items.length === 1 ? 'Meme' : 'Memes'
                } analizados`}
          </button>
        </div>
      )}
    </div>
  );
}
