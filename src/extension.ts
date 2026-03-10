import * as vscode from 'vscode';
import { detector } from './assignmentDetector';
import { parser } from './parser';
import { AssignmentsViewProvider } from './assignmentsView';

let assignmentsViewProvider: AssignmentsViewProvider;

/**
 * Activates the extension
 */
export function activate(context: vscode.ExtensionContext) {
  console.log('Find All Assignments extension is now active');

  // Register the assignments tree view
  assignmentsViewProvider = new AssignmentsViewProvider();
  const treeView = vscode.window.createTreeView('findAllAssignmentsView', {
    treeDataProvider: assignmentsViewProvider
  });
  context.subscriptions.push(treeView);

  // Register the find all assignments command
  const disposable = vscode.commands.registerCommand(
    'findAllAssignments.find',
    async () => {
      await findAllAssignments();
    }
  );

  context.subscriptions.push(disposable);

  // Clear parser cache when files change
  const fileWatcher = vscode.workspace.onDidChangeTextDocument((event) => {
    parser.removeCacheEntry(event.document.uri);
  });

  context.subscriptions.push(fileWatcher);
}

/**
 * Main command implementation
 */
async function findAllAssignments() {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showErrorMessage('No active editor');
    return;
  }

  const document = editor.document;
  const position = editor.selection.active;

  // Check if this is a TypeScript file
  if (document.languageId !== 'typescript' && document.languageId !== 'typescriptreact') {
    vscode.window.showErrorMessage('This command only works with TypeScript files');
    return;
  }

  // Show progress indicator
  await vscode.window.withProgress(
    {
      location: vscode.ProgressLocation.Notification,
      title: 'Finding all assignments...',
      cancellable: true,
    },
    async (progress, token) => {
      try {
        // Step 1: Get all references using VS Code's built-in provider
        progress.report({ message: 'Getting references...', increment: 10 });
        
        const references = await vscode.commands.executeCommand<vscode.Location[]>(
          'vscode.executeReferenceProvider',
          document.uri,
          position
        );

        if (token.isCancellationRequested) {
          return;
        }

        progress.report({ message: 'Filtering assignments...', increment: 20 });

        // Step 2: Filter references to only assignments
        const assignments: vscode.Location[] = [];
        const totalRefs = references ? references.length : 0;
        let processed = 0;

        if (references && references.length > 0) {
          for (const ref of references) {
            if (token.isCancellationRequested) {
              return;
            }

            // Check if this reference is an assignment
            const isAssignment = await detector.isAssignment(
              ref.uri,
              ref.range.start
            );

            if (isAssignment) {
              assignments.push(ref);
            }

            processed++;
            const percentDone = 20 + Math.floor((processed / totalRefs) * 60);
            progress.report({
              message: `Checking reference ${processed}/${totalRefs}...`,
              increment: 0,
            });
          }
        }

        if (token.isCancellationRequested) {
          return;
        }

        progress.report({ message: 'Displaying results...', increment: 90 });

        // Step 3: Display filtered results in custom tree view
        assignmentsViewProvider.setAssignments(assignments, totalRefs);
        
        // Show the tree view
        await vscode.commands.executeCommand('findAllAssignmentsView.focus');

      } catch (error) {
        console.error('Error finding assignments:', error);
        vscode.window.showErrorMessage(
          `Error finding assignments: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    }
  );
}

/**
 * Deactivates the extension
 */
export function deactivate() {
  parser.clearCache();
}
