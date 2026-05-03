import { useState, useEffect } from "react";
import Map, {
  GeolocateControl,
  Marker,
  Popup,
  NavigationControl,
  FullscreenControl,
  ScaleControl,
} from "react-map-gl";
import Geocoder from "./Geocoder";
import "mapbox-gl/dist/mapbox-gl.css";
import * as parkDate from "./data.json";
import Pin from "./pin.png";

function CommunityMap({
  width = "100%",
  height = "600px",
}) {
  const [popupInfo, setPopupInfo] = useState(null);
  const [viewPort, setViewPort] = useState({
    latitude: 22.5726,
    longitude: 88.3639,
    zoom: 11,
  });

  // Ensure viewPort is updated if needed
  useEffect(() => {
    if (!viewPort.latitude) {
      setViewPort({
        latitude: 22.5726,
        longitude: 88.3639,
        zoom: 11,
      });
    }
  }, [viewPort]);

  return (
    <div style={{ width: "100%", height: "100%", minHeight: "600px" }}>
      <Map
        initialViewState={viewPort}
        mapboxAccessToken={import.meta.env.VITE_MAPBOX_TOKEN}
        style={{ width: "100%", height: "100%" }}
        mapStyle="mapbox://styles/mapbox/streets-v11"
        onMove={(evt) => setViewPort(evt.viewState)}
      >
        <Geocoder />
        <GeolocateControl position="top-right" />
        <FullscreenControl position="top-right" />
        <NavigationControl position="top-right" />
        <ScaleControl />

        {/* Render markers from data.json */}
        {parkDate.features?.map((location, index) => {
          // Extract coordinates safely
          const lng = location.geometry?.coordinates?.[0] || location.longitude;
          const lat = location.geometry?.coordinates?.[1] || location.latitude;
          
          if (!lng || !lat) return null;

          return (
            <Marker
              key={`marker-${index}`}
              longitude={lng}
              latitude={lat}
              anchor="bottom"
              onClick={(e) => {
                e.originalEvent.stopPropagation();
                setPopupInfo(location);
              }}
            >
              <div className="cursor-pointer hover:scale-110 transition-transform">
                <img src={Pin} width={35} alt="Location Pin" />
              </div>
            </Marker>
          );
        })}

        {popupInfo && (
          <Popup
            longitude={popupInfo.geometry?.coordinates?.[0] || popupInfo.longitude}
            latitude={popupInfo.geometry?.coordinates?.[1] || popupInfo.latitude}
            anchor="top"
            onClose={() => setPopupInfo(null)}
            closeOnClick={false}
          >
            <div className="p-2 font-comf min-w-[150px]">
              <h3 className="font-bold text-[#1a4d2e]">{popupInfo.properties?.name || "Community Center"}</h3>
              <p className="text-xs text-gray-500">{popupInfo.properties?.description || "Empowering rural education through local hubs."}</p>
            </div>
          </Popup>
        )}
      </Map>
    </div>
  );
}

export default CommunityMap;
