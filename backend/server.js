const express = require('express');
const cors = require('cors');
const { defaultDictionary } = require('./compiler/dictionary');
const { parseAssignment } = require('./compiler/lexerAndParser');
const { generateQuadruples } = require('./compiler/quadruples');
const { generateAssemblyAndMachine } = require('./compiler/codegen');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Servidor Express del compilador funcionando');
});

app.get('/api/dictionary', (req, res) => {
    res.json(defaultDictionary);
});

app.post('/api/compile', (req, res) => {
    try {
        const { code, dictionary } = req.body;

        if (!code || typeof code !== 'string') {
            return res.status(400).json({ error: 'Debes enviar un "code" en texto plano.' });
        }

        const activeDict = {
            mnemonics: { ...defaultDictionary.mnemonics, ...(dictionary?.mnemonics || {}) },
            opcodes: { ...defaultDictionary.opcodes, ...(dictionary?.opcodes || {}) },
            registers: dictionary?.registers?.length ? dictionary.registers : defaultDictionary.registers,
            temporaries: dictionary?.temporaries?.length ? dictionary.temporaries : defaultDictionary.temporaries,
            symbols: { ...defaultDictionary.symbols, ...(dictionary?.symbols || {}) }
        };

        const { tokens, tree } = parseAssignment(code.trim());
        const quadruples = generateQuadruples(tree, activeDict.temporaries);
        const { assembly, machine } = generateAssemblyAndMachine(quadruples, activeDict);

        return res.json({
            input: code.trim(),
            tokens,
            tree,
            quadruples,
            assembly,
            machine,
            dictionary: activeDict
        });
    } catch (err) {
        return res.status(400).json({ error: err.message });
    }
});

app.listen(port, () => {
    console.log(`Servidor escuchando en http://localhost:${port}`);
});