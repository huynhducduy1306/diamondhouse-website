"use client";

import { useState } from "react";
import { menu, showPrices } from "./data";

const price = (v) => (v / 1000).toLocaleString("vi-VN") + "k";

const tabs = [
  { id: "bbq", label: "BBQ nướng" },
  { id: "lau", label: "Lẩu Tứ Xuyên" },
  { id: "drink", label: "Đồ uống" },
];

export default function MenuTabs() {
  const [tab, setTab] = useState("bbq");

  return (
    <section id="thuc-don">
      <div className="section-inner">
        <div className="rooms-head">
          <div>
            <div className="intro-label">Thực đơn tiêu biểu</div>
            <h2 style={{ marginTop: 18 }}>Món gọi lẻ theo đĩa.</h2>
          </div>
          <p>{showPrices ? "Giá tính bằng nghìn đồng, đã gồm VAT. " : "Giá xem tại bàn qua mã QR. "}Món có thể hết theo nguyên liệu trong ngày.</p>
        </div>

        <div className="dn-tabs" role="tablist" aria-label="Chọn thực đơn">
          {tabs.map((t) => (
            <button type="button" key={t.id} role="tab" id={`tab-${t.id}`}
              aria-selected={tab === t.id} aria-controls={`panel-${t.id}`}
              className={`dn-tab dn-tab-${t.id}` + (tab === t.id ? " on" : "")}
              onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="dn-menu" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
          {menu[tab].map((g) => (
            <div className="dn-menu-group" key={g.group}>
              <h3>{g.group}</h3>
              <ul>
                {g.items.map((it) => (
                  <li key={it.name}>
                    <div>
                      <div className="dn-item-name">{it.name}</div>
                      {it.unit && <div className="dn-item-desc">{it.unit}</div>}
                    </div>
                    {showPrices && <div className="dn-item-unit">{price(it.price)}</div>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
