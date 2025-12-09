const express = require('express');
const bodyParser = require('body-parser');
const { PDFDocument } = require('pdf-lib');

const app = express();
// Aumentamos el límite de tamaño para archivos grandes
app.use(bodyParser.json({ limit: '50mb' }));

app.get('/', (req, res) => {
    res.send('¡Hola! El servidor de PDF está vivo.');
});

app.post('/merge', async (req, res) => {
    try {
        const files = req.body.files; 
        
        if (!files || files.length === 0) {
            return res.status(400).send('No se enviaron archivos');
        }

        // Crear PDF vacío
        const mergedPdf = await PDFDocument.create();

        for (const file of files) {
            // Convertir de base64 a binario
            const pdfBytes = Buffer.from(file.fileData, 'base64');
            const pdf = await PDFDocument.load(pdfBytes);
            // Copiar páginas
            const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
            copiedPages.forEach((page) => mergedPdf.addPage(page));
        }

        const mergedPdfBytes = await mergedPdf.save();
        const mergedPdfBase64 = Buffer.from(mergedPdfBytes).toString('base64');

        res.json({ status: 'success', mergedPdfBase64: mergedPdfBase64 });

    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 'error', message: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor escuchando en puerto ${PORT}`));