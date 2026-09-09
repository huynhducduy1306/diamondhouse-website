import Image from "next/image";

const images = [
  {
    src: "/images/Cảnh.jpg",
    caption: "Diamond House",
    className: "gallery-featured",
  },
  {
    src: "/images/Hồ bơi 1.jpg",
    caption: "hoàng hôn",
  },
  {
    src: "/images/Hình trong phòng.jpg",
    caption: "Không gian ",
  },
  {
    src: "/images/Hồ bơi 2.jpg",
    caption: "Yên bình",
  },
  {
    src: "/images/Bình minh.jpg",
    caption: "Khoảnh khắc",
  },
];

export default function Gallery() {
  return (
    <section id="gallery">
      <div className="section-inner">

        <div className="intro-label">Hình ảnh</div>

        <div className="gallery-heading">
          <h2>
            Những khoảnh khắc tại Diamond House.

          </h2>


        </div>

        <div className="gallery-grid">
          {images.map((image) => (
            <div
              className={`g-tile ${image.className || ""}`}
              key={image.src}
            >
              <Image
                src={image.src}
                alt={image.caption}
                fill
                sizes="(max-width: 720px) 100vw, 50vw"
                className="gallery-image"
              />

              <div className="g-caption">
                {image.caption}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}