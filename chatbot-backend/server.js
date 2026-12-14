require('dotenv').config();
const { loadConfig } = require('./src/config');
const { createApp } = require('./src/app');

const config = loadConfig();
const { app, llm } = createApp({ config });

app.listen(config.port, () => {
  console.log(`🚀 Servidor Amaris + Lex: http://localhost:${config.port}`);
  console.log(`🤖 Proveedores de IA (en orden): ${llm.names.join(' → ') || 'NINGUNO'}`);
  if (!llm.names.length) console.warn('⚠  No hay proveedores. Define AI_GATEWAY_URL + GATEWAY_SECRET y/o GEMINI_API_KEY en el archivo .env');
  if (!config.allowedOrigins.length) console.warn('⚠  ALLOWED_ORIGINS vacío: cualquier página puede usar este servidor (solo para desarrollo).');
});
