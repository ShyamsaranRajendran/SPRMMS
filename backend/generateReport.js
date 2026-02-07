const fs = require("fs");
const { PDFDocument, rgb, StandardFonts } = require("pdf-lib");

async function generatePDF(fields) {
  try {
    // Load background image
    const backgroundPath = __dirname + "/report-background-table.jpg";
    
    if (!fs.existsSync(backgroundPath)) {
      throw new Error("Background image not found: " + backgroundPath);
    }
    
    const bgBytes = fs.readFileSync(backgroundPath);

    // Create PDF
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([794, 1123]); // A4 (96 DPI)

    // Embed background
    const bgImage = await pdfDoc.embedJpg(bgBytes);
    page.drawImage(bgImage, { x: 0, y: 0, width: 794, height: 1123 });

    // Font
    const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // Writer function
    function write(text, x, y, size = 10) {
      if (!text) text = "";
      page.drawText(String(text), {
        x,
        y,
        size,
        font,
        color: rgb(0, 0, 0),
      });
    }

    // Text wrapper for comments
    function wrapText(text, maxWidth, fontSize) {
      if (!text) return [];
      const words = String(text).split(' ');
      const lines = [];
      let currentLine = '';

      words.forEach(word => {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        const testWidth = font.widthOfTextAtSize(testLine, fontSize);
        
        if (testWidth > maxWidth && currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = testLine;
        }
      });
      
      if (currentLine) {
        lines.push(currentLine);
      }
      
      return lines;
    }

    // ------------------------------------
    // POSITIONING (ALIGNED WITH BACKGROUND FORM)
    // ------------------------------------

    // Project Title (with wrapping)
    const titleText = fields.projectTitle || '';
    const titleLines = wrapText(titleText, 520, 13);
    let titleY = 1123 - 218;
    titleLines.forEach((line, index) => {
      if (index < 2) { // Limit to 2 lines
        write(line, 180, titleY - (index * 16), 14);
      }
    });

    // STUDENT DETAILS (REGISTER NO, NAME, SUPERVISED BY)
    // Row 1 - Student 1
    const s1RegNoLines = wrapText(fields.student1_regNo || '', 80, 13);
    s1RegNoLines.forEach((line, index) => {
      if (index < 1) write(line, 85, 1123 - 335 - (index * 13), 13);
    });
    
    const s1NameLines = wrapText(fields.student1_name || '', 350, 13);
    s1NameLines.forEach((line, index) => {
      if (index < 1) write(line, 180, 1123 - 335 - (index * 13), 13);
    });
    
    const supervisorLines = wrapText(fields.supervisor || '', 200, 13);
    supervisorLines.forEach((line, index) => {
      if (index < 1) write(line, 560, 1123 - 430 - (index * 13), 13);
    });

    // Row 2 - Student 2
    const s2RegNoLines = wrapText(fields.student2_regNo || '', 80, 13);
    s2RegNoLines.forEach((line, index) => {
      if (index < 1) write(line, 85, 1123 - 385 - (index * 13), 13);
    });
    
    const s2NameLines = wrapText(fields.student2_name || '', 350, 13);
    s2NameLines.forEach((line, index) => {
      if (index < 1) write(line, 180, 1123 - 385 - (index * 13), 13);
    });

    // Row 3 - Student 3
    const s3RegNoLines = wrapText(fields.student3_regNo || '', 80, 13);
    s3RegNoLines.forEach((line, index) => {
      if (index < 1) write(line, 85, 1123 - 435 - (index * 13), 13);
    });
    
    const s3NameLines = wrapText(fields.student3_name || '', 350, 13);
    s3NameLines.forEach((line, index) => {
      if (index < 1) write(line, 180, 1123 - 435 - (index * 13), 13);
    });

    
    
    // MARKING CRITERIA (Left column) - Dynamic from backend with wrapping
    // Criteria 1
    const criteria1 = ((fields.criteria1_line1 || '') + ' ' + (fields.criteria1_line2 || '')).trim();
    const criteria1Lines = wrapText(criteria1, 160, 13);
    let criteria1Y = 1123 - 608;
    criteria1Lines.forEach((line, index) => {
      if (index < 2) write(line, 80, criteria1Y - (index * 14), 13);
    });
    
    // Criteria 2
    const criteria2 = ((fields.criteria2_line1 || '') + ' ' + (fields.criteria2_line2 || '')).trim();
    const criteria2Lines = wrapText(criteria2, 160, 13);
    let criteria2Y = 1123 - 650;
    criteria2Lines.forEach((line, index) => {
      if (index < 2) write(line, 80, criteria2Y - (index * 14), 13);
    });
    
    // Criteria 3
    const criteria3 = ((fields.criteria3_line1 || '') + ' ' + (fields.criteria3_line2 || '')).trim();
    const criteria3Lines = wrapText(criteria3, 160, 13);
    let criteria3Y = 1123 - 694;
    criteria3Lines.forEach((line, index) => {
      if (index < 2) write(line, 80, criteria3Y - (index * 14), 13);
    });
    
    // Criteria 4
    const criteria4 = ((fields.criteria4_line1 || '') + ' ' + (fields.criteria4_line2 || '')).trim();
    const criteria4Lines = wrapText(criteria4, 160, 13);
    let criteria4Y = 1123 - 735;
    criteria4Lines.forEach((line, index) => {
      if (index < 2) write(line, 80, criteria4Y - (index * 14), 13);
    });
    
    // Criteria 5
    const criteria5 = ((fields.criteria5_line1 || '') + ' ' + (fields.criteria5_line2 || '')).trim();
    const criteria5Lines = wrapText(criteria5, 160, 13);
    let criteria5Y = 1123 - 775;
    criteria5Lines.forEach((line, index) => {
      if (index < 2) write(line, 80, criteria5Y - (index * 14), 13);
    });
    
    write('Total', 140, 1123 - 810, 13);

    // MAX MARKS Column (Dynamic from backend) - with wrapping
    if (fields.maxMarks1) write(String(fields.maxMarks1), 272, 1123 - 615, 14);
    if (fields.maxMarks2) write(String(fields.maxMarks2), 272, 1123 - 659, 14);
    if (fields.maxMarks3) write(String(fields.maxMarks3), 272, 1123 - 703, 14);
    if (fields.maxMarks4) write(String(fields.maxMarks4), 272, 1123 - 747, 14);
    if (fields.maxMarks5) write(String(fields.maxMarks5), 272, 1123 - 784, 14);
    if (fields.totalMaxMarks) write(String(fields.totalMaxMarks), 269, 1123 - 814, 14);

    // MARKS ENTRY (aligned with table cells in background)
    // ROW 1 - First criteria
    if (fields.r1_s1_row1) write(String(fields.r1_s1_row1), 325, 1123 - 617, 14);
    if (fields.r1_s2_row1) write(String(fields.r1_s2_row1), 372, 1123 - 617, 14);
    if (fields.r1_s3_row1) write(String(fields.r1_s3_row1), 418, 1123 - 617, 14);
    if (fields.r2_s1_row1) write(String(fields.r2_s1_row1), 465, 1123 - 617, 14);
    if (fields.r2_s2_row1) write(String(fields.r2_s2_row1), 512, 1123 - 617, 14);
    if (fields.r2_s3_row1) write(String(fields.r2_s3_row1), 558, 1123 - 617, 14);
    if (fields.sup_s1_row1) write(String(fields.sup_s1_row1), 605, 1123 - 617, 14);
    if (fields.sup_s2_row1) write(String(fields.sup_s2_row1), 652, 1123 - 617, 14);
    if (fields.sup_s3_row1) write(String(fields.sup_s3_row1), 698, 1123 - 617, 14);

    // ROW 2 - Second criteria
    if (fields.r1_s1_row2) write(String(fields.r1_s1_row2), 325, 1123 - 661, 14);
    if (fields.r1_s2_row2) write(String(fields.r1_s2_row2), 372, 1123 - 661, 14);
    if (fields.r1_s3_row2) write(String(fields.r1_s3_row2), 418, 1123 - 661, 14);
    if (fields.r2_s1_row2) write(String(fields.r2_s1_row2), 465, 1123 - 661, 14);
    if (fields.r2_s2_row2) write(String(fields.r2_s2_row2), 512, 1123 - 661, 14);
    if (fields.r2_s3_row2) write(String(fields.r2_s3_row2), 558, 1123 - 661, 14);
    if (fields.sup_s1_row2) write(String(fields.sup_s1_row2), 605, 1123 - 661, 14);
    if (fields.sup_s2_row2) write(String(fields.sup_s2_row2), 652, 1123 - 661, 14);
    if (fields.sup_s3_row2) write(String(fields.sup_s3_row2), 698, 1123 - 661, 14);

    // ROW 3 - Third criteria
    if (fields.r1_s1_row3) write(String(fields.r1_s1_row3), 325, 1123 - 705, 14);
    if (fields.r1_s2_row3) write(String(fields.r1_s2_row3), 372, 1123 - 705, 14);
    if (fields.r1_s3_row3) write(String(fields.r1_s3_row3), 418, 1123 - 705, 14);
    if (fields.r2_s1_row3) write(String(fields.r2_s1_row3), 465, 1123 - 705, 14);
    if (fields.r2_s2_row3) write(String(fields.r2_s2_row3), 512, 1123 - 705, 14);
    if (fields.r2_s3_row3) write(String(fields.r2_s3_row3), 558, 1123 - 705, 14);
    if (fields.sup_s1_row3) write(String(fields.sup_s1_row3), 605, 1123 - 705, 14);
    if (fields.sup_s2_row3) write(String(fields.sup_s2_row3), 652, 1123 - 705, 14);
    if (fields.sup_s3_row3) write(String(fields.sup_s3_row3), 698, 1123 - 705, 14);

    // ROW 4 - Fourth criteria
    if (fields.r1_s1_row4) write(String(fields.r1_s1_row4), 325, 1123 - 743, 14);
    if (fields.r1_s2_row4) write(String(fields.r1_s2_row4), 372, 1123 - 743, 14);
    if (fields.r1_s3_row4) write(String(fields.r1_s3_row4), 418, 1123 - 743, 14);
    if (fields.r2_s1_row4) write(String(fields.r2_s1_row4), 465, 1123 - 743, 14);
    if (fields.r2_s2_row4) write(String(fields.r2_s2_row4), 512, 1123 - 743, 14);
    if (fields.r2_s3_row4) write(String(fields.r2_s3_row4), 558, 1123 - 743, 14);
    if (fields.sup_s1_row4) write(String(fields.sup_s1_row4), 605, 1123 - 743, 14);
    if (fields.sup_s2_row4) write(String(fields.sup_s2_row4), 652, 1123 - 743, 14);
    if (fields.sup_s3_row4) write(String(fields.sup_s3_row4), 698, 1123 - 743, 14);

    // ROW 5 - Fifth criteria
    if (fields.r1_s1_row5) write(String(fields.r1_s1_row5), 325, 1123 - 780, 14);
    if (fields.r1_s2_row5) write(String(fields.r1_s2_row5), 372, 1123 - 780, 14);
    if (fields.r1_s3_row5) write(String(fields.r1_s3_row5), 418, 1123 - 780, 14);
    if (fields.r2_s1_row5) write(String(fields.r2_s1_row5), 465, 1123 - 780, 14);
    if (fields.r2_s2_row5) write(String(fields.r2_s2_row5), 512, 1123 - 780, 14);
    if (fields.r2_s3_row5) write(String(fields.r2_s3_row5), 558, 1123 - 780, 14);
    if (fields.sup_s1_row5) write(String(fields.sup_s1_row5), 605, 1123 - 780, 14);
    if (fields.sup_s2_row5) write(String(fields.sup_s2_row5), 652, 1123 - 780, 14);
    if (fields.sup_s3_row5) write(String(fields.sup_s3_row5), 698, 1123 - 780, 14);
    
    // ROW 6 - Total row
    if (fields.r1_s1_total) write(String(fields.r1_s1_total), 325, 1123 - 814, 14);
    if (fields.r1_s2_total) write(String(fields.r1_s2_total), 372, 1123 - 814, 14);
    if (fields.r1_s3_total) write(String(fields.r1_s3_total), 418, 1123 - 814, 14);
    if (fields.r2_s1_total) write(String(fields.r2_s1_total), 465, 1123 - 814, 14);
    if (fields.r2_s2_total) write(String(fields.r2_s2_total), 512, 1123 - 814, 14);
    if (fields.r2_s3_total) write(String(fields.r2_s3_total), 558, 1123 - 814, 14);
    if (fields.sup_s1_total) write(String(fields.sup_s1_total), 605, 1123 - 814, 14);
    if (fields.sup_s2_total) write(String(fields.sup_s2_total), 652, 1123 - 814, 14);
    if (fields.sup_s3_total) write(String(fields.sup_s3_total), 698, 1123 - 814, 14);

    // COMMENTS (bottom left section) - Single unified comment from all reviewers
    const commentText = (fields.comments && fields.comments.trim()) ? fields.comments.substring(0, 500) : 'No Comments';
    const commentLines = wrapText(commentText, 460, 12);
    let commentY = 1123 - 850;
    commentLines.forEach((line, index) => {
      if (index < 5) { // Allow up to 5 lines for unified comments
        write(line, 255, commentY - (index * 12), 12);
      }
    });

    // DATE (bottom left)
    const dateLines = wrapText(fields.date || '', 100, 14);
    dateLines.forEach((line, index) => {
      if (index < 1) write(line, 125, 1123 - 1031 - (index * 14), 14);
    });
    
    // SIGNATURES (bottom right section)
    // 1. Member 1
    // if (fields.member1) {
    //   const mem1Lines = wrapText(fields.member1, 200, 14);
    //   mem1Lines.forEach((line, index) => {
    //     if (index < 1) write(line, 300, 1123 - 993 - (index * 14), 14);
    //   });
    // }
    
    // // 2. Member 2  
    // if (fields.member2) {
    //   const mem2Lines = wrapText(fields.member2, 200, 14);
    //   mem2Lines.forEach((line, index) => {
    //     if (index < 1) write(line, 300, 1123 - 1021 - (index * 14), 14);
    //   });
    // }
    
    // // 3. Supervisor
    // if (fields.supSignature) {
    //   const supLines = wrapText(fields.supSignature, 200, 14);
    //   supLines.forEach((line, index) => {
    //     if (index < 1) write(line, 300, 1123 - 1049 - (index * 14), 14);
    //   });
    // }

    // Save PDF
    const pdfBytes = await pdfDoc.save();
    fs.writeFileSync(__dirname + "/output.pdf", pdfBytes);
    console.log("✅ PDF generated successfully: output.pdf");
  } catch (err) {
    console.error("❌ ERROR:", err);
  }
}

module.exports = generatePDF;
