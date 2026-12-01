function resolveOperandCode(operand, dict, fallbackOffset) {
    if (dict.symbols && dict.symbols[operand]) {
        const sym = dict.symbols[operand];
        if (typeof sym === 'string') return sym;
        if (sym && sym.address) return sym.address;
    }

    if (/^\d+$/.test(operand)) {
        const hex = Number(operand).toString(16).toUpperCase().padStart(2, '0');
        return `0x${hex}`;
    }

    const base = dict.memory && typeof dict.memory.tempBaseHex === 'number'
        ? dict.memory.tempBaseHex
        : 0x20;

    return `0x${(base + fallbackOffset).toString(16).toUpperCase()}`;
}

function generateAssemblyAndMachine(quadruples, dict) {
    if (!dict || !dict.mnemonics || !dict.opcodes || !Array.isArray(dict.registers) || dict.registers.length === 0) {
        throw new Error('El diccionario debe incluir mnemonics, opcodes y registers.');
    }

    const assembly = [];
    const machine = [];
    let regIndex = 0;
    let dynOffset = 0;

    const movMnemonic = dict.mnemonics['='];
    const movOpcode = dict.opcodes[movMnemonic];

    if (!movMnemonic || !movOpcode) {
        throw new Error('Falta configurar el nemónico o el opcode para la asignación ("=").');
    }

    function pickReg() {
        const reg = dict.registers[regIndex % dict.registers.length];
        regIndex++;
        return reg;
    }

    for (const q of quadruples) {
        if (q.op !== '=') {
            const mnemonic = dict.mnemonics[q.op];
            const opcode = dict.opcodes[mnemonic];

            if (!mnemonic || !opcode) {
                throw new Error(`Falta configurar nemónico u opcode en el diccionario para el operador "${q.op}".`);
            }

            const r1 = pickReg();
            const r2 = pickReg();

            assembly.push(
                `${movMnemonic} ${q.arg1}, ${r1}`,
                `${movMnemonic} ${q.arg2}, ${r2}`,
                `${mnemonic} ${r1}, ${r2}`,
                `${movMnemonic} ${r1}, ${q.result}`
            );

            const c1 = resolveOperandCode(q.arg1, dict, dynOffset++);
            const c2 = resolveOperandCode(q.arg2, dict, dynOffset++);
            const cRes = resolveOperandCode(q.result, dict, dynOffset++);

            machine.push(
                `${movOpcode} ${c1} ${r1}`,
                `${movOpcode} ${c2} ${r2}`,
                `${opcode} ${r1} ${r2}`,
                `${movOpcode} ${r1} ${cRes}`
            );
        } else {
            const r = pickReg();

            assembly.push(
                `${movMnemonic} ${q.arg1}, ${r}`,
                `${movMnemonic} ${r}, ${q.result}`
            );

            const cSrc = resolveOperandCode(q.arg1, dict, dynOffset++);
            const cDst = resolveOperandCode(q.result, dict, dynOffset++);

            machine.push(
                `${movOpcode} ${cSrc} ${r}`,
                `${movOpcode} ${r} ${cDst}`
            );
        }
    }

    return { assembly, machine };
}

module.exports = { generateAssemblyAndMachine };