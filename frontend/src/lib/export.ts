import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { saveAs } from 'file-saver';
import type { GeneratedPaper } from './generate-paper';

(pdfMake as any).vfs = pdfFonts;

function formatSubjectName(name: string): string {
  return name.replace(/\s+/g, '-');
}

function getFileName(paper: GeneratedPaper, ext: string): string {
  const subj = formatSubjectName(paper.metadata.subject);
  return 'PaperFlow_' + subj + '_Set-' + paper.set + '.' + ext;
}

type DocxAlignment = 'center' | 'left' | 'right';

function makeParagraph(text: string, options: { bold?: boolean; italics?: boolean; alignment?: DocxAlignment } = {}): Paragraph {
  const runs = [new TextRun({ text, bold: options.bold, italics: options.italics })];
  return new Paragraph({ children: runs, alignment: options.alignment });
}

export function downloadPDF(paper: GeneratedPaper): void {
  const content: any[] = [];

  content.push({ text: paper.metadata.college, style: 'header', alignment: 'center' });
  content.push({ text: paper.metadata.examination, style: 'subheader', alignment: 'center', margin: [0, 4] });
  content.push({ text: paper.metadata.programme + ' - ' + paper.metadata.branch, style: 'subheader2', alignment: 'center', margin: [0, 0, 0, 4] });
  content.push({ text: 'Subject: ' + paper.metadata.subject + ' (' + paper.metadata.subjectCode + ')', style: 'subheader2', alignment: 'center' });
  content.push({ text: 'Semester: ' + paper.metadata.semester + '   Scheme: ' + paper.metadata.scheme, style: 'subheader2', alignment: 'center', margin: [0, 0, 0, 4] });
  content.push({ text: 'Date: ' + paper.metadata.date + '   Time: ' + paper.metadata.time, style: 'subheader2', alignment: 'center' });
  content.push({ text: 'Maximum Marks: ' + paper.metadata.maximumMarks, style: 'subheader2', alignment: 'center', margin: [0, 0, 0, 8] });

  paper.metadata.instructions.forEach((ins, i) => {
    content.push({ text: (i + 1) + '. ' + ins, style: 'instruction', margin: [0, 2, 0, 2] });
  });

  content.push({ text: '', margin: [0, 8] });

  paper.questionGroups.forEach((group, gi) => {
    content.push({ text: group.unit + ' \u2014 ' + (group.type === 'choice' ? 'OR Choice' : 'Compulsory') + ' (' + group.totalMarks + ' marks)', style: 'unitHeader', margin: [0, 8, 0, 4] });

    group.questions.forEach((q, qi) => {
      const qLabel = 'Q' + (gi * group.questions.length + qi + 1);
      content.push({ text: qLabel + ' (' + q.marks + ' marks)', style: 'question', margin: [0, 4, 0, 2] });
      q.subQuestions.forEach((sq) => {
        content.push({ text: '  ' + sq.label + ') ' + sq.text + '  [' + sq.marks + ' marks]', style: 'subQuestion', margin: [20, 2, 0, 2] });
      });
    });
  });

  content.push({ text: '', margin: [0, 16] });
  content.push({ text: paper.metadata.footerText, style: 'footer', alignment: 'center' });

  const docDefinition = {
    pageSize: 'A4' as const,
    pageMargins: [40, 60, 40, 60] as [number, number, number, number],
    content,
    styles: {
      header: { fontSize: 18, bold: true, alignment: 'center' as const },
      subheader: { fontSize: 14, bold: true, alignment: 'center' as const },
      subheader2: { fontSize: 11, alignment: 'center' as const },
      unitHeader: { fontSize: 12, bold: true, decoration: 'underline' as const },
      question: { fontSize: 11, bold: true },
      subQuestion: { fontSize: 11 },
      instruction: { fontSize: 10, italics: true },
      footer: { fontSize: 10, bold: true, italics: true },
    },
    defaultStyle: { font: 'Roboto' },
  };

  pdfMake.createPdf(docDefinition).download(getFileName(paper, 'pdf'));
}

export async function downloadDOCX(paper: GeneratedPaper): Promise<void> {
  const children: Paragraph[] = [];

  children.push(makeParagraph(paper.metadata.college, { bold: true, alignment: 'center' }));
  children.push(makeParagraph(paper.metadata.examination, { bold: true, alignment: 'center' }));
  children.push(makeParagraph(paper.metadata.programme + ' - ' + paper.metadata.branch, { bold: true, alignment: 'center' }));
  children.push(makeParagraph('Subject: ' + paper.metadata.subject + ' (' + paper.metadata.subjectCode + ')', { alignment: 'center' }));
  children.push(makeParagraph('Semester: ' + paper.metadata.semester + '   Scheme: ' + paper.metadata.scheme, { alignment: 'center' }));
  children.push(makeParagraph('Date: ' + paper.metadata.date + '   Time: ' + paper.metadata.time, { alignment: 'center' }));
  children.push(makeParagraph('Maximum Marks: ' + paper.metadata.maximumMarks, { alignment: 'center' }));
  children.push(makeParagraph(''));

  paper.metadata.instructions.forEach((ins, i) => {
    children.push(makeParagraph((i + 1) + '. ' + ins, { italics: true }));
  });
  children.push(makeParagraph(''));

  paper.questionGroups.forEach((group, gi) => {
    children.push(makeParagraph(group.unit + ' \u2014 ' + (group.type === 'choice' ? 'OR Choice' : 'Compulsory') + ' (' + group.totalMarks + ' marks)', { bold: true }));
    group.questions.forEach((q, qi) => {
      const qLabel = 'Q' + (gi * group.questions.length + qi + 1);
      children.push(makeParagraph(qLabel + ' (' + q.marks + ' marks)', { bold: true }));
      q.subQuestions.forEach((sq) => {
        children.push(makeParagraph('  ' + sq.label + ') ' + sq.text + '  [' + sq.marks + ' marks]', { italics: true }));
      });
    });
  });

  children.push(makeParagraph(''));
  children.push(makeParagraph(paper.metadata.footerText, { bold: true, italics: true, alignment: 'center' }));

  const doc = new Document({ sections: [{ properties: {}, children }] });
  const blob = await Packer.toBlob(doc);
  const fileName = getFileName(paper, 'docx');
  saveAs(blob, fileName);
}