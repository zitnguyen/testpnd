import {
  useEffect,
  useMemo,
  useRef,
  useState,
  ChangeEvent,
  FormEvent,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import SaveIcon from "@mui/icons-material/Save";
import CloseIcon from "@mui/icons-material/Close";
import { useSnackbar } from "notistack";
import {
  taoMonAn,
  capNhatMonAn,
  layMonAnTheoId,
} from "../../api/mon-an-api";
import { layTatCaDanhMuc } from "../../api/danh-muc-api";
import upload from "../../assets/upload.png";
import { useAuth } from "@/contexts/AuthProvider";

type DanhMucOption = { id: string; ten: string };

export default function ThemMonAn() {
  const location = useLocation();
  const existingDish = location.state?.dish;
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { user } = useAuth();
  const role = Number(user?.id_vai_tro ?? 0);

  // ===== form state =====
  const [khaDung, setKhaDung] = useState<boolean>(
    existingDish?.kha_dung ?? true
  );
  const [tenMonAn, setTenMonAn] = useState<string>(
    existingDish?.ten_mon_an || ""
  );
  const [moTa, setMoTa] = useState<string>(existingDish?.mo_ta || "");
  const [gia, setGia] = useState<string>(existingDish?.gia?.toString() || "");
  const [danhMuc, setDanhMuc] = useState<string>(
    existingDish?.id_danh_muc ? String(existingDish.id_danh_muc) : ""
  );
  const [hinhAnh, setHinhAnh] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    existingDish?.url_hinh || null
  );
  const [danhMucOptions, setDanhMucOptions] = useState<DanhMucOption[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dirty, setDirty] = useState(false);

  // (Đã xoá tính năng Món kèm)
  // ===== guards =====
  // Cho phép cả role 4 và 6 (doanh nghiệp). Nếu không thuộc 2 role này thì quay về trang danh sách món DN.
  useEffect(() => {
    if (role !== 4 && role !== 6) {
      enqueueSnackbar("Bạn không có quyền truy cập trang này", {
        variant: "warning",
      });
      navigate("/quanlydoanhnghiep/mon-an", { replace: true });
    }
  }, [role, enqueueSnackbar, navigate]);

  // ===== lấy danh mục (đã chuẩn hoá) =====
  useEffect(() => {
    (async () => {
      try {
        const { list } = await layTatCaDanhMuc();
        const options: DanhMucOption[] = (list as any[])
          .map((dm) => ({
            id: String(dm.id_danh_muc ?? dm.id ?? dm.value ?? ""),
            ten: String(dm.ten_danh_muc ?? dm.ten ?? dm.label ?? ""),
          }))
          .filter((x) => x.id && x.ten);

        setDanhMucOptions(options);

        // nếu đang sửa và chưa set danhMuc (hoặc id không có trong options), cố gắng khớp theo id/ten
        if (!danhMuc && existingDish?.id_danh_muc) {
          const found = options.find(
            (o) => o.id === String(existingDish.id_danh_muc)
          );
          if (found) setDanhMuc(found.id);
        }
      } catch (e) {
        console.error("Lỗi khi lấy danh mục:", e);
        setDanhMucOptions([]);
      }
    })();
  }, [existingDish?.id_danh_muc, danhMuc]);

  // Nếu đang sửa, tải chi tiết để đồng bộ dữ liệu hiện có
  useEffect(() => {
    (async () => {
      if (!existingDish?.id_mon_an) return;
      try {
        const detail = await layMonAnTheoId(existingDish.id_mon_an);
        const data = detail?.data || detail; // BE trả về {data: {...}}
        // đảm bảo danh mục đồng bộ nếu chưa có
        if (!danhMuc && data?.id_danh_muc) setDanhMuc(String(data.id_danh_muc));
        // nếu chưa có preview ảnh, hiện ảnh có sẵn
        if (!previewUrl && data?.url_hinh) setPreviewUrl(String(data.url_hinh));
        // trạng thái
        if (typeof data?.active !== "undefined") setKhaDung(!!data.active);
      } catch (e) {
        console.error("Lỗi khi tải chi tiết món:", e);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existingDish?.id_mon_an]);

  // cảnh báo rời trang khi chưa lưu
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty && !isSubmitting) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty, isSubmitting]);

  // Ctrl/Cmd + S để lưu nhanh
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        const form = document.getElementById(
          "dish-form"
        ) as HTMLFormElement | null;
        form?.requestSubmit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // ảnh preview + drag & paste
  useEffect(() => {
    // Nếu không có file mới, giữ nguyên previewUrl hiện có (ảnh cũ)
    if (!hinhAnh) return;
    const url = URL.createObjectURL(hinhAnh);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [hinhAnh]);

  const dropRef = useRef<HTMLLabelElement>(null);
  useEffect(() => {
    const el = dropRef.current;
    if (!el) return;
    const onDragOver = (e: DragEvent) => {
      e.preventDefault();
    };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer?.files?.[0];
      if (file && file.type.startsWith("image/")) {
        setHinhAnh(file);
        setDirty(true);
      }
    };
    el.addEventListener("dragover", onDragOver);
    el.addEventListener("drop", onDrop);
    return () => {
      el.removeEventListener("dragover", onDragOver);
      el.removeEventListener("drop", onDrop);
    };
  }, []);
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const file = Array.from(e.clipboardData?.files || [])[0];
      if (file && file.type.startsWith("image/")) {
        setHinhAnh(file);
        setDirty(true);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  const giaFormatted = useMemo(() => {
    const n = Number(gia || 0);
    if (Number.isNaN(n)) return "";
    return n.toLocaleString("vi-VN") + " đ";
  }, [gia]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!tenMonAn.trim()) {
      enqueueSnackbar("Vui lòng nhập tên món ăn", { variant: "warning" });
      return;
    }
    if (!danhMuc) {
      enqueueSnackbar("Vui lòng chọn danh mục", { variant: "warning" });
      return;
    }

    // Nếu đang tạo mới, bắt buộc phải có ảnh (BE validate 'image' required)
    if (!existingDish && !hinhAnh) {
      enqueueSnackbar("Vui lòng chọn hình ảnh cho món (bắt buộc)", {
        variant: "warning",
      });
      setIsSubmitting(false);
      return;
    }

    setIsSubmitting(true);
    const formData = new FormData();
    formData.append("ten_mon_an", tenMonAn.trim());
    formData.append("mo_ta", moTa.trim());
    formData.append("gia", String(Number(gia || 0)));
    // Backend expects field names: 'active' (boolean) and file field 'image'
    formData.append("active", khaDung ? "1" : "0");
    formData.append("id_danh_muc", danhMuc); // luôn là string
    if (hinhAnh) formData.append("image", hinhAnh);

    try {
      if (existingDish) {
        const res = await capNhatMonAn(
          existingDish.id_mon_an || existingDish.id,
          formData
        );
        const saved = res?.data?.data || res?.data || {};
        const ok = res?.data?.error === false || !!saved?.id_mon_an;
        if (!ok) {
          throw new Error(
            (res?.data?.message || "Cập nhật món ăn thất bại") as string
          );
        }

        enqueueSnackbar("Cập nhật món ăn thành công", { variant: "success" });
      } else {
        const res = await taoMonAn(formData);
        const created = res?.data?.data || res?.data || {};
        const newId = created.id_mon_an || created.id;
        const ok = res?.data?.error === false || !!newId;
        if (!ok) {
          throw new Error(
            (res?.data?.message || "Thêm món ăn thất bại") as string
          );
        }
        enqueueSnackbar("Thêm món ăn thành công", { variant: "success" });
      }
      setDirty(false);
      navigate("/quanlydoanhnghiep/mon-an");
    } catch (error: unknown) {
      const err = error as any;
      // Nếu BE trả về chi tiết validation, hiển thị cho user
      const details = err?.response?.data?.details;
      if (details) {
        // Format simple: join messages
        try {
          const msgs = Object.entries(details)
            .map(
              ([k, v]: any) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`
            )
            .join("\n");
          enqueueSnackbar(msgs, { variant: "error" });
        } catch {
          enqueueSnackbar("❌ Không thể lưu món ăn (validation)", {
            variant: "error",
          });
        }
      } else {
        enqueueSnackbar("❌ Không thể lưu món ăn", { variant: "error" });
      }
      console.error("Lỗi khi lưu:", err?.response?.data || err?.message || err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // (Đã xoá tính năng Món kèm)

  return (
    <div className="flex min-h-screen bg-white">
      <div className="flex-1 flex flex-col">
        {/* Header cố định */}
        <div className="sticky top-0 z-20 bg-white/85 backdrop-blur border-b">
          <div className="mx-auto max-w-6xl px-6 py-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 text-gray-700 hover:text-black"
            >
              <ArrowBackIosNewIcon fontSize="small" />
              Quay lại
            </button>
            <div>
              {existingDish ? (
                <span className="text-lg font-bold text-orange-700 drop-shadow-sm">
                  Cập nhật món
                </span>
              ) : (
                <span className="text-2xl font-bold tracking-wide">
                  Thêm món mới
                </span>
              )}
            </div>
            <button
              form="dish-form"
              type="submit"
              disabled={isSubmitting}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-white ${
                isSubmitting
                  ? "bg-gray-400"
                  : "bg-orange-600 hover:bg-orange-700"
              }`}
            >
              <SaveIcon fontSize="small" />
              {isSubmitting ? "Đang lưu…" : "Lưu món"}
            </button>
          </div>
        </div>

        <main className="flex-1">
          <form
            id="dish-form"
            onSubmit={handleSubmit}
            className="mx-auto max-w-6xl p-6 grid grid-cols-1 lg:grid-cols-3 gap-6"
            onChange={() => setDirty(true)}
          >
            {/* Cột trái: thông tin chính */}
            <section className="lg:col-span-2 space-y-6">
              <div className="rounded-2xl border p-5">
                <div className="flex items-center gap-2 mb-4">
                  <h2 className="text-lg font-semibold">Thông tin món</h2>
                  <PlayArrowIcon fontSize="small" className="text-gray-400" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                  <label className="md:col-span-1 font-medium">
                    Tên món ăn
                  </label>
                  <div className="md:col-span-3">
                    <input
                      value={tenMonAn}
                      onChange={(e) => setTenMonAn(e.target.value)}
                      className="w-full border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-200"
                      placeholder="VD: Cơm gà xối mỡ"
                      required
                    />
                  </div>

                  <label className="md:col-span-1 font-medium">Mô tả</label>
                  <div className="md:col-span-3">
                    <textarea
                      value={moTa}
                      onChange={(e) => setMoTa(e.target.value)}
                      className="w-full border rounded-xl px-4 py-2 min-h-[80px] focus:outline-none focus:ring-2 focus:ring-orange-200"
                      placeholder="Ghi mô tả ngắn gọn..."
                      maxLength={500}
                    />
                  </div>

                  <label className="md:col-span-1 font-medium">Giá</label>
                  <div className="md:col-span-3 flex items-center gap-3">
                    <input
                      type="number"
                      min={0}
                      value={gia}
                      onChange={(e) => setGia(e.target.value)}
                      className="w-full border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-200"
                      placeholder="VD: 35000"
                      required
                    />
                    <span className="text-sm text-gray-600 whitespace-nowrap">
                      {gia ? giaFormatted : ""}
                    </span>
                  </div>

                  <label className="md:col-span-1 font-medium">Danh mục</label>
                  <div className="md:col-span-3">
                    <select
                      value={danhMuc}
                      onChange={(e) => setDanhMuc(e.target.value)}
                      className="w-full border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-200"
                      required
                    >
                      <option value="">-- Chọn danh mục --</option>
                      {danhMucOptions.map((dm) => (
                        <option key={dm.id} value={dm.id}>
                          {dm.ten}
                        </option>
                      ))}
                    </select>
                  </div>

                  <label className="md:col-span-1 font-medium">
                    Trạng thái
                  </label>
                  <div className="md:col-span-3">
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={khaDung}
                        onChange={(e) => setKhaDung(e.target.checked)}
                        className="w-5 h-5"
                      />
                      <span>Đang phục vụ</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Đã xoá khối Món kèm */}
            </section>

            {/* Cột phải: hình ảnh */}
            <aside className="lg:col-span-1 space-y-6">
              <div className="rounded-2xl border p-5">
                <h3 className="text-base font-semibold mb-3">Hình ảnh</h3>
                <label
                  ref={dropRef}
                  className="border border-dashed rounded-2xl w-full aspect-[4/3] flex items-center justify-center cursor-pointer text-gray-500 hover:border-orange-300 overflow-hidden relative"
                >
                  {previewUrl ? (
                    <>
                      <img
                        src={previewUrl}
                        alt="Xem trước"
                        className="object-cover w-full h-full"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setHinhAnh(null);
                          setPreviewUrl(null);
                          setDirty(true);
                        }}
                        className="absolute top-2 right-2 bg-white/80 hover:bg-white rounded-full p-1"
                        aria-label="Xóa ảnh"
                      >
                        <CloseIcon fontSize="small" />
                      </button>
                    </>
                  ) : (
                    <div className="flex flex-col items-center select-none p-4 text-center">
                      <img
                        src={upload}
                        alt="placeholder"
                        className="w-12 h-12 mb-2 opacity-80"
                      />
                      <span className="text-sm">
                        Kéo & thả / nhấn để chọn hình, hoặc <b>dán</b> từ
                        clipboard
                      </span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e: ChangeEvent<HTMLInputElement>) => {
                      setHinhAnh(e.target.files?.[0] || null);
                      setDirty(true);
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            </aside>
          </form>
        </main>
      </div>
      {/* Đã xoá modal Món kèm */}
    </div>
  );
}
 
