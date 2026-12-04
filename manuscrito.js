// Mi Markdown — transcripción de letra a mano con Gemini (basado en Scriptorium AI)
// ⚠️ A diferencia del resto de la app, esto SÍ envía las imágenes a Google (API de Gemini).

const API = 'https://generativelanguage.googleapis.com/v1beta/';

export const GLOSARIO_INICIAL = [
  'Pranayama', 'Shiva', 'Shakti', 'Kriya Shakti', 'Icha Shakti', 'Jnana Shakti',
  'Zona Neutra', 'Prana', 'Apana', 'Ajapajapa', 'Advaita', 'Dvaita',
  'Vishishtadvaita', 'Anubhuti Advaita', 'Pancha Pranas', 'Vyana', 'Udana',
  'Samana', 'Prithvi', 'Agni', 'Manipuraka', 'Aakasha', 'Atman', 'Patanjali',
  'Kundalini', 'unclutching', 'bio-memorias', 'Onirámide', 'Bhagwan'
];
export const SELLOS_INICIALES = 'Chips Ahoy!';

export const MODOS = {
  fiel: '✍️ Transcripción fiel',
  esquemas: '📊 + Esquemas y tablas',
  sintesis: '💡 + Síntesis al final'
};

// Convierte "a, b\nc" en ['a','b','c'] sin repetidos
export function listaDeTerminos(texto) {
  const vistos = new Set();
  return String(texto || '').split(/[,;\n]+/).map(t => t.trim()).filter(t => {
    const k = t.toLowerCase();
    if (!t || vistos.has(k)) return false;
    vistos.add(k);
    return true;
  });
}

export function construirPrompt({ modo = 'fiel', glosario = [], sellos = '' } = {}) {
  const lineaSellos = sellos.trim()
    ? `Ignora y omite por completo cualquier sello, logotipo o marca impresa de la libreta, como: ${sellos.trim()}.`
    : 'Ignora los sellos, logotipos o marcas impresas de la libreta.';
  const lineaGlosario = glosario.length
    ? `1. VOCABULARIO DEL AUTOR: usa este glosario para descifrar palabras cursivas difíciles, abreviaturas o términos técnicos/espirituales: [${glosario.join(', ')}].`
    : '1. VOCABULARIO: ante una palabra dudosa, elige la que tenga sentido en el contexto de la frase.';

  const base = `Eres un experto paleógrafo y transcriptor de cuadernos personales manuscritos en español.
Transcribe con precisión el texto manuscrito de esta imagen aplicando estas reglas:
${lineaGlosario}
2. LIMPIEZA: ${lineaSellos} Corrige solo errores ortográficos evidentes debidos a la rapidez del trazo; respeta el estilo, las fechas, los subrayados y la voz del autor. Si una palabra es totalmente ilegible, escribe [ilegible].
3. ESQUEMAS: si la página tiene dibujos, flechas, ejes o diagramas, represéntalos de forma clara (listas anidadas o tablas Markdown) en el lugar donde aparecen.
4. FORMATO: devuelve Markdown limpio (títulos con #, listas, **negritas** para lo subrayado). No añadas comentarios, introducciones ni despedidas. No pongas el texto dentro de un bloque de código.`;

  if (modo === 'esquemas') {
    return base + `
5. MODO ESTRUCTURADO: convierte cualquier cuadro, clasificación o relación de conceptos en tablas Markdown bien alineadas o esquemas jerárquicos.`;
  }
  if (modo === 'sintesis') {
    return base + `
5. SÍNTESIS: tras la transcripción íntegra, añade al final el subtítulo "### 💡 Síntesis" con 3 viñetas breves: idea central y su aplicación práctica.`;
  }
  return base;
}

function cabeceras(apiKey) {
  return { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey };
}

