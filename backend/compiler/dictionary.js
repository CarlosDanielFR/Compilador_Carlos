const defaultDictionary = {
    types: {
        int: { code: '0x01', bytes: 2, pattern: '^-?\\d+$' },
        float: { code: '0x02', bytes: 4, pattern: '^-?\\d+\\.\\d+$' },
        hex: { code: '0x03', bytes: 2, pattern: '^0x[0-9A-Fa-f]+$' },
        bool: { code: '0x04', bytes: 1, pattern: '^(true|false)$' },
        string: { code: '0x05', bytes: null, pattern: '^"[^"]*"$' }
    },
    mnemonics: {
        '=': 'MOV',
        '+': 'ADD',
        '-': 'SUB',
        '*': 'MUL',
        '/': 'DIV',
        '%': 'MOD'
    },
    opcodes: {
        MOV: '0x02',
        ADD: '0x01',
        SUB: '0x03',
        MUL: '0x04',
        DIV: '0x05',
        MOD: '0x06'
    },
    registers: ['R1', 'R2', 'R3', 'R4', 'R5', 'R6'],
    temporaries: ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10'],
    symbols: {
        w: { type: 'int', address: '0x10' },
        a: { type: 'int', address: '0x11' },
        b: { type: 'int', address: '0x12' },
        x: { type: 'int', address: '0x13' },
        y: { type: 'int', address: '0x14' },
        z: { type: 'int', address: '0x15' },
        m: { type: 'int', address: '0x16' },
        n: { type: 'int', address: '0x17' },
        res: { type: 'int', address: '0x1F' }
    },
    memory: {
        tempBaseHex: 0x20,
        literalBaseHex: 0x30
    }
};

module.exports = { defaultDictionary };