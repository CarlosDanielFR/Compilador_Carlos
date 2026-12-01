function tokenize(source) {
    const tokenRegex = /\s*([A-Za-z_][A-Za-z0-9_]*|\d+|[=+\-*/()])\s*/g;
    const tokens = [];
    let match;
    let index = 0;

    while ((match = tokenRegex.exec(source)) !== null) {
        if (match.index !== index) {
            throw new Error(`Carácter inesperado cerca de: "${source.slice(index)}"`);
        }
        const value = match[1];
        let type = 'UNKNOWN';

        if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(value)) type = 'IDENTIFIER';
        else if (/^\d+$/.test(value)) type = 'NUMBER';
        else if (value === '=') type = 'ASSIGN';
        else if (/^[+\-*/]$/.test(value)) type = 'OPERATOR';
        else if (value === '(' || value === ')') type = 'PAREN';

        tokens.push({ type, value });
        index = tokenRegex.lastIndex;
    }

    if (index < source.length) {
        throw new Error(`Carácter no reconocido en: "${source.slice(index)}"`);
    }

    return tokens;
}

function parseAssignment(source) {
    const tokens = tokenize(source);
    const eqIndex = tokens.findIndex(t => t.type === 'ASSIGN');

    if (eqIndex !== 1 || tokens[0].type !== 'IDENTIFIER') {
        throw new Error('Se espera una asignación válida del tipo: w = a + b');
    }

    const target = tokens[0].value;
    const exprTokens = tokens.slice(eqIndex + 1);

    if (exprTokens.length === 0) {
        throw new Error('Falta la expresión del lado derecho de "="');
    }

    const precedence = { '+': 1, '-': 1, '*': 2, '/': 2 };
    const outputQueue = [];
    const operatorStack = [];

    for (const token of exprTokens) {
        if (token.type === 'IDENTIFIER' || token.type === 'NUMBER') {
            outputQueue.push({ type: 'operand', value: token.value });
        } else if (token.type === 'OPERATOR') {
            while (
                operatorStack.length > 0 &&
                operatorStack[operatorStack.length - 1].type === 'OPERATOR' &&
                precedence[operatorStack[operatorStack.length - 1].value] >= precedence[token.value]
                ) {
                const op = operatorStack.pop();
                const right = outputQueue.pop();
                const left = outputQueue.pop();
                if (!left || !right) throw new Error('Expresión aritmética mal formada');
                outputQueue.push({ type: 'binary', operator: op.value, left, right });
            }
            operatorStack.push(token);
        } else if (token.value === '(') {
            operatorStack.push(token);
        } else if (token.value === ')') {
            while (operatorStack.length > 0 && operatorStack[operatorStack.length - 1].value !== '(') {
                const op = operatorStack.pop();
                const right = outputQueue.pop();
                const left = outputQueue.pop();
                if (!left || !right) throw new Error('Expresión aritmética mal formada');
                outputQueue.push({ type: 'binary', operator: op.value, left, right });
            }
            if (operatorStack.length === 0) throw new Error('Paréntesis desbalanceados');
            operatorStack.pop();
        }
    }

    while (operatorStack.length > 0) {
        const op = operatorStack.pop();
        if (op.value === '(') throw new Error('Paréntesis desbalanceados');
        const right = outputQueue.pop();
        const left = outputQueue.pop();
        if (!left || !right) throw new Error('Expresión aritmética mal formada');
        outputQueue.push({ type: 'binary', operator: op.value, left, right });
    }

    if (outputQueue.length !== 1) {
        throw new Error('Expresión inválida');
    }

    const tree = {
        type: 'assignment',
        operator: '=',
        left: { type: 'operand', value: target },
        right: outputQueue[0]
    };

    return { tokens, tree };
}

module.exports = { tokenize, parseAssignment };