async function errorDeRespuesta(res) {
  const data = await res.json().catch(() => ({}));
  const txt = data?.error?.message || `HTTP ${res.status}`;
  const err = new Error(
    res.status === 400 && /api key/i.test(txt) ? 'La API Key no es válida' :
    res.status === 403 ? 'La API Key no tiene permiso (¿está bien copiada?)' :
    res.status === 429 ? 'Demasiadas peticiones o cuota agotada; espera un poco' :
    txt);
  err.status = res.status;
  err.sinReintento = [400, 401, 403, 404].includes(res.status);
  return err;
}

// Número de versión de un modelo: "gemini-3.7-flash" → 3.7
const versionDe = id => parseFloat((id.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1] || '0');

// Pide a Google la lista de modelos Flash que admiten imágenes, del más nuevo al más antiguo.
// Se prefieren los estables; los "preview" van detrás.
export async function listarModelos(apiKey) {
  const res = await fetch(API + 'models?pageSize=1000', { headers: cabeceras(apiKey) });
  if (!res.ok) throw await errorDeRespuesta(res);
  const data = await res.json();
  const excluir = /lite|tts|live|audio|image|embedding|computer|robotics|transcribe|translate|thinking|exp|omni|learnlm|veo|lyria|nano/i;
  return (data.models || [])
    .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map(m => ({ id: m.name.replace(/^models\//, ''), nombre: m.displayName || m.name }))
    .filter(m => /^gemini-\d/.test(m.id) && /flash/.test(m.id) && !excluir.test(m.id))
    .sort((a, b) => {
      const pa = /preview|latest/.test(a.id), pb = /preview|latest/.test(b.id);
      if (pa !== pb) return pa ? 1 : -1;
      return versionDe(b.id) - versionDe(a.id) || a.id.length - b.id.length;
    });
}

export const MODELO_RESERVA = 'gemini-2.5-flash';

// Transcribe una imagen (JPEG en base64). Reintenta los fallos pasajeros.
export async function transcribirImagen({ apiKey, modelo, base64, prompt, signal }) {
  if (!apiKey) throw Object.assign(new Error('Falta la API Key de Gemini'), { sinReintento: true });
  const generationConfig = {};
  // Los Gemini 2.x transcriben mejor con temperatura baja; Google pide dejar los 3.x en su valor por defecto
  if (versionDe(modelo) < 3) generationConfig.temperature = 0.2;
  const cuerpo = JSON.stringify({
    contents: [{ role: 'user', parts: [{ text: prompt }, { inlineData: { mimeType: 'image/jpeg', data: base64 } }] }],
    generationConfig
  });

  const esperas = [1500, 4000, 9000];
  let ultimo = null;
  for (let intento = 0; intento <= esperas.length; intento++) {
    try {
      const res = await fetch(API + `models/${encodeURIComponent(modelo)}:generateContent`, {
        method: 'POST', headers: cabeceras(apiKey), body: cuerpo, signal
      });
      if (!res.ok) throw await errorDeRespuesta(res);
      const data = await res.json();
      const cand = data?.candidates?.[0];
      const texto = (cand?.content?.parts || []).filter(p => p.text && !p.thought).map(p => p.text).join('').trim();
      if (!texto) {
        const motivo = cand?.finishReason || data?.promptFeedback?.blockReason;
        throw Object.assign(new Error(motivo ? `Gemini no devolvió texto (${motivo})` : 'Gemini no devolvió texto'),
          { sinReintento: !!motivo && motivo !== 'MAX_TOKENS' });
      }
      return limpiarRespuesta(texto);
    } catch (err) {
      if (err.name === 'AbortError') throw err;
      ultimo = err;
      if (err.sinReintento || intento === esperas.length) break;
      await new Promise(r => setTimeout(r, esperas[intento] * (err.status === 429 ? 3 : 1)));
    }
  }
  throw ultimo;
}

// Quita un posible ```markdown ... ``` que envuelva toda la respuesta
export function limpiarRespuesta(t) {
  const m = t.match(/^```(?:markdown|md)?\s*\n([\s\S]*?)\n```\s*$/i);
  return (m ? m[1] : t).trim();
}
