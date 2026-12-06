const commons = "https://commons.wikimedia.org/wiki/File:";
const credits = [
  ["Bangalore", "Harish.halebeed", "Vidhansoudha.jpg", "4.0"],
  [
    "Tamil Nadu and Chennai",
    "CocoPhotographer008",
    "Chennai_Central_Railway_Station_full_view.jpg",
    "4.0",
  ],
  [
    "Coimbatore",
    "jamal nazar",
    "Aerial_view_of_coimbatore_(5060620904).jpg",
    "2.0",
  ],
  ["Hyderabad", "Kdas1977", "Charminar_of_Hyderabad_Telangana.jpg", "4.0"],
  ["Mumbai", "Arun Viswam", "Marine_Drive,_Mumbai,_India.jpg", "3.0"],
  ["Goa", "iMahesh", "Palolem_Beach,_South_Goa.jpg", "4.0"],
  ["Dubai", "Nihad Nitz", "Burj_Khalifa_-_Dubai.jpg", "4.0"],
];
export function PhotoCredits() {
  return (
    <details className="photo-credits">
      <summary>City photo credits</summary>
      <ul>
        {credits.map(([city, author, file, version]) => (
          <li key={city}>
            <a href={commons + encodeURIComponent(file)}>
              {city} photo by {author}
            </a>{" "}
            ·{" "}
            <a
              href={
                "https://creativecommons.org/licenses/by-sa/" + version + "/"
              }
            >
              CC BY-SA {version}
            </a>{" "}
            · resized and cropped in layout
          </li>
        ))}
      </ul>
    </details>
  );
}
