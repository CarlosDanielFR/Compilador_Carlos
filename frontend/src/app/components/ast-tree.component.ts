import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

interface VisualNode {
  id: number;
  label: string;
  kind: 'operator' | 'operand';
  x: number;
  y: number;
}

interface VisualEdge {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

@Component({
  selector: 'app-ast-tree',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="svg-wrapper">
      <svg
        [attr.viewBox]="'0 0 ' + width + ' ' + height"
        [style.width.px]="width"
        [style.height.px]="height"
      >
        <!-- Líneas de conexión -->
        @for (edge of edges; track $index) {
          <line
            [attr.x1]="edge.x1"
            [attr.y1]="edge.y1"
            [attr.x2]="edge.x2"
            [attr.y2]="edge.y2"
            stroke="#94a3b8"
            stroke-width="2"
          />
        }

        <!-- Nodos del árbol -->
        @for (node of nodes; track node.id) {
          <g [attr.transform]="'translate(' + node.x + ',' + node.y + ')'">
            <circle
              r="22"
              [attr.fill]="node.kind === 'operator' ? '#2563eb' : '#0f172a'"
              [attr.stroke]="node.kind === 'operator' ? '#1d4ed8' : '#334155'"
              stroke-width="2.5"
            />
            <text
              text-anchor="middle"
              dy="5"
              fill="#ffffff"
              font-family="Consolas, monospace"
              font-size="14"
              font-weight="bold"
            >
              {{ node.label }}
            </text>
          </g>
        }
      </svg>
    </div>
  `,
  styles: [`
    .svg-wrapper {
      width: 100%;
      overflow-x: auto;
      display: flex;
      justify-content: center;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 1rem 0.5rem;
    }
    svg {
      max-width: 100%;
      height: auto;
    }
  `]
})
export class AstTreeComponent implements OnChanges {
  @Input() tree: any = null;

  nodes: VisualNode[] = [];
  edges: VisualEdge[] = [];
  width = 360;
  height = 240;

  private nextId = 1;
  private readonly xGap = 76;
  private readonly yGap = 78;

  ngOnChanges(): void {
    this.buildLayout();
  }

  private getChildren(node: any): any[] {
    if (!node || typeof node !== 'object') return [];
    const list: any[] = [];
    if (node.left) list.push(node.left);
    if (node.right) list.push(node.right);
    return list;
  }

  private countLeaves(node: any): number {
    const children = this.getChildren(node);
    if (children.length === 0) return 1;
    return children.reduce((sum, child) => sum + this.countLeaves(child), 0);
  }

  private getDepth(node: any): number {
    const children = this.getChildren(node);
    if (children.length === 0) return 1;
    return 1 + Math.max(...children.map((c) => this.getDepth(c)));
  }

  private buildLayout(): void {
    this.nodes = [];
    this.edges = [];
    this.nextId = 1;

    if (!this.tree) return;

    const leaves = this.countLeaves(this.tree);
    const depth = this.getDepth(this.tree);

    this.width = Math.max(340, leaves * this.xGap + 60);
    this.height = Math.max(200, depth * this.yGap + 40);

    this.traverse(this.tree, 30, this.width - 30, 42);
  }

  private traverse(node: any, minX: number, maxX: number, y: number): { x: number; y: number } {
    const x = (minX + maxX) / 2;
    const isOperator = Boolean(node.operator);
    const label = String(node.operator ?? node.value ?? '?');

    this.nodes.push({
      id: this.nextId++,
      label,
      kind: isOperator ? 'operator' : 'operand',
      x,
      y
    });

    const children = this.getChildren(node);
    if (children.length > 0) {
      const totalLeaves = children.reduce((sum, c) => sum + this.countLeaves(c), 0);
      let cursorX = minX;

      for (const child of children) {
        const childLeaves = this.countLeaves(child);
        const span = ((maxX - minX) * childLeaves) / totalLeaves;
        const childPos = this.traverse(child, cursorX, cursorX + span, y + this.yGap);

        this.edges.push({
          x1: x,
          y1: y,
          x2: childPos.x,
          y2: childPos.y
        });

        cursorX += span;
      }
    }

    return { x, y };
  }
}
