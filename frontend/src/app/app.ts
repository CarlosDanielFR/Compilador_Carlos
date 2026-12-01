import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  CompilerService,
  CompilerDictionary,
  CompileResponse
} from './services/compiler.service';
import { AstTreeComponent } from './components/ast-tree.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, AstTreeComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private compilerService = inject(CompilerService);

  // Expresión a compilar
  code = 'x = (m + n) * 2';

  // Campos para agregar un nuevo símbolo al diccionario desde la interfaz
  newSymbolName = '';
  newSymbolType = 'int';
  newSymbolAddress = '0x18';

  // Estados reactivos (Signals)
  dictionary = signal<CompilerDictionary | null>(null);
  result = signal<CompileResponse | null>(null);
  error = signal<string | null>(null);
  loading = signal<boolean>(false);

  ngOnInit(): void {
    this.loadDictionary();
  }

  loadDictionary(): void {
    this.compilerService.getDictionary().subscribe({
      next: (dict) => {
        this.dictionary.set(dict);
        this.error.set(null);
      },
      error: (err) => {
        this.error.set(
          err?.error?.error || 'No se pudo conectar con el backend en http://localhost:3000'
        );
      }
    });
  }

  addSymbol(): void {
    const name = this.newSymbolName.trim();
    const address = this.newSymbolAddress.trim();
    const currentDict = this.dictionary();

    if (!name || !address || !currentDict) return;

    this.dictionary.set({
      ...currentDict,
      symbols: {
        ...currentDict.symbols,
        [name]: {
          type: this.newSymbolType,
          address
        }
      }
    });

    this.newSymbolName = '';
  }

  onCompile(): void {
    if (!this.code.trim()) {
      this.error.set('Escribe una expresión antes de compilar.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const currentDict = this.dictionary() || undefined;

    this.compilerService.compile(this.code, currentDict).subscribe({
      next: (res) => {
        this.result.set(res);
        this.dictionary.set(res.dictionary);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.error || 'Error al compilar la expresión.');
        this.loading.set(false);
      }
    });
  }
}
