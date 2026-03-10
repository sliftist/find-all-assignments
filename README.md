# Find All Assignments

A VS Code extension that finds all assignments to a symbol in TypeScript files.

## Features

- Right-click on any variable, property, or identifier in TypeScript/TSX files
- Select "Find All Assignments" from the context menu
- See all locations where the symbol is assigned a value
- Uses ultra-fast SWC parser for optimal performance
- Filters VS Code's "Find All References" to show only assignments

## Supported Assignment Types

- Variable assignments: `x = value`
- Property assignments: `obj.prop = value`
- Destructuring assignments: `{x} = obj`, `[x] = arr`
- Compound assignments: `+=`, `-=`, `*=`, `/=`, etc.
- Assignment patterns in function parameters

## Usage

1. Place your cursor on or select a symbol in a TypeScript file
2. Right-click to open the context menu
3. Click "Find All Assignments"
4. View results in the references panel

## Requirements

- VS Code 1.85.0 or higher
- TypeScript or TypeScript React files

## License

MIT
