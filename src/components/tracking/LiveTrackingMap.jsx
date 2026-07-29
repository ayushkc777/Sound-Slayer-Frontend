import "leaflet/dist/leaflet.css";
import { Navigation } from "lucide-react";
import { useEffect, useMemo } from "react";
import { CircleMarker, MapContainer, Polyline, Popup, TileLayer, useMap } from "react-leaflet";

const kathmanduCenter = [27.7172, 85.324];

function toCoordinate(latitude, longitude) {
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return [lat, lng];
}

function FitMapBounds({ positions }) {
  const map = useMap();

  useEffect(() => {
    if (!positions.length) return;
    if (positions.length === 1) {
      map.setView(positions[0], 14);
      return;
    }
    map.fitBounds(positions, { maxZoom: 15, padding: [42, 42] });
  }, [map, positions]);

  return null;
}

function LiveTrackingMap({ currentLocation, deliveryTracking, history = [] }) {
  const courierPosition = useMemo(
    () => toCoordinate(deliveryTracking?.currentLatitude, deliveryTracking?.currentLongitude),
    [deliveryTracking?.currentLatitude, deliveryTracking?.currentLongitude],
  );
  const destinationPosition = useMemo(
    () => toCoordinate(deliveryTracking?.destinationLatitude, deliveryTracking?.destinationLongitude),
    [deliveryTracking?.destinationLatitude, deliveryTracking?.destinationLongitude],
  );
  const historyPositions = useMemo(
    () => history
      .map((point) => toCoordinate(point.latitude, point.longitude))
      .filter(Boolean),
    [history],
  );
  const routePositions = useMemo(
    () => courierPosition ? [...historyPositions, courierPosition] : historyPositions,
    [courierPosition, historyPositions],
  );
  const mapPositions = useMemo(
    () => [courierPosition, destinationPosition, ...historyPositions].filter(Boolean),
    [courierPosition, destinationPosition, historyPositions],
  );
  const center = courierPosition || destinationPosition || kathmanduCenter;

  return (
    <div className="relative h-[560px] overflow-hidden bg-stone-800">
      <MapContainer
        center={center}
        className="h-full w-full soundslayer-leaflet-map"
        scrollWheelZoom={false}
        zoom={14}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitMapBounds positions={mapPositions.length ? mapPositions : [center]} />
        {routePositions.length > 1 ? (
          <Polyline
            pathOptions={{ color: "#a40019", dashArray: "8 10", opacity: 0.9, weight: 4 }}
            positions={routePositions}
          />
        ) : null}
        {destinationPosition ? (
          <CircleMarker
            center={destinationPosition}
            pathOptions={{ color: "#202124", fillColor: "#ffffff", fillOpacity: 1, weight: 3 }}
            radius={10}
          >
            <Popup>Delivery destination</Popup>
          </CircleMarker>
        ) : null}
        {courierPosition ? (
          <CircleMarker
            center={courierPosition}
            pathOptions={{ color: "#ffffff", fillColor: "#a40019", fillOpacity: 1, weight: 3 }}
            radius={11}
          >
            <Popup>{deliveryTracking?.courierName || "Courier location"}</Popup>
          </CircleMarker>
        ) : null}
      </MapContainer>
      <div className="absolute bottom-6 left-6 right-6 z-[500] flex items-center justify-between rounded-lg bg-white p-5 shadow-lg">
        <p>
          <small className="font-bold uppercase text-muted">Current Location</small><br />
          <strong>{currentLocation || "Kathmandu Hub"}</strong><br />
          <span className="text-sm text-muted">
            {courierPosition
              ? `${courierPosition[0].toFixed(5)}, ${courierPosition[1].toFixed(5)}`
              : "Coordinates appear after courier assignment"}
          </span>
        </p>
        <Navigation className="h-8 w-8 text-brand" />
      </div>
      {!courierPosition ? (
        <div className="absolute inset-x-6 top-6 z-[500] rounded-lg bg-white/95 p-4 text-sm font-bold text-muted shadow">
          Live courier marker will appear after the admin assigns tracking.
        </div>
      ) : null}
    </div>
  );
}

export default LiveTrackingMap;
