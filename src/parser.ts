import { parseSync, Span } from '@swc/core';
import * as vscode from 'vscode';

export interface ParsedFile {
  ast: any;
  sourceText: string;
}

/**
 * Fast TypeScript parser using SWC (written in Rust, 20x faster than TypeScript parser)
 */
export class FastParser {
  private cache = new Map<string, ParsedFile>();

  /**
   * Parse a TypeScript file and return its AST
   */
  public async parseFile(uri: vscode.Uri): Promise<ParsedFile | null> {
    const cacheKey = uri.toString();
    
    // Check cache first
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    try {
      const document = await vscode.workspace.openTextDocument(uri);
      const sourceText = document.getText();
      
      const ast = parseSync(sourceText, {
        syntax: 'typescript',
        tsx: uri.fsPath.endsWith('.tsx'),
        decorators: true,
        dynamicImport: true,
      });

      const parsed: ParsedFile = { ast, sourceText };
      this.cache.set(cacheKey, parsed);
      return parsed;
    } catch (error) {
      console.error('Error parsing file:', uri.toString(), error);
      return null;
    }
  }

  /**
   * Parse source text directly (for specific snippets)
   */
  public parseText(text: string, isTsx: boolean = false): any | null {
    try {
      return parseSync(text, {
        syntax: 'typescript',
        tsx: isTsx,
        decorators: true,
        dynamicImport: true,
      });
    } catch (error) {
      console.error('Error parsing text:', error);
      return null;
    }
  }

  /**
   * Clear the cache
   */
  public clearCache(): void {
    this.cache.clear();
  }

  /**
   * Remove specific file from cache
   */
  public removeCacheEntry(uri: vscode.Uri): void {
    this.cache.delete(uri.toString());
  }

  /**
   * Convert VS Code position to SWC span offset
   */
  public positionToOffset(sourceText: string, position: vscode.Position): number {
    const lines = sourceText.split('\n');
    let offset = 0;
    
    for (let i = 0; i < position.line && i < lines.length; i++) {
      offset += lines[i].length + 1; // +1 for newline
    }
    
    offset += position.character;
    return offset;
  }

  /**
   * Convert SWC span to VS Code range
   */
  public spanToRange(sourceText: string, span: Span): vscode.Range {
    const lines = sourceText.split('\n');
    let currentOffset = 0;
    let startLine = 0;
    let startChar = 0;
    let endLine = 0;
    let endChar = 0;

    // Find start position
    for (let i = 0; i < lines.length; i++) {
      const lineLength = lines[i].length + 1; // +1 for newline
      if (currentOffset + lineLength > span.start) {
        startLine = i;
        startChar = span.start - currentOffset;
        break;
      }
      currentOffset += lineLength;
    }

    // Find end position
    currentOffset = 0;
    for (let i = 0; i < lines.length; i++) {
      const lineLength = lines[i].length + 1;
      if (currentOffset + lineLength > span.end) {
        endLine = i;
        endChar = span.end - currentOffset;
        break;
      }
      currentOffset += lineLength;
    }

    return new vscode.Range(
      new vscode.Position(startLine, startChar),
      new vscode.Position(endLine, endChar)
    );
  }
}

export const parser = new FastParser();
