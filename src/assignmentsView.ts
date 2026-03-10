import * as vscode from 'vscode';
import * as path from 'path';

export class AssignmentsViewProvider implements vscode.TreeDataProvider<AssignmentItem> {
  private _onDidChangeTreeData: vscode.EventEmitter<AssignmentItem | undefined | null | void> = new vscode.EventEmitter<AssignmentItem | undefined | null | void>();
  readonly onDidChangeTreeData: vscode.Event<AssignmentItem | undefined | null | void> = this._onDidChangeTreeData.event;

  private assignments: vscode.Location[] = [];
  private totalReferences: number = 0;

  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  setAssignments(assignments: vscode.Location[], totalReferences: number): void {
    this.assignments = assignments;
    this.totalReferences = totalReferences;
    this.refresh();
  }

  getTreeItem(element: AssignmentItem): vscode.TreeItem {
    return element;
  }

  async getChildren(element?: AssignmentItem): Promise<AssignmentItem[]> {
    if (!element) {
      // Root level - group by file
      const fileGroups = new Map<string, vscode.Location[]>();
      
      for (const location of this.assignments) {
        const filePath = location.uri.fsPath;
        if (!fileGroups.has(filePath)) {
          fileGroups.set(filePath, []);
        }
        fileGroups.get(filePath)!.push(location);
      }

      const items: AssignmentItem[] = [];
      
      // Add summary item
      items.push(new AssignmentItem(
        `${this.assignments.length} assignment(s) found out of ${this.totalReferences} reference(s)`,
        vscode.TreeItemCollapsibleState.None,
        undefined,
        'summary'
      ));

      // Add file groups
      for (const [filePath, locations] of fileGroups) {
        const uri = locations[0].uri;
        const fileName = path.basename(filePath);
        const item = new AssignmentItem(
          `${fileName} (${locations.length})`,
          vscode.TreeItemCollapsibleState.Expanded,
          uri,
          'file',
          locations
        );
        items.push(item);
      }

      return items;
    } else if (element.contextValue === 'file' && element.locations) {
      // Children of file - individual assignments with code preview
      const items: AssignmentItem[] = [];
      
      for (const location of element.locations) {
        const preview = await this.getCodePreview(location);
        const lineNumber = location.range.start.line + 1;
        const columnNumber = location.range.start.character + 1;
        
        const item = new AssignmentItem(
          preview,
          vscode.TreeItemCollapsibleState.None,
          undefined,  // Don't set resourceUri - causes yellow text
          'assignment',
          undefined,
          location,
          lineNumber
        );
        item.command = {
          command: 'vscode.open',
          title: 'Open',
          arguments: [location.uri, { selection: location.range }]
        };
        items.push(item);
      }
      
      return items;
    }

    return [];
  }

  private async getCodePreview(location: vscode.Location): Promise<string> {
    try {
      const document = await vscode.workspace.openTextDocument(location.uri);
      const line = document.lineAt(location.range.start.line);
      const text = line.text.trim();
      
      // Limit preview length
      const maxLength = 80;
      if (text.length > maxLength) {
        return text.substring(0, maxLength) + '...';
      }
      
      return text;
    } catch (error) {
      return '<unable to read>';
    }
  }
}

class AssignmentItem extends vscode.TreeItem {
  constructor(
    public readonly label: string,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState,
    public readonly resourceUri?: vscode.Uri,
    public readonly contextValue?: string,
    public readonly locations?: vscode.Location[],
    public readonly location?: vscode.Location,
    public readonly lineNumber?: number
  ) {
    super(label, collapsibleState);

    if (contextValue === 'file' && resourceUri) {
      this.iconPath = vscode.ThemeIcon.File;
      this.tooltip = resourceUri.fsPath;
    } else if (contextValue === 'assignment' && location && lineNumber) {
      // No icon, no resourceUri - just plain text
      this.tooltip = `Line ${lineNumber}, Column ${location.range.start.character + 1}`;
    } else if (contextValue === 'summary') {
      this.iconPath = new vscode.ThemeIcon('info');
    }
  }
}
