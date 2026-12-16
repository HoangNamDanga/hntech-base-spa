"use client";

const VISION_MISSION_VALUES = [
  {
    number: "01",
    title: "TẦM NHÌN",
    paragraphs: [
      "HNTech Spa hướng tới mục tiêu trở thành đơn vị chăm sóc và điều trị da cá nhân hoá hàng đầu Việt Nam, tiên phong trong việc ứng dụng công nghệ Châu Âu và phương pháp làm đẹp khoa học.",
      "Chúng tôi mong muốn xây dựng một hệ sinh thái làm đẹp uy tín – chuẩn mực – bền vững, nơi khách hàng luôn được trải nghiệm dịch vụ chất lượng cao và kết quả rõ ràng.",
      "Trong tương lai, HNTech Spa không ngừng mở rộng quy mô, nâng tầm thương hiệu để trở thành điểm đến làm đẹp đáng tin cậy của khách hàng trong và ngoài nước.",
    ],
  },
  {
    number: "02",
    title: "SỨ MỆNH",
    paragraphs: [
      "HNTech Spa cam kết mang đến giải pháp chăm sóc và điều trị da cá nhân hoá tối ưu, dựa trên tình trạng thực tế và nhu cầu riêng của từng khách hàng.",
      "Chúng tôi không ngừng nâng cao chuyên môn đội ngũ, cập nhật công nghệ và chuẩn hoá quy trình nhằm đảm bảo hiệu quả – an toàn – bền vững trong từng liệu trình.",
      "Bằng sự tận tâm và minh bạch, HNTech Spa mong muốn đồng hành lâu dài cùng khách hàng trên hành trình chăm sóc làn da khỏe đẹp từ bên trong.",
    ],
  },
  {
    number: "03",
    title: "GIÁ TRỊ CỐT LÕI",
    paragraphs: [
      "Chúng tôi tin rằng không có làn da nào giống làn da nào, vì vậy mỗi khách hàng đều được thăm khám, phân tích và xây dựng phác đồ điều trị riêng biệt.",
      "Cá nhân hoá – Mỗi khách hàng là một phác đồ riêng, không áp dụng liệu trình đại trà. Chất lượng & An toàn – Ưu tiên hiệu quả lâu dài, sử dụng công nghệ và sản phẩm đạt chuẩn Châu Âu. Tận tâm & Minh bạch – Đặt lợi ích và sự hài lòng của khách hàng làm trung tâm cho mọi hoạt động.",
    ],
  },
];

const WHY_CHOOSE_US = [
  {
    title: "Đội ngũ kỹ thuật viên & chuyên viên giàu kinh nghiệm",
    detail: "Thao tác chuẩn xác, nhẹ nhàng, tư vấn đúng trọng tâm nhu cầu.",
  },
  {
    title: "Không gian thư giãn & thiết bị đạt chuẩn",
    detail: "Thiết kế yên tĩnh, sạch sẽ, mang lại cảm giác phục hồi trọn vẹn.",
  },
  {
    title: "Sản phẩm & liệu trình rõ nguồn gốc",
    detail: "Thông tin minh bạch, dễ lựa chọn theo từng mục tiêu chăm sóc.",
  },
  {
    title: "Đặt lịch linh hoạt & hỗ trợ nhanh chóng",
    detail:
      "Đăng ký giữ lịch trước dễ dàng, hỗ trợ tư vấn qua hotline và Zalo.",
  },
];

export default function CoreValuesAndReasonsSection() {
  return (
    <>
      <section
        id="about"
        className="border-t border-emerald-950/10 bg-[#F7FAF7]"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="mb-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Nền tảng vận hành
            </p>
            <h2 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
              3 GIÁ TRỊ CỐT LÕI CỦA CHÚNG TÔI
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {VISION_MISSION_VALUES.map((item) => (
              <div
                key={item.number}
                className="flex flex-col rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-800 text-xs font-extrabold text-white">
                  {item.number}
                </span>
                <h3 className="mt-4 text-lg font-bold text-emerald-950">
                  {item.title}
                </h3>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-emerald-900/80">
                  {item.paragraphs.map((text, idx) => (
                    <p key={idx}>{text}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="services"
        className="border-t border-emerald-950/10 bg-white"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="mb-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Khác biệt tạo nên uy tín
            </p>
            <h2 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
              TẠI SAO NÊN CHỌN DỊCH VỤ SPA CỦA CHÚNG TÔI?
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {WHY_CHOOSE_US.map((reason, idx) => (
              <div
                key={reason.title}
                className="flex items-start gap-4 rounded-2xl border border-emerald-950/10 bg-[#F2F7F3] p-5"
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white">
                  {idx + 1}
                </span>
                <div>
                  <h3 className="text-base font-bold text-emerald-950">
                    {reason.title}
                  </h3>
                  <p className="mt-1 text-sm text-emerald-900/75">
                    {reason.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
