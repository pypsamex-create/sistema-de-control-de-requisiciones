
import { FileAttachment } from './types';

export const viewFileInNewTab = (file: FileAttachment | undefined) => {
    if (file && file.dataUrl) {
        const newWindow = window.open();
        if (newWindow) {
            newWindow.document.write(`
                <html style="height: 100%;">
                    <head>
                        <title>${file.name}</title>
                        <style>
                            body { margin: 0; padding: 0; overflow: hidden; height: 100%; }
                            embed { width: 100%; height: 100%; }
                        </style>
                    </head>
                    <body">
                        <embed src="${file.dataUrl}" type="${file.type}">
                    </body>
                </html>
            `);
            newWindow.document.close();
        } else {
            alert('No se pudo abrir la nueva ventana. Por favor, deshabilite el bloqueador de ventanas emergentes.');
        }
    } else {
        alert('No hay archivo para mostrar.');
    }
};
