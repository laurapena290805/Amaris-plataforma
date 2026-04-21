require('dotenv').config();

async function checkModels() {
    const API_KEY = process.env.GEMINI_API_KEY;
    
    if (!API_KEY) {
        console.error('❌ No se encontró GEMINI_API_KEY en .env');
        return;
    }

    console.log('🔍 Consultando modelos disponibles...\n');
    
    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`
        );
        const data = await response.json();
        
        if (data.models && data.models.length > 0) {
            console.log('📊 MODELOS DISPONIBLES:\n');
            
            data.models.forEach((model, index) => {
                console.log(`${index + 1}. 📌 ${model.name}`);
                console.log(`   📝 Display name: ${model.displayName}`);
                console.log(`   🔧 Métodos soportados: ${model.supportedGenerationMethods?.join(', ') || 'Ninguno'}`);
                console.log(`   📊 Token limit: ${model.inputTokenLimit || 'No especificado'}\n`);
            });
            
            // Filtrar modelos que soportan generateContent
            const chatModels = data.models.filter(
                model => model.supportedGenerationMethods?.includes('generateContent')
            );
            
            if (chatModels.length > 0) {
                console.log('✅ MODELOS QUE PUEDES USAR PARA CHAT:');
                chatModels.forEach(model => {
                    console.log(`   - ${model.name}`);
                });
            } else {
                console.log('❌ No hay modelos que soporten generateContent');
            }
            
        } else {
            console.log('No se encontraron modelos o la respuesta está vacía');
            console.log('Respuesta completa:', JSON.stringify(data, null, 2));
        }
        
    } catch (error) {
        console.error('❌ Error al consultar modelos:', error.message);
    }
}

checkModels();