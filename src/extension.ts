import * as vscode from "vscode";

export function activate(context: vscode.ExtensionContext) {
  const colorDecoration = vscode.window.createTextEditorDecorationType({
    after: {
      margin: "0 0 -0.1rem 0.1rem",
      height: "0.75rem",
      width: "0.75rem",
      border: "1px solid #888",
      contentText: " ",
    },
  });

  const updateDecorations = (editor: vscode.TextEditor) => {
    const text = editor.document.getText();
    const regexStr = vscode.workspace
      .getConfiguration("mycolorpicker")
      .get<string>("pattern")!;
    const regex = new RegExp(regexStr, "g");
    const decorations: vscode.DecorationOptions[] = [];

    let match;
    while ((match = regex.exec(text)) !== null) {
      const r = parseInt(match[1]);
      const g = parseInt(match[2]);
      const b = parseInt(match[3]);
      const a = match[4] ? parseInt(match[4]) / 255 : 1;
      const color = `rgba(${r},${g},${b},${a})`;

      const startPos = editor.document.positionAt(match.index);
      const endPos = editor.document.positionAt(match.index + match[0].length);

      decorations.push({
        range: new vscode.Range(startPos, endPos),
        renderOptions: {
          after: {
            backgroundColor: color,
          },
        },
        hoverMessage: new vscode.MarkdownString(`**${color}**`),
      });
    }

    editor.setDecorations(colorDecoration, decorations);
  };

  if (vscode.window.activeTextEditor) {
    updateDecorations(vscode.window.activeTextEditor);
  }

  vscode.workspace.onDidChangeTextDocument((event) => {
    if (
      vscode.window.activeTextEditor &&
      event.document === vscode.window.activeTextEditor.document
    ) {
      updateDecorations(vscode.window.activeTextEditor);
    }
  });

  vscode.window.onDidChangeActiveTextEditor((editor) => {
    if (editor) updateDecorations(editor);
  });
}

export function deactivate() {}
