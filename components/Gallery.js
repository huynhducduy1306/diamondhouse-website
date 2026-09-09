
const images = [
  {
    src: "/images/canh.jpg",
    caption: "Diamond House",
    className: "gallery-featured",
  },
  {
    src: "/images/ho-boi-1.jpg",
    caption: "hoàng hôn",
  },
  {
    src: "/images/hinh-trong-phong.jpg",
    caption: "Không gian ",
  },
  {
    src: "/images/ho-boi-2.jpg",
    caption: "Yên bình",
  },
  {
    src: "/images/binh-minh.jpg",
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
              <img
                src={image.src}
                alt={image.caption}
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