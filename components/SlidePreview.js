import { useState, useEffect } from "react";

export default function SlidePreview({ presentation, blob }) {
  const [index, setIndex] = useState(0);
  const slides = presentation?.slides || [];

  useEffect(() => {
    const handleKeys = (e) => {
      if (e.key === "ArrowRight") nextSlide();
      if (e.key === "ArrowLeft") prevSlide();
    };
    window.addEventListener("keydown", handleKeys);
    return () => window.removeEventListener("keydown", handleKeys);
  });

  if (!slides.length)
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        No slides to preview.
      </div>
    );

  const prevSlide = () =>
    setIndex((i) => (i === 0 ? slides.length - 1 : i - 1));
  const nextSlide = () => setIndex((i) => (i + 1) % slides.length);

  const current = slides[index];

  const handleDownload = () => {
    if (!blob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "AI_Presentation.pptx";
    a.click();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-slate-100 to-indigo-50 p-8">
      <div className="relative bg-white rounded-xl shadow-2xl w-[960px] h-[540px] p-10 flex flex-col justify-between transition-all">
        <div>
          {current.type === "title" ? (
            <>
              <h1 className="text-4xl font-extrabold text-slate-900">
                {current.title || ""}
              </h1>
              {current.subtitle && (
                <p className="text-xl text-slate-600 mt-2">
                  {current.subtitle}
                </p>
              )}
            </>
          ) : (
            <>
              <h2 className="text-2xl font-semibold text-slate-900">
                {current.title}
              </h2>
              {Array.isArray(current.bullets) && (
                <ul className="list-disc ml-6 space-y-1 mt-3 text-slate-700">
                  {current.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
              {current.images?.[0] && (
                <img
                  src={current.images[0]}
                  alt="slide"
                  className="max-w-sm rounded-md shadow mt-4"
                />
              )}
            </>
          )}
        </div>

        <div className="text-xs text-slate-500 flex justify-between">
          <span>
            Slide {index + 1} / {slides.length}
          </span>
          {current.notes && <span>{current.notes}</span>}
        </div>
      </div>

      <div className="flex gap-4 mt-6">
        <button
          onClick={prevSlide}
          className="px-4 py-2 bg-slate-800 text-white rounded-md shadow hover:bg-slate-700"
        >
          Prev
        </button>
        <button
          onClick={nextSlide}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md shadow hover:bg-indigo-500"
        >
          Next
        </button>
        {blob && (
          <button
            onClick={handleDownload}
            className="px-4 py-2 border border-slate-300 rounded-md bg-white hover:bg-slate-50"
          >
            Download PPTX
          </button>
        )}
      </div>

      <div className="flex gap-2 mt-4 overflow-auto">
        {slides.map((s, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            className={`text-xs w-32 h-16 rounded-md flex items-center justify-center border ${
              index === i
                ? "bg-indigo-200 border-indigo-400"
                : "bg-white border-gray-200"
            }`}
          >
            {s.title || `Slide ${i + 1}`}
          </button>
        ))}
      </div>
    </div>
  );
}
