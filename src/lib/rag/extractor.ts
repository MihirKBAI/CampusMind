import { RawPageText } from './chunker';
import mammoth from 'mammoth';

/**
 * Extract structured text per page from uploaded PDF, DOCX, or TXT buffer
 */
export async function extractTextFromBuffer(
  buffer: Buffer,
  fileType: 'pdf' | 'docx' | 'txt' | string
): Promise<RawPageText[]> {
  const normalizedType = fileType.toLowerCase().replace(/^\./, '');

  if (normalizedType === 'txt' || normalizedType === 'text') {
    const text = buffer.toString('utf-8');
    return [{ pageNumber: 1, text }];
  }

  if (normalizedType === 'docx') {
    try {
      const result = await mammoth.extractRawText({ buffer });
      const text = result.value;
      // Split large docx into pseudo pages if contains page breaks or large paragraphs
      const pages: RawPageText[] = [];
      const sections = text.split(/\f|\n{4,}/);
      if (sections.length > 1) {
        sections.forEach((sec, idx) => {
          if (sec.trim()) pages.push({ pageNumber: idx + 1, text: sec.trim() });
        });
      } else {
        pages.push({ pageNumber: 1, text });
      }
      return pages.length > 0 ? pages : [{ pageNumber: 1, text: text || 'Empty document' }];
    } catch (err: any) {
      console.error('Docx extraction error:', err);
      throw new Error(`Failed to extract text from DOCX: ${err.message}`);
    }
  }

  if (normalizedType === 'pdf') {
    try {
      // Use dynamic require or import for pdf-parse
      const pdfParse = require('pdf-parse');
      const pages: RawPageText[] = [];
      let currentPage = 1;

      const options = {
        pagerender: function (pageData: any) {
          return pageData.getTextContent().then(function (textContent: any) {
            let lastY: number | null = null;
            let text = '';
            for (let item of textContent.items) {
              if (lastY == item.transform[5] || !lastY) {
                text += item.str;
              } else {
                text += '\n' + item.str;
              }
              lastY = item.transform[5];
            }
            pages.push({
              pageNumber: currentPage++,
              text: text.trim(),
            });
            return text;
          });
        },
      };

      const data = await pdfParse(buffer, options);

      if (pages.length === 0 && data.text) {
        // Fallback if pagerender didn't populate separate pages
        return [{ pageNumber: 1, text: data.text.trim() }];
      }

      return pages.length > 0 ? pages : [{ pageNumber: 1, text: data.text || 'No text extracted' }];
    } catch (err: any) {
      console.error('PDF extraction error:', err);
      // If pdf-parse fails or produces empty text, fallback
      const text = buffer.toString('utf-8');
      return [{ pageNumber: 1, text: text || 'PDF could not be parsed' }];
    }
  }

  // Generic fallback
  return [{ pageNumber: 1, text: buffer.toString('utf-8') }];
}
