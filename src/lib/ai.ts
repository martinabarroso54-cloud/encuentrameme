// Generador de representaciones semánticas (Embeddings)
export async function generateTextEmbedding(
  text: string
): Promise<number[] | null> {
  try {
    const response = await fetch(
      'https://api-inference.huggingface.co/pipeline/feature-extraction/sentence-transformers/all-MiniLM-L6-v2',
      {
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
        body: JSON.stringify({
          inputs: text,
          options: { wait_for_model: true },
        }),
      }
    );

    if (!response.ok) return null;

    const result = await response.json();

    // Validar dimensión del vector (384 float values)
    if (Array.isArray(result) && Array.isArray(result[0])) {
      return result[0];
    } else if (Array.isArray(result) && typeof result[0] === 'number') {
      return result;
    }

    return null;
  } catch (err) {
    console.error('Error al generar embedding semántico:', err);
    return null;
  }
}
