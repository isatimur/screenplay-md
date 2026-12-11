// Paper sizes in inches, portrait. The type is 12 pt Courier: 10 characters and 6 lines to the inch.
// `lines` is the count of text lines between the 1 inch top and bottom margins.
// `right` is the right margin that leaves a 6 inch (60 column) text block after the 1.5 inch left margin.

export const PAPERS = {
  letter: { w: 8.5, h: 11, lines: 54, right: 1, label: 'US Letter', css: '8.5in 11in' },
  a4: { w: 8.27, h: 11.69, lines: 58, right: 0.77, label: 'A4', css: '210mm 297mm' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'letter';
