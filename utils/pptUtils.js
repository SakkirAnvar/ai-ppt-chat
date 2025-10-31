import pptxgen from "pptxgenjs";

function addTitleSlide(pres, slideJson) {
  const s = pres.addSlide();
  s.addText(slideJson.title || "", {
    x: 0.5,
    y: 0.8,
    fontSize: 40,
    bold: true,
  });
  if (slideJson.subtitle)
    s.addText(slideJson.subtitle, { x: 0.5, y: 1.8, fontSize: 20 });
  if (slideJson.notes) s.addNotes(slideJson.notes);
}

function addContentSlide(pres, slideJson) {
  const s = pres.addSlide();
  if (slideJson.title)
    s.addText(slideJson.title, { x: 0.5, y: 0.4, fontSize: 28, bold: true });
  if (Array.isArray(slideJson.bullets)) {
    s.addText(slideJson.bullets.map((b) => `• ${b}`).join("\n"), {
      x: 0.5,
      y: 1.0,
      fontSize: 18,
      w: 7,
    });
  }
  if (slideJson.images?.[0]) {
    try {
      s.addImage({
        path: slideJson.images[0],
        x: 6.3,
        y: 1.0,
        w: 3.0,
        h: 3.0,
      });
    } catch (e) {
      console.warn("Image add failed", e.message || e);
    }
  }
  if (slideJson.notes) s.addNotes(slideJson.notes);
}

export async function buildPresentationFromJson(
  json,
  opts = { preview: true, downloadName: "deck.pptx", returnBlob: false }
) {
  if (!json || !Array.isArray(json.slides)) {
    alert("Invalid slides JSON. Ensure the AI returns `{ slides: [...] }`.");
    return;
  }

  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";

  json.slides.forEach((slideJson) => {
    const type = slideJson.type || "content";
    if (type === "title") addTitleSlide(pres, slideJson);
    else addContentSlide(pres, slideJson);
  });

  if (opts.returnBlob) {
    return await pres.write("blob");
  }

  if (opts.preview) {
    const blob = await pres.write("blob");
    const blobUrl = URL.createObjectURL(blob);
    const officeUrl = `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(
      blobUrl
    )}`;
    window.open(officeUrl, "_blank");
  } else {
    await pres.writeFile({
      fileName: opts.downloadName || "AI_Presentation.pptx",
    });
  }
}
