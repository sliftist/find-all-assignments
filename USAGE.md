# Usage Instructions

## How to Run the Extension

### Option 1: Debug in VS Code (Recommended for Development)

1. Open this folder in VS Code
2. Press `F5` or go to Run > Start Debugging
3. A new "Extension Development Host" window will open with the extension loaded
4. Open the `test-example.ts` file (or any TypeScript file)
5. Right-click on any variable name (e.g., `count`, `obj`, `total`)
6. Select **"Find All Assignments"** from the context menu
7. View the filtered results in the references panel

### Option 2: Package and Install

1. Install vsce globally:
   ```bash
   npm install -g @vscode/vsce
   ```

2. Package the extension:
   ```bash
   npm run package
   ```

3. Install the generated `.vsix` file:
   - In VS Code, go to Extensions (Ctrl+Shift+X)
   - Click the "..." menu at the top
   - Select "Install from VSIX..."
   - Choose the generated `find-all-assignments-0.0.1.vsix` file

## How It Works

1. **Right-click on a symbol** in a TypeScript (.ts) or TypeScript React (.tsx) file
2. The extension uses VS Code's built-in "Find All References" API
3. Each reference is parsed using the ultra-fast **SWC parser** (written in Rust)
4. The AST is analyzed to determine if the reference is an assignment
5. Only assignment locations are shown in the results panel

## Supported Assignment Types

✅ **Variable assignments**
```typescript
let x = 5;
x = 10;
```

✅ **Property assignments**
```typescript
obj.prop = value;
obj['key'] = value;
```

✅ **Destructuring assignments**
```typescript
const { x } = obj;
[y] = arr;
```

✅ **Compound assignments**
```typescript
total += 50;
count -= 10;
value *= 2;
```

✅ **Array element assignments**
```typescript
arr[0] = 10;
```

✅ **Assignment patterns in parameters**
```typescript
function greet(message = 'Hello') { }
```

## Performance

- Uses **@swc/core** for parsing (20x faster than TypeScript's native parser)
- Caches parsed ASTs for repeated queries
- Shows progress indicator for large reference lists
- Cancellable operation

## Troubleshooting

### "No active editor" error
- Make sure you have a TypeScript file open and in focus

### "This command only works with TypeScript files" error
- The extension only activates for `.ts` and `.tsx` files
- Check the file extension and language mode (bottom right of VS Code)

### No results found
- The symbol might not have any assignments (only reads)
- Try a variable that you know is assigned somewhere

### Extension not appearing in context menu
- Make sure the file language is set to TypeScript or TypeScript React
- Try reloading VS Code (Developer: Reload Window)

## Development Commands

```bash
# Install dependencies
npm install

# Compile TypeScript
npm run compile

# Watch mode (auto-compile on save)
npm run watch

# Package extension
npm run package
```

## Testing the Extension

Use the provided `test-example.ts` file which contains various assignment patterns:
- Simple variables
- Object properties
- Destructuring
- Compound operators
- Array elements
- Nested properties

Right-click on any identifier and test the "Find All Assignments" feature!
