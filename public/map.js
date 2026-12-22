const mapContainer = document.getElementById("map");

if (
  mapContainer &&
  window.mapToken &&
  window.listingGeometry &&
  typeof mapboxgl !== "undefined"
) {
  mapboxgl.accessToken = window.mapToken;

  const coordinates = window.listingGeometry.coordinates;

  if (
    Array.isArray(coordinates) &&
    coordinates.length === 2 &&
    coordinates.every((coordinate) => Number.isFinite(coordinate))
  ) {
    const map = new mapboxgl.Map({
      container: "map",
      style: "mapbox://styles/mapbox/streets-v12",
      center: coordinates,
      zoom: 9,
    });

    const popupContent = document.createElement("div");
    const popupTitle = document.createElement("strong");
    popupTitle.textContent = window.listingTitle || "Listing location";
    popupContent.appendChild(popupTitle);

    if (window.listingLocation) {
      popupContent.appendChild(document.createElement("br"));
      popupContent.appendChild(
        document.createTextNode(window.listingLocation),
      );
    }

    const popup = new mapboxgl.Popup({ offset: 25 }).setDOMContent(popupContent);

    new mapboxgl.Marker({ color: "#fe424d" })
      .setLngLat(coordinates)
      .setPopup(popup)
      .addTo(map);
  }
}
