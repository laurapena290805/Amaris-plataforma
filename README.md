# Amaris

**Plataforma web de apoyo integral basada en computación afectiva multimodal para mujeres víctimas de violencia en la ciudad de Tuluá, Valle del Cauca.**

Proyecto de trabajo de grado, Universidad del Valle, sede Tuluá.

Amaris busca que una mujer que vive violencia encuentre en un solo lugar apoyo emocional, información jurídica clara y acceso rápido a ayuda real. La plataforma percibe, con su permiso, cómo se siente (por el texto, la voz o el rostro) y adapta el tono de sus respuestas a esa emoción.

> Amaris y Lex ofrecen orientación general. No reemplazan la atención profesional, jurídica ni psicológica, ni los servicios de emergencia.



---
## Qué hace la plataforma

| Función | Descripción |
|---|---|
| **Amaris, compañera conversacional** | Escucha sin juzgar, valida lo que siente, hace una pregunta a la vez y ofrece hasta tres opciones de respuesta rápida. Nunca presiona para denunciar ni para tomar decisiones. |
| **Computación afectiva multimodal** | La emoción percibida por la cámara (rostro) o por la voz se envía al chat como contexto, para que la respuesta sea más cercana a lo que ella siente. Las emociones consideradas son enojo, miedo, tranquilidad, tristeza y sorpresa o confusión. |
| **Lex, asistente jurídica** | Responde sobre derechos y rutas de atención usando el texto oficial de las normas cargadas. Solo cita artículos que aparecen en esos textos. Contesta en un formato fijo y corto: respuesta directa, qué puede hacer y a dónde acudir. |
| **Mis derechos** | Fichas de las normas principales (Ley 1257 de 2008, Ley 1719 de 2014, Ley 1761 de 2015, Ley 1959 de 2019, entre otras) con derechos, medidas disponibles y a dónde acudir. |
| **Mapa de ayuda** | Instituciones de Tuluá, como la Comisaría de Familia y hospitales, con dirección y teléfono. |
| **Líneas de emergencia** | Barra siempre visible con la Comisaría de Familia, la Línea 123 y la Línea 155. Cada una abre una tarjeta que explica qué es, cuándo llamar y qué tener a la mano antes de marcar. |
| **Detección de crisis** | Si el texto sugiere ideación suicida, el navegador responde de inmediato con líneas de ayuda y la opción de avisar a un contacto, sin depender del modelo de lenguaje ni de la red. |
| **Botón SOS y alertas** | Envía un aviso por Telegram a los contactos de confianza registrados, con un enlace a su ubicación si ella la comparte. |
| **Cuenta y contactos** | Registro e inicio de sesión, contactos de emergencia, mensaje de alerta personalizable e historial de conversaciones. |
| **Bienestar** | Ejercicios de relajación y noticias positivas. |

---

## Arquitectura

Este repositorio contiene **el servidor de chat y el frontend**. El resto de servicios de Amaris viven en repositorios aparte y el frontend los consume por URL.

| Componente | Tecnología | Puerto | Dónde está |
|---|---|---|---|
| Frontend | React (Create React App) | 3000 | este repositorio (`chatbot-fronted/frontend`) |
| Servidor de chat (Amaris y Lex) | Node.js + Express | 5000 | este repositorio (`chatbot-backend`) |
| Puerta de enlace de IA (Groq y Cerebras) | Bun | 3001 | repositorio aparte |
| API principal (perfil, contactos, conversaciones, alertas) | FastAPI | 8000 | repositorio aparte |
| Servicio de voz (emoción en la voz) | — | 8001 | repositorio aparte |
| Reconocimiento facial y de gestos | FastAPI | 8002 | repositorio aparte |
| Servicio de noticias positivas | — | 8003 | repositorio aparte |

## Cómo funciona el chat

### Amaris y Lex comparten servidor, pero tienen instrucciones distintas

Cada consulta arma un *prompt de sistema* según el agente:

- **Amaris**: instrucciones de acompañamiento (escuchar, validar, una sola pregunta, no presionar) y, si el frontend envía una emoción percibida, una línea de contexto emocional.
- **Lex**: reglas jurídicas (no inventar artículos, indicar la entidad competente, recordar que no sustituye a una abogada), el formato de respuesta y los fragmentos de normas relacionados con la pregunta.

### Proveedores de IA y respaldo

