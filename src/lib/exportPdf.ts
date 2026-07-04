import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export async function downloadDashboardAsPDF(elementId: string, filename = "vitalize-relatorio.pdf") {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with id ${elementId} not found.`);
    return false;
  }

  try {
    // 1. Convert DOM to canvas
    // We increase the scale for better resolution, and useuseCORS to allow loading external images/fonts
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: "#ffffff", // ensure white background for the PDF
    });

    const imgData = canvas.toDataURL("image/png");

    // 2. Calculate PDF dimensions
    // Using A4 format (210mm x 297mm)
    const pdf = new jsPDF("p", "mm", "a4");
    
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    
    const imgProps = pdf.getImageProperties(imgData);
    const imgRatio = imgProps.width / imgProps.height;
    
    // Calculate image dimensions to fit within PDF width
    const imageWidth = pdfWidth;
    const imageHeight = pdfWidth / imgRatio;

    // 3. Add image to PDF. If the content is too long, we might need multiple pages,
    // but a continuous long page (or scaled-to-fit) is usually sufficient for dashboards.
    // Here we'll add the image starting at the top. 
    // For very long dashboards, creating a multi-page PDF requires splitting the canvas.
    // For simplicity and keeping the layout intact, we'll draw it on the first page, 
    // and if it exceeds, we add new pages.
    
    let heightLeft = imageHeight;
    let position = 0;

    pdf.addImage(imgData, "PNG", 0, position, imageWidth, imageHeight);
    heightLeft -= pdfHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imageHeight;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, position, imageWidth, imageHeight);
      heightLeft -= pdfHeight;
    }

    // 4. Trigger download
    pdf.save(filename);
    return true;
  } catch (error) {
    console.error("Error generating PDF:", error);
    return false;
  }
}
