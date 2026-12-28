// Minimal ZIP writer, stored entries. JPEG images are already compressed.
function zip(files) {
  let enc = new TextEncoder(),
    parts = [],
    dir = [],
    offset = 0,
    total = 0;
  let table = Array.from({ length: 256 }, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? (n >>> 1) ^ 0xedb88320 : n >>> 1;
    return n;
  });
  function pack(...nums) {
    let arr = [];
    for (let [v, n] of nums)
      for (let i = 0; i < n; i++) arr.push((v >>> (8 * i)) & 255);
    return new Uint8Array(arr);
  }
  for (let [name, val] of Object.entries(files)) {
    let data = typeof val === "string" ? enc.encode(val) : val,
      key = enc.encode(name),
      crc = -1;
    for (let byte of data) crc = (crc >>> 8) ^ table[(crc ^ byte) & 255];
    let len = data.length;
    let common = pack(
      [20, 2],
      [0, 2],
      [0, 2],
      [0, 2],
      [33, 2],
      [~crc, 4],
      [len, 4],
      [len, 4],
      [key.length, 2],
      [0, 2],
    );
    let header = pack([0x04034b50, 4]);
    parts.push(header, common, key, data);
    dir.push(
      pack([0x02014b50, 4], [20, 2]),
      common,
      pack([0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]),
      key,
    );
    offset += 30 + key.length + len;
    total++;
  }
  return new Blob(
    [
      ...parts,
      ...dir,
      pack(
        [0x06054b50, 4],
        [0, 4],
        [total, 2],
        [total, 2],
        [dir.reduce((a, b) => a + b.length, 0), 4],
        [offset, 4],
        [0, 2],
      ),
    ],
    {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    },
  );
}
export function saveWord(pages, borders) {
  let base = "http://schemas.openxmlformats.org/",
    rel = base + "officeDocument/2006/relationships",
    start = '<Relationships xmlns="' + base + 'package/2006/relationships">',
    end = "</Relationships>",
    f = {
      "[Content_Types].xml":
        '<Types xmlns="' +
        base +
        'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
      "_rels/.rels":
        start +
        '<Relationship Id="rId1" Type="' +
        rel +
        '/officeDocument" Target="word/document.xml"/>' +
        end,
    };
  let links = start,
    body = "",
    id = 0,
    seen = new Map(),
    emu = (v) => Math.round(v * 36000);
  pages.forEach((data, num) => {
    body +=
      "<w:p><w:pPr>" +
      (num ? "<w:pageBreakBefore/>" : "") +
      '<w:spacing w:before="0" w:after="0"/></w:pPr>';
    for (let { src, x, y, w, h } of data) {
      ++id;
      let key = seen.get(src);
      if (!key) {
        key = "rId" + id;
        seen.set(src, key);
        let path = "media/image" + id + ".jpg";
        f["word/" + path] = Uint8Array.from(atob(src.split(",")[1]), (c) =>
          c.charCodeAt(0),
        );
        links +=
          '<Relationship Id="' +
          key +
          '" Type="' +
          rel +
          '/image" Target="' +
          path +
          '"/>';
      }
      let dim = 'cx="' + emu(w) + '" cy="' + emu(h) + '"';
      body +=
        '<w:r><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="' +
        id +
        '" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>' +
        emu(x) +
        '</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>' +
        emu(y) +
        "</wp:posOffset></wp:positionV><wp:extent " +
        dim +
        '/><wp:wrapNone/><wp:docPr id="' +
        id +
        '" name="Image ' +
        id +
        '"/><wp:cNvGraphicFramePr/><a:graphic><a:graphicData uri="' +
        base +
        'drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="' +
        id +
        '" name="Photo ' +
        id +
        '"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="' +
        key +
        '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext ' +
        dim +
        '/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>' +
        (borders
          ? '<a:ln w="5400"><a:solidFill><a:srgbClr val="888888"/></a:solidFill></a:ln>'
          : "") +
        "</pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>";
    }
    body += "</w:p>";
  });
  f["word/_rels/document.xml.rels"] = links + end;
  f["word/document.xml"] =
    '<w:document xmlns:w="' +
    base +
    'wordprocessingml/2006/main" xmlns:r="' +
    rel +
    '" xmlns:wp="' +
    base +
    'drawingml/2006/wordprocessingDrawing" xmlns:a="' +
    base +
    'drawingml/2006/main" xmlns:pic="' +
    base +
    'drawingml/2006/picture"><w:body>' +
    body +
    '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="567" w:right="567" w:bottom="567" w:left="567" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>';
  let a = document.createElement("a");
  a.href = URL.createObjectURL(zip(f));
  a.download = "Warqa-A4.docx";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