El servidor prueba los proveedores en el orden de `LLM_PROVIDERS` (por defecto `gateway,gemini`). Si uno falla, el registro dice `se prueba el siguiente` y continúa con el que sigue. Si todos fallan, la usuaria recibe un mensaje amable y no un error técnico. A su vez, la puerta de enlace reparte la carga entre Groq y Cerebras y pasa al otro si uno falla.

### Cómo Lex lee las normas sin pasarse del límite de tokens

Los proveedores limitan los tokens por minuto, así que no se envía todo el texto de las leyes en cada consulta:

1. Al iniciar, el servidor lee los `.txt` de `chatbot-backend/src/prompts/normas/` y los parte por artículo (los muy largos, por párrafos).
2. Con cada pregunta (la actual y la anterior) se puntúan los fragmentos según las palabras que comparten con ella. Una lista de equivalencias traduce el lenguaje cotidiano al de la ley (por ejemplo, «me pega» busca «agresión» y «lesión»). Si la usuaria menciona un «artículo N», ese artículo tiene prioridad.
3. Se envían solo los mejores fragmentos, hasta `NORMAS_MAX_CHARS` caracteres, cada uno con el nombre de su archivo como fuente.
4. Si ningún fragmento se parece a la pregunta, Lex recibe la orden de no citar números de artículo y de explicar el derecho en términos generales.

Además, el historial enviado se recorta a `HISTORY_MAX_CHARS` caracteres, descartando primero los mensajes más antiguos.

### Formato de las respuestas

- **Lex** responde siempre en texto plano. Aunque el modelo escriba markdown (`**`, `###`, `>`), el servidor lo limpia antes de enviarlo, incluso en streaming.
- **Amaris** termina cada respuesta con una línea `OPCIONES: a | b | c`. El servidor la quita del historial y el frontend la muestra como botones de respuesta rápida.

### Detección de crisis

Se ejecuta en el navegador (`features/safety/crisis.js`) antes de llamar al modelo. Si el texto coincide con frases que indican riesgo suicida, se muestra una respuesta fija con la Línea 106, la Línea 123 y la opción de avisar al contacto de emergencia.

---

## Requisitos

- Node.js 18 o superior
- Al menos una clave de API de un proveedor de IA (Gemini, o la puerta de enlace con Groq/Cerebras)
- Para la aplicación completa: los demás servicios en ejecución y un proyecto de Firebase configurado en ellos

---


## Referencia de la API del servidor de chat

Todas las rutas responden JSON, salvo las de streaming, que devuelven texto plano por partes.

| Método y ruta | Para qué sirve |
|---|---|
| `GET /api/health` | Estado del servidor: proveedores activos y sesiones abiertas |
| `POST /api/chat` | Respuesta completa de Amaris |
| `POST /api/chat/stream` | Respuesta de Amaris por partes (streaming) |
| `POST /api/lex` | Respuesta completa de Lex |
| `POST /api/lex/stream` | Respuesta de Lex por partes (streaming) |
| `DELETE /api/chat/:sessionId` | Borra el historial de la sesión (`?agent=amaris` o `?agent=lex` para uno solo) |
| `DELETE /api/lex/:sessionId` | Borra el historial de Lex |

**Cuerpo de las peticiones de chat:**

```json
{
  "message": "Hola, necesito hablar con alguien",
  "sessionId": "abc123_xyz",
  "emotion": "sad",
  "style": "concise",
  "history": [
    { "role": "user", "content": "..." },
    { "role": "assistant", "content": "..." }
  ]
}
```

| Campo | Obligatorio | Descripción |
|---|---|---|
| `message` | Sí | Texto de la usuaria. Máximo 2.000 caracteres |
| `sessionId` | Sí | Identificador de 6 a 100 caracteres (letras, números, `_` y `-`) |
| `emotion` | No | `angry`, `fear`, `happy`, `sad` o `surprise`. Solo la usa Amaris |
| `style` | No | `concise` para respuestas más cortas |
| `history` | No | Mensajes previos, para retomar una conversación. Se recortan al presupuesto de historial |

**Respuesta de `POST /api/chat` y `POST /api/lex`:** `{ "response": "..." }`. Si ningún proveedor responde, devuelve `502` con un mensaje amable. Las respuestas de error de validación usan `400`.


## Créditos

Proyecto de grado de **Laura Sofía Peñaloza López**.
Director: Miguel Ángel Askar Rodríguez. Codirectora: Melissa Rodríguez Velásquez.
Universidad del Valle, sede Tuluá.