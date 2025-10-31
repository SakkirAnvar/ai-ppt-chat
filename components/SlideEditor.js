export default function SlideEditor({ slide, onChange }) {
  if (!slide) return null;

  return (
    <div className="bg-white p-3 rounded-lg">
      <div className="mb-3">
        <label className="block text-sm text-slate-600">Title</label>
        <input
          value={slide.title || ""}
          onChange={(e) => onChange({ ...slide, title: e.target.value })}
          className="w-full p-2 border rounded-md"
        />
      </div>
      <div>
        <label className="block text-sm text-slate-600">
          Bullets (one per line)
        </label>
        <textarea
          value={(slide.bullets || []).join("\n")}
          onChange={(e) =>
            onChange({ ...slide, bullets: e.target.value.split("\n") })
          }
          className="w-full p-2 border rounded-md h-28"
        />
      </div>
    </div>
  );
}
