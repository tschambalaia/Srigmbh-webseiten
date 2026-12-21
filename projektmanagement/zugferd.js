/* ZUGFeRD / Factur-X (EN 16931): Rechnungs-PDF + eingebettetes factur-x.xml + unterschriebene Lieferscheine als ein PDF.
   Nutzt pdf-lib (MIT). Farbprofil: sRGB, erzeugt mit LittleCMS. */
(function(){
const ICC='AAACTGxjbXMEQAAAbW50clJHQiBYWVogB+oADAAVAAgAAAA1YWNzcEFQUEwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPbWAAEAAAAA0y1sY21zAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAALZGVzYwAAAQgAAAA2Y3BydAAAAUAAAABMd3RwdAAAAYwAAAAUY2hhZAAAAaAAAAAsclhZWgAAAcwAAAAUYlhZWgAAAeAAAAAUZ1hZWgAAAfQAAAAUclRSQwAAAggAAAAgZ1RSQwAAAggAAAAgYlRSQwAAAggAAAAgY2hybQAAAigAAAAkbWx1YwAAAAAAAAABAAAADGVuVVMAAAAaAAAAHABzAFIARwBCACAAYgB1AGkAbAB0AC0AaQBuAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAADAAAAAcAE4AbwAgAGMAbwBwAHkAcgBpAGcAaAB0ACwAIAB1AHMAZQAgAGYAcgBlAGUAbAB5WFlaIAAAAAAAAPbWAAEAAAAA0y1zZjMyAAAAAAABDEIAAAXe///zJQAAB5MAAP2Q///7of///aIAAAPcAADAblhZWiAAAAAAAABvoAAAOPUAAAOQWFlaIAAAAAAAACSfAAAPhAAAtsNYWVogAAAAAAAAYpcAALeHAAAY2XBhcmEAAAAAAAMAAAACZmYAAPKnAAANWQAAE9AAAApbY2hybQAAAAAAAwAAAACj1wAAVHsAAEzNAACZmgAAJmYAAA9c';
const u8=b=>{const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a};
const xesc=t=>String(t||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function xmp(m){
 return `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
<rdf:Description rdf:about="" xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/"><pdfaid:part>3</pdfaid:part><pdfaid:conformance>B</pdfaid:conformance></rdf:Description>
<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:format>application/pdf</dc:format><dc:title><rdf:Alt><rdf:li xml:lang="x-default">${xesc(m.titel)}</rdf:li></rdf:Alt></dc:title><dc:creator><rdf:Seq><rdf:li>${xesc(m.autor)}</rdf:li></rdf:Seq></dc:creator></rdf:Description>
<rdf:Description rdf:about="" xmlns:pdf="http://ns.adobe.com/pdf/1.3/"><pdf:Producer>${xesc(m.producer)}</pdf:Producer></rdf:Description>
<rdf:Description rdf:about="" xmlns:xmp="http://ns.adobe.com/xap/1.0/"><xmp:CreatorTool>${xesc(m.creator)}</xmp:CreatorTool><xmp:CreateDate>${m.datum}</xmp:CreateDate><xmp:ModifyDate>${m.datum}</xmp:ModifyDate><xmp:MetadataDate>${m.datum}</xmp:MetadataDate></rdf:Description>
<rdf:Description rdf:about="" xmlns:fx="urn:factur-x:pdfa:CrossIndustryDocument:invoice:1p0#"><fx:DocumentType>INVOICE</fx:DocumentType><fx:DocumentFileName>factur-x.xml</fx:DocumentFileName><fx:Version>1.0</fx:Version><fx:ConformanceLevel>EN 16931</fx:ConformanceLevel></rdf:Description>
<rdf:Description rdf:about="" xmlns:pdfaExtension="http://www.aiim.org/pdfa/ns/extension/" xmlns:pdfaSchema="http://www.aiim.org/pdfa/ns/schema#" xmlns:pdfaProperty="http://www.aiim.org/pdfa/ns/property#">
<pdfaExtension:schemas><rdf:Bag><rdf:li rdf:parseType="Resource">
<pdfaSchema:schema>Factur-X PDFA Extension Schema</pdfaSchema:schema><pdfaSchema:namespaceURI>urn:factur-x:pdfa:CrossIndustryDocument:invoice:1p0#</pdfaSchema:namespaceURI><pdfaSchema:prefix>fx</pdfaSchema:prefix>
<pdfaSchema:property><rdf:Seq>
<rdf:li rdf:parseType="Resource"><pdfaProperty:name>DocumentFileName</pdfaProperty:name><pdfaProperty:valueType>Text</pdfaProperty:valueType><pdfaProperty:category>external</pdfaProperty:category><pdfaProperty:description>Name of the embedded XML invoice file</pdfaProperty:description></rdf:li>
<rdf:li rdf:parseType="Resource"><pdfaProperty:name>DocumentType</pdfaProperty:name><pdfaProperty:valueType>Text</pdfaProperty:valueType><pdfaProperty:category>external</pdfaProperty:category><pdfaProperty:description>INVOICE</pdfaProperty:description></rdf:li>
<rdf:li rdf:parseType="Resource"><pdfaProperty:name>Version</pdfaProperty:name><pdfaProperty:valueType>Text</pdfaProperty:valueType><pdfaProperty:category>external</pdfaProperty:category><pdfaProperty:description>The actual version of the Factur-X XML schema</pdfaProperty:description></rdf:li>
<rdf:li rdf:parseType="Resource"><pdfaProperty:name>ConformanceLevel</pdfaProperty:name><pdfaProperty:valueType>Text</pdfaProperty:valueType><pdfaProperty:category>external</pdfaProperty:category><pdfaProperty:description>The conformance level of the embedded Factur-X data</pdfaProperty:description></rdf:li>
</rdf:Seq></pdfaSchema:property></rdf:li></rdf:Bag></pdfaExtension:schemas></rdf:Description>
</rdf:RDF></x:xmpmeta>
<?xpacket end="w"?>`;
}
// pdfBytes: Rechnung (Uint8Array), xml: Factur-X-XML (String), anhaenge: [{bytes,mime,name}], m: {titel,autor}
async function bauen(pdfBytes,xml,anhaenge,m){
 const L=window.PDFLib,{PDFDocument,PDFName,PDFString,PDFHexString,AFRelationship}=L;
 const doc=await PDFDocument.load(pdfBytes,{updateMetadata:false});
 for(const a of anhaenge||[]){
  try{
   if(/pdf/i.test(a.mime)||/\.pdf$/i.test(a.name)){const q=await PDFDocument.load(a.bytes,{ignoreEncryption:true});const ps=await doc.copyPages(q,q.getPageIndices());ps.forEach(p=>doc.addPage(p))}
   else if(/image\//i.test(a.mime)){const img=/png/i.test(a.mime)?await doc.embedPng(a.bytes):await doc.embedJpg(a.bytes);
    const W=595.28,H=841.89,s=Math.min((W-40)/img.width,(H-40)/img.height);const pg=doc.addPage([W,H]);pg.drawImage(img,{x:(W-img.width*s)/2,y:(H-img.height*s)/2,width:img.width*s,height:img.height*s})}
  }catch(e){throw new Error('Anhang '+(a.name||'')+' konnte nicht angehängt werden')}
 }
 const jetzt=new Date(),iso=jetzt.toISOString().replace(/\.\d{3}Z$/,'Z');
 const meta={titel:m.titel,autor:m.autor,producer:'SR Projekte (pdf-lib)',creator:'SR Projekte',datum:iso};
 doc.setTitle(meta.titel);doc.setAuthor(meta.autor);doc.setProducer(meta.producer);doc.setCreator(meta.creator);doc.setCreationDate(jetzt);doc.setModificationDate(jetzt);
 await doc.attach(new TextEncoder().encode(xml),'factur-x.xml',{mimeType:'text/xml',description:'Factur-X/ZUGFeRD-Rechnungsdaten (EN 16931)',creationDate:jetzt,modificationDate:jetzt,afRelationship:AFRelationship.Alternative});
 const ctx=doc.context;
 const ms=ctx.stream(new TextEncoder().encode(xmp(meta)),{Type:'Metadata',Subtype:'XML'});
 doc.catalog.set(PDFName.of('Metadata'),ctx.register(ms));
 const icc=ctx.flateStream(u8(ICC),{N:3});
 const oi=ctx.obj({Type:'OutputIntent',S:'GTS_PDFA1',OutputConditionIdentifier:PDFString.of('sRGB'),Info:PDFString.of('sRGB IEC61966-2.1'),DestOutputProfile:ctx.register(icc)});
 doc.catalog.set(PDFName.of('OutputIntents'),ctx.obj([ctx.register(oi)]));
 const rnd=crypto.getRandomValues(new Uint8Array(16)),hex=[...rnd].map(b=>b.toString(16).padStart(2,'0')).join('');
 ctx.trailerInfo.ID=ctx.obj([PDFHexString.of(hex),PDFHexString.of(hex)]);
 return await doc.save({useObjectStreams:false,updateFieldAppearances:false});
}
window.ZUGFERD={bauen};
})();
