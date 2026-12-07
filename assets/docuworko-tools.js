
/* DocuWorko browser-only tools. No API keys, accounts, or document upload endpoints. */
(function(){
const $=s=>document.querySelector(s);
const status=(m,kind='info')=>{const el=$('#toolStatus'); if(el){el.textContent=m;el.dataset.kind=kind;}};
const loadScript=(url)=>new Promise((resolve,reject)=>{if([...document.scripts].some(s=>s.src===url))return resolve();const s=document.createElement('script');s.src=url;s.onload=resolve;s.onerror=()=>reject(new Error('Could not load a required open-source library. Check your connection and try again.'));document.head.appendChild(s)});
const CDN={
 pdf:'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
 docx:'https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js',
 xlsx:'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
 pptx:'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js',
 mammoth:'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js',
 html2pdf:'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js'
};
async function pdfjs(){await loadScript(CDN.pdf);pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';}
function download(blob,name){const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),3000)}
function file(){return $('#sourceFile')?.files?.[0]}
async function readPdf(f){await pdfjs();return pdfjsLib.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise}
async function pageText(doc,n){const p=await doc.getPage(n),c=await p.getTextContent();return c.items.map(x=>x.str).join(' ').replace(/\s+/g,' ').trim()}
async function pdfToDocx(){
 const f=file();if(!f)return status('Choose a PDF first.','error');
 try{status('Reading PDF text in your browser…');const pdf=await readPdf(f),paras=[];
 for(let n=1;n<=pdf.numPages;n++){const t=await pageText(pdf,n);paras.push({text:`Page ${n}`,heading:1});if(t)paras.push({text:t});}
 if(!paras.some(p=>p.text.length>10))throw Error('No selectable text found. This PDF may be scanned; run OCR first.');
 await loadScript(CDN.docx);const {Document,Packer,Paragraph,HeadingLevel}=docx;
 const children=paras.map(p=>new Paragraph({text:p.text,heading:p.heading?HeadingLevel.HEADING_2:undefined,spacing:{after:180}}));
 const d=new Document({sections:[{children}]});const blob=await Packer.toBlob(d);
 download(blob,f.name.replace(/\.pdf$/i,'')+'.docx');status('Word document created. Text and page order are extracted; original layout, columns and images may not be preserved.','success');
 }catch(e){status(e.message||String(e),'error')}
}
async function wordToPdf(){
 const f=file();if(!f)return status('Choose a .docx file first.','error');
 try{status('Converting DOCX in your browser…');await Promise.all([loadScript(CDN.mammoth),loadScript(CDN.html2pdf)]);
 const ab=await f.arrayBuffer(),res=await mammoth.convertToHtml({arrayBuffer:ab});
 const wrap=document.createElement('div');wrap.style.cssText='width:760px;padding:36px;background:white;color:#111;font:14px/1.55 Arial,sans-serif';wrap.innerHTML=res.value;
 document.body.appendChild(wrap);
 await html2pdf().set({margin:10,filename:f.name.replace(/\.docx$/i,'')+'.pdf',image:{type:'jpeg',quality:.95},html2canvas:{scale:1.5,useCORS:true},jsPDF:{unit:'mm',format:'a4',orientation:'portrait'}}).from(wrap).save();
 wrap.remove();status('PDF exported. Check page breaks, fonts and tables before sharing. DOCX layout fidelity may vary.','success');
 }catch(e){status(e.message||String(e),'error')}
}
async function pdfToXlsx(){
 const f=file();if(!f)return status('Choose a PDF first.','error');
 try{status('Extracting text and arranging rows…');const pdf=await readPdf(f),rows=[];
 for(let n=1;n<=pdf.numPages;n++){const p=await pdf.getPage(n),c=await p.getTextContent(),items=c.items.filter(x=>x.str.trim());
 const lines=[];for(const it of items){const y=Math.round(it.transform[5]/3)*3;let line=lines.find(x=>Math.abs(x.y-y)<=3);if(!line){line={y,cells:[]};lines.push(line)}line.cells.push({x:it.transform[4],t:it.str})}
 lines.sort((a,b)=>b.y-a.y).forEach(l=>{l.cells.sort((a,b)=>a.x-b.x);const vals=l.cells.map(x=>x.t.trim()).filter(Boolean);if(vals.length)rows.push([`Page ${n}`,...vals])});
 }
 if(!rows.length)throw Error('No selectable text found. OCR scanned PDFs before converting.');
 await loadScript(CDN.xlsx);const wb=XLSX.utils.book_new(),ws=XLSX.utils.aoa_to_sheet(rows);XLSX.utils.book_append_sheet(wb,ws,'Extracted text');const bytes=XLSX.write(wb,{bookType:'xlsx',type:'array'});download(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),f.name.replace(/\.pdf$/i,'')+'.xlsx');
 status('Excel workbook created. PDF text positions are heuristic; review columns and totals because complex tables may need cleanup.','success');
 }catch(e){status(e.message||String(e),'error')}
}
async function pdfToPptx(){
 const f=file();if(!f)return status('Choose a PDF first.','error');
 try{status('Rendering PDF pages as slides…');const pdf=await readPdf(f);await loadScript(CDN.pptx);const pptx=new pptxgen();pptx.layout='LAYOUT_WIDE';pptx.author='DocuWorko';
 for(let n=1;n<=pdf.numPages;n++){const p=await pdf.getPage(n),vp=p.getViewport({scale:1.4}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;const data=c.toDataURL('image/jpeg',.9),slide=pptx.addSlide();slide.addImage({data,x:0,y:0,w:13.333,h:7.5});c.width=c.height=1;status(`Rendering page ${n} of ${pdf.numPages}…`);}
 await pptx.writeFile({fileName:f.name.replace(/\.pdf$/i,'')+'.pptx'});status('PowerPoint created. Each PDF page is a full-slide image, not editable text.','success');
 }catch(e){status(e.message||String(e),'error')}
}
async function compare(){
 const files=$('#compareFiles')?.files;if(!files||files.length!==2)return status('Choose exactly two PDF files to compare.','error');
 try{status('Comparing page images locally…');const a=await readPdf(files[0]),b=await readPdf(files[1]),max=Math.max(a.numPages,b.numPages),results=[];
 for(let n=1;n<=max;n++){if(n>a.numPages||n>b.numPages){results.push(`Page ${n}: only present in ${n>a.numPages?'second':'first'} PDF`);continue}
 const render=async(pdf)=>{const p=await pdf.getPage(n),v=p.getViewport({scale:.65}),c=document.createElement('canvas');c.width=Math.ceil(v.width);c.height=Math.ceil(v.height);await p.render({canvasContext:c.getContext('2d',{willReadFrequently:true}),viewport:v}).promise;return c};
 const [ca,cb]=await Promise.all([render(a),render(b)]);if(ca.width!==cb.width||ca.height!==cb.height){results.push(`Page ${n}: page dimensions differ`);continue}
 const da=ca.getContext('2d').getImageData(0,0,ca.width,ca.height).data,db=cb.getContext('2d').getImageData(0,0,cb.width,cb.height).data;let diff=0,total=ca.width*ca.height;
 for(let i=0;i<da.length;i+=4){if(Math.abs(da[i]-db[i])+Math.abs(da[i+1]-db[i+1])+Math.abs(da[i+2]-db[i+2])>60)diff++}
 results.push(`Page ${n}: approximately ${(diff/total*100).toFixed(2)}% of pixels differ`);ca.width=cb.width=1;
 }
 $('#compareResult').textContent=results.join('\n');status('Visual comparison complete. This is a pixel-level visual estimate, not a semantic or text-change audit.','success');
 }catch(e){status(e.message||String(e),'error')}
}
async function ask(){
 const f=file(),q=$('#question')?.value.trim();if(!f||!q)return status('Choose a PDF and enter a question.','error');
 try{status('Searching the document locally…');const pdf=await readPdf(f),chunks=[];
 for(let n=1;n<=pdf.numPages;n++){const t=await pageText(pdf,n);if(t)chunks.push({page:n,text:t})}
 const terms=q.toLowerCase().split(/\W+/).filter(x=>x.length>2),rank=chunks.map(c=>({...c,score:terms.reduce((s,w)=>s+(c.text.toLowerCase().includes(w)?1:0),0)})).filter(c=>c.score).sort((a,b)=>b.score-a.score).slice(0,5);
 $('#answer').textContent=rank.length?rank.map(x=>`Page ${x.page}\n${x.text.slice(0,1100)}`).join('\n\n---\n\n'):'No matching passages found. Try different keywords or run OCR if the PDF is scanned.';
 status('Local document search finished. This no-token version retrieves relevant passages; it does not use a generative AI model or invent an answer.','success');
 }catch(e){status(e.message||String(e),'error')}
}
document.addEventListener('DOMContentLoaded',()=>{
 const mode=document.body.dataset.tool;
 const handlers={'pdf-to-word':pdfToDocx,'word-to-pdf':wordToPdf,'pdf-to-excel':pdfToXlsx,'pdf-to-powerpoint':pdfToPptx};
 if(handlers[mode])$('#runTool')?.addEventListener('click',handlers[mode]);
 if(mode==='compare-pdfs')$('#compareRun')?.addEventListener('click',compare);
 if(mode==='pdf-chat')$('#askRun')?.addEventListener('click',ask);
});
})();
