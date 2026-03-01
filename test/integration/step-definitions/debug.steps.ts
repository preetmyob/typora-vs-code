/**
 * Debug test to see what extensions are available
 */

import * as vscode from 'vscode';

suite('Debug Extension Loading', () => {
  test('List all extensions', async () => {
    console.log('=== ALL EXTENSIONS ===');
    const allExtensions = vscode.extensions.all;
    console.log(`Total extensions: ${allExtensions.length}`);
    
    // List first 10 extensions to see what's there
    console.log('\nFirst 10 extensions:');
    allExtensions.slice(0, 10).forEach(ext => {
      console.log(`  - ${ext.id}`);
    });
    
    // Look for any extension with typora in the name or path
    console.log('\nSearching for Typora-related extensions:');
    allExtensions.forEach(ext => {
      const id = ext.id.toLowerCase();
      const name = (ext.packageJSON?.name || '').toLowerCase();
      const path = ext.extensionPath.toLowerCase();
      
      if (id.includes('typora') || name.includes('typora') || path.includes('typora')) {
        console.log('Found Typora extension:');
        console.log('  ID:', ext.id);
        console.log('  Name:', ext.packageJSON?.name);
        console.log('  Publisher:', ext.packageJSON?.publisher);
        console.log('  Active:', ext.isActive);
        console.log('  Path:', ext.extensionPath);
      }
    });
    
    // Try to get the extension with different IDs
    const ids = [
      'typora-vscode.typora-markdown-editor',
      'typora-markdown-editor',
      'vscode.typora-markdown-editor',
      'undefined_publisher.typora-markdown-editor'
    ];
    
    console.log('\n=== TRYING DIFFERENT IDS ===');
    for (const id of ids) {
      const ext = vscode.extensions.getExtension(id);
      console.log(`ID "${id}": ${ext ? 'FOUND' : 'NOT FOUND'}`);
      if (ext) {
        console.log('  Actual ID:', ext.id);
        console.log('  Active:', ext.isActive);
      }
    }
    
    // Try to execute the command to trigger activation
    console.log('\n=== TRYING TO TRIGGER ACTIVATION ===');
    try {
      const commands = await vscode.commands.getCommands(true);
      const typoraCommands = commands.filter(cmd => cmd.includes('typora'));
      console.log('Typora commands found:', typoraCommands);
    } catch (error) {
      console.log('Error getting commands:', error);
    }
  });
});
