function generateQuadruples(ast, temporaries = ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10']) {
    const quadruples = [];
    let tempIndex = 0;

    function nextTemp() {
        if (tempIndex >= temporaries.length) {
            throw new Error('Se agotaron los registros temporales disponibles');
        }
        return temporaries[tempIndex++];
    }

    function visit(node) {
        if (node.type === 'operand') {
            return node.value;
        }

        if (node.type === 'binary') {
            const arg1 = visit(node.left);
            const arg2 = visit(node.right);
            const temp = nextTemp();
            quadruples.push({
                op: node.operator,
                arg1,
                arg2,
                result: temp
            });
            return temp;
        }

        if (node.type === 'assignment') {
            const rightResult = visit(node.right);
            quadruples.push({
                op: '=',
                arg1: rightResult,
                arg2: '-',
                result: node.left.value
            });
            return node.left.value;
        }

        throw new Error(`Nodo AST no soportado: ${node.type}`);
    }

    visit(ast);
    return quadruples;
}

module.exports = { generateQuadruples };