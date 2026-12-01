import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Token {
  type: string;
  value: string;
}

export interface Quadruple {
  op: string;
  arg1: string;
  arg2: string;
  result: string;
}

export interface SymbolEntry {
  type: string;
  address: string;
}

export interface CompilerDictionary {
  types?: Record<string, any>;
  mnemonics: Record<string, string>;
  opcodes: Record<string, string>;
  registers: string[];
  temporaries: string[];
  symbols: Record<string, SymbolEntry | string>;
  memory?: {
    tempBaseHex?: number;
    literalBaseHex?: number;
  };
}

export interface CompileResponse {
  input: string;
  tokens: Token[];
  tree: any;
  quadruples: Quadruple[];
  assembly: string[];
  machine: string[];
  dictionary: CompilerDictionary;
}

@Injectable({
  providedIn: 'root'
})
export class CompilerService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api';

  getDictionary(): Observable<CompilerDictionary> {
    return this.http.get<CompilerDictionary>(`${this.apiUrl}/dictionary`);
  }

  compile(code: string, dictionary?: Partial<CompilerDictionary>): Observable<CompileResponse> {
    return this.http.post<CompileResponse>(`${this.apiUrl}/compile`, {
      code,
      dictionary
    });
  }
}
