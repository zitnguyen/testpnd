import React from "react";

export type AddonItem = { ten: string; phu_thu: number; hien_thi?: boolean };

export default function SimpleAddonsEditor({
  value,
  onChange,
}: {
  value: AddonItem[];
  onChange: (v: AddonItem[]) => void;
}) {
  const add = () =>
    onChange([...value, { ten: "", phu_thu: 0, hien_thi: true }]);
  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i));
  const patch = (i: number, p: Partial<AddonItem>) => {
    const next = value.slice();
    next[i] = { ...next[i], ...p };
    onChange(next);
  };

  return (
    <div className="border rounded-xl overflow-hidden">
      <table className="min-w-full">
        <thead className="bg-gray-50 text-left text-sm text-gray-600">
          <tr>
            <th className="py-2 px-3">Tên món kèm</th>
            <th className="py-2 px-3 w-40">Phụ thu</th>
            <th className="py-2 px-3 w-28">Hiển thị</th>
            <th className="py-2 px-3 w-28"></th>
          </tr>
        </thead>
        <tbody>
          {value.map((it, i) => (
            <tr key={i} className="border-t">
              <td className="py-2 px-3">
                <input
                  value={it.ten}
                  onChange={(e) => patch(i, { ten: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                  placeholder="VD: Phô mai"
                />
              </td>
              <td className="py-2 px-3">
                <input
                  type="number"
                  min={0}
                  value={it.phu_thu}
                  onChange={(e) =>
                    patch(i, { phu_thu: Number(e.target.value || 0) })
                  }
                  className="w-full border rounded px-3 py-2"
                  placeholder="Phụ thu"
                />
              </td>
              <td className="py-2 px-3">
                <input
                  type="checkbox"
                  checked={it.hien_thi !== false}
                  onChange={(e) => patch(i, { hien_thi: e.target.checked })}
                />
              </td>
              <td className="py-2 px-3">
                <button
                  type="button"
                  onClick={() => remove(i)}
                  className="px-3 py-2 rounded bg-gray-100"
                >
                  Xóa
                </button>
              </td>
            </tr>
          ))}
          <tr>
            <td colSpan={4} className="pt-3 px-3">
              <button
                type="button"
                onClick={add}
                className="px-3 py-2 rounded bg-orange-600 text-white"
              >
                Thêm món kèm
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
