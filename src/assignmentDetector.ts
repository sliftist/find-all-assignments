import * as vscode from 'vscode';
import { parser } from './parser';

/**
 * Detects if a reference location is an assignment in the AST
 */
export class AssignmentDetector {
  /**
   * Check if the given location represents an assignment
   */
  public async isAssignment(
    uri: vscode.Uri,
    position: vscode.Position
  ): Promise<boolean> {
    const parsed = await parser.parseFile(uri);
    if (!parsed) {
      return false;
    }

    const offset = parser.positionToOffset(parsed.sourceText, position);
    return this.findAssignmentAtOffset(parsed.ast, offset, parsed.sourceText);
  }

  /**
   * Walk the AST to find if the offset is in an assignment context
   */
  private findAssignmentAtOffset(
    node: any,
    targetOffset: number,
    sourceText: string
  ): boolean {
    if (!node || typeof node !== 'object') {
      return false;
    }

    // Check if this node contains our target offset
    if (node.span) {
      const { start, end } = node.span;
      if (targetOffset < start || targetOffset > end) {
        return false; // Target is not in this subtree
      }
    }

    // Check if this is an assignment expression
    if (node.type === 'AssignmentExpression') {
      // Check if target is in the left side (the thing being assigned to)
      if (node.left && this.containsOffset(node.left, targetOffset)) {
        return true;
      }
    }

    // Check if this is a variable declarator with an initializer
    if (node.type === 'VariableDeclarator') {
      // Only count as assignment if there's an initializer (= value)
      if (node.init && node.id && this.containsOffset(node.id, targetOffset)) {
        return true;
      }
    }

    // Check if this is an assignment pattern (destructuring)
    if (node.type === 'AssignmentPattern') {
      if (node.left && this.containsOffset(node.left, targetOffset)) {
        return true;
      }
    }

    // Check for property assignments in object literals
    if (node.type === 'KeyValueProperty') {
      if (node.key && this.containsOffset(node.key, targetOffset)) {
        // This is a property definition, not really an assignment to an external variable
        // Only count if the key is a computed property with our identifier
        return false;
      }
    }

    // Check for update expressions (++, --)
    // Note: The plan says to include these in "all assignments" mode
    if (node.type === 'UpdateExpression') {
      if (node.argument && this.containsOffset(node.argument, targetOffset)) {
        // This is technically a mutation, but plan specifies assignments only
        // Keeping this for completeness but can be toggled
        return false; // Not a direct assignment
      }
    }

    // Recursively check children
    for (const key in node) {
      if (key === 'span' || key === 'type') {
        continue;
      }

      const value = node[key];
      
      if (Array.isArray(value)) {
        for (const item of value) {
          if (this.findAssignmentAtOffset(item, targetOffset, sourceText)) {
            return true;
          }
        }
      } else if (value && typeof value === 'object') {
        if (this.findAssignmentAtOffset(value, targetOffset, sourceText)) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Check if a node's span contains the target offset
   */
  private containsOffset(node: any, offset: number): boolean {
    if (!node || !node.span) {
      return false;
    }
    return node.span.start <= offset && offset <= node.span.end;
  }

  /**
   * Extract identifier name at a specific offset
   */
  private getIdentifierAtOffset(node: any, offset: number): string | null {
    if (!node || typeof node !== 'object') {
      return null;
    }

    if (node.type === 'Identifier' && this.containsOffset(node, offset)) {
      return node.value || null;
    }

    // Check children
    for (const key in node) {
      if (key === 'span' || key === 'type') {
        continue;
      }

      const value = node[key];
      
      if (Array.isArray(value)) {
        for (const item of value) {
          const result = this.getIdentifierAtOffset(item, offset);
          if (result) {
            return result;
          }
        }
      } else if (value && typeof value === 'object') {
        const result = this.getIdentifierAtOffset(value, offset);
        if (result) {
          return result;
        }
      }
    }

    return null;
  }
}

export const detector = new AssignmentDetector();
