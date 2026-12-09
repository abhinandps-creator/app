import fs from "node:fs";

const file = "redact-pdf/index.html";
const marker = '<!-- DOCUWORKO-REDACT-GUIDE -->';
const article = `
${marker}
<article class="seo-guide" aria-labelledby="redact-guide-title">
  <style>
    .seo-guide{max-width:820px;margin:32px auto;color:#526477;line-height:1.75}
    .seo-guide h2,.seo-guide h3{color:#10243a;line-height:1.25}
    .seo-guide h2{font-size:25px;margin:30px 0 10px}
    .seo-guide h3{font-size:18px;margin:22px 0 7px}
    .seo-guide p,.seo-guide li{font-size:15px}
    .seo-guide .ad-reserve{min-height:90px;margin:24px 0;padding:12px;border:1px dashed #dbe4ec;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#64748b;font-size:12px}
    .seo-guide .faq{padding:14px 0;border-bottom:1px solid #dbe4ec}
    .seo-guide .faq h3{margin:0 0 5px}
    .seo-guide a{color:#087f5b}
  </style>
  <h2 id="redact-guide-title">How to redact a PDF safely in your browser</h2>
  <p>Redaction is the process of permanently removing sensitive information from a document before it is shared. It is different from highlighting, drawing a black rectangle over text in a word processor, or placing a shape on top of a PDF page. A visual cover can leave the original text underneath, where it may still be copied, searched, extracted or exposed by editing the file. A reliable redaction workflow must change the exported document itself and then verify the result.</p>
  <h3>Step 1: Prepare a working copy</h3>
  <p>Keep the original document in a secure location and work on a duplicate. Confirm that you have permission to modify and disclose the document. Identify the exact information that must be removed, including names, addresses, account references, signatures, QR codes, document identifiers and information in headers, footers, annotations or attachments. Redaction should be deliberate: removing too much can make a document misleading, while missing one occurrence can expose the same information elsewhere.</p>
  <h3>Step 2: Open the PDF and inspect every page</h3>
  <p>Open the DocuWorko redaction workspace from the tool button above. Select the PDF from your device. The browser reads the selected file locally for this workflow; DocuWorko does not send the PDF to a DocuWorko document-processing server. Move through the entire document rather than relying only on the first page or the text search results. Scanned documents may contain text as pixels, so visual inspection is important even when the file has no selectable text.</p>
  <h3>Step 3: Mark each sensitive region</h3>
  <p>Draw a solid cover over each area that must not be disclosed. Include enough margin to cover the complete characters and any adjacent marks that could reveal the value. Check repeated information in tables, appendices, page thumbnails and duplicate copies. Avoid covering explanatory labels if the remaining document needs them to make sense. If you are redacting a structured identifier, make sure the full identifier is covered rather than only its middle digits.</p>
  <h3>Step 4: Export and verify the new document</h3>
  <p>Export the redacted copy and open that downloaded file in a separate PDF reader. Zoom in on every marked region, inspect the page edges, and try selecting or searching for the removed text. DocuWorko's redaction export rasterizes pages, so the original embedded text and vector layers are not carried into the redacted page. The trade-off is that selectable text, links, form controls, tags, bookmarks and accessibility structure may not survive. Keep the original secure and never treat the exported copy as verified until you have inspected it.</p>
  <h2>Why local processing matters for redaction</h2>
  <p>PDFs often contain information that is more sensitive than the visible paragraph: personal identifiers, employment records, financial details, legal correspondence, medical information or internal business notes. Uploading a file to a remote conversion service creates another place where the document may be transmitted, logged, retained or exposed. Processing in the browser reduces that particular transfer because the selected PDF is handled on the device rather than sent to a DocuWorko processing server.</p>
  <p>Local processing is not the same as complete anonymity or guaranteed device security. Your browser still requests the website and required software resources from hosting providers and public content-delivery networks. Those providers may receive connection metadata such as an IP address, browser information, requested resource and timestamp. A compromised device, malicious browser extension, screen-sharing session, cloud-synced downloads folder or insecure backup can also expose a local document. Use an updated device, trusted browser profile and secure storage when working with confidential material.</p>
  <h2>Limitations and security best practices</h2>
  <ul>
    <li><strong>Do not rely on appearance alone.</strong> Inspect the exported file, not just the editing preview.</li>
    <li><strong>Keep the original protected.</strong> Store it separately and share only the verified redacted copy.</li>
    <li><strong>Check metadata and attachments.</strong> A page image does not automatically remove information in a separate attachment or in another copy of the document.</li>
    <li><strong>Understand the rasterization trade-off.</strong> Searchable text, accessibility tags, links, forms and vector quality may be lost; rasterized pages can also become larger.</li>
    <li><strong>Use an approved process for regulated records.</strong> Local processing alone does not establish legal, regulatory, HIPAA, GDPR or organizational compliance.</li>
    <li><strong>Do not publish a document until it passes review.</strong> Ask a second authorized reviewer to verify high-risk redactions when your process requires it.</li>
  </ul>
  <h2>Frequently asked questions</h2>
  <section class="faq"><h3>Does DocuWorko upload my PDF?</h3><p>The selected document is processed in your browser for this workflow and is not sent to a DocuWorko document-processing server. Network requests for the website, libraries and other resources may still occur.</p></section>
  <section class="faq"><h3>Does redaction permanently remove the selected text?</h3><p>The exported pages are rebuilt as images, so the original embedded text and vector objects are not retained in those page contents. Always inspect the downloaded file and keep the source document secure.</p></section>
  <section class="faq"><h3>Can someone recover text from a redacted PDF?</h3><p>The original text layer is not retained in the rasterized page, but an unredacted original, backup, screenshot or duplicate can still reveal the information. OCR may also read visible text outside the covered region. Redaction does not secure other copies.</p></section>
  <section class="faq"><h3>Will my PDF remain searchable and accessible?</h3><p>Rasterized pages generally do not retain the original selectable text or semantic accessibility structure. If searchable text, tagged PDF accessibility, signatures or interactive forms are mandatory, use a workflow designed to preserve those features and verify its output.</p></section>
  <section class="faq"><h3>Can I redact a scanned PDF?</h3><p>Yes, because the workflow works with rendered page content. Carefully inspect each scanned page at a readable zoom level; OCR text search may not find every item, especially in low-quality scans, handwriting or rotated content.</p></section>
  <h2>Related PDF tools</h2>
  <p>After redaction, you may need to <a href="/protect-pdf/">password-protect a PDF</a>, <a href="/merge-pdf/">merge documents</a>, <a href="/compress-pdf/">compress a PDF</a>, or learn about <a href="/guides/redact-sensitive-information-in-a-pdf/">redaction best practices</a>. Review each output before sending it to another person.</p>
</article>
`;
let html = fs.readFileSync(file, "utf8");
if (!html.includes(marker)) {
  html = html.replace("</main>", article + "\n</main>");
  fs.writeFileSync(file, html);
}
