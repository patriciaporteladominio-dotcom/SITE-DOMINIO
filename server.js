const express = require('express');
const multer = require('multer');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/analisar', upload.single('pdf'), async (req, res) => {
  try {
    const { clientName, docType } = req.body;
    if (!req.file) return res.status(400).json({ error: 'Nenhum arquivo enviado.' });

    const b64 = req.file.buffer.toString('base64');
    const typeLabel = {
      dre: 'DRE (Demonstração do Resultado do Exercício)',
      balancete: 'Balancete',
      balanco: 'Balanço Patrimonial'
    }[docType] || 'DRE';

    const prompt = `Você é especialista contábil. Analise este PDF de ${typeLabel} e extraia os dados financeiros.
Retorne APENAS JSON válido sem markdown nem texto extra:
{"periodo":"string com período/competência","tipo":"${docType}","kpis":[{"label":"string","value":0,"prefix":"R$","suffix":"","positive":true}],"grupos":[{"nome":"string","valor":0,"itens":[{"conta":"string","valor":0}]}],"insights":["frase 1 simples para leigo","frase 2","frase 3"]}
Para DRE kpis: Receita Bruta, Lucro Bruto, Resultado Operacional, Resultado Líquido.
Para Balanço/Balancete kpis: Ativo Total, Passivo Total, Patrimônio Líquido, Capital de Giro.
Insights: 3 frases simples explicando o resultado para quem não entende contabilidade.
Valores como números sem R$ ou pontos de milhar.`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2000,
        messages: [{
          role: 'user',
          content: [
            { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: b64 } },
            { type: 'text', text: prompt }
          ]
        }]
      })
    });

    const data = await response.json();
    if (data.error) return res.status(500).json({ error: data.error.message });

    const text = data.content.map(i => i.text || '').join('');
    const clean = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);
    parsed.clientName = clientName || 'Cliente';
    res.json(parsed);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